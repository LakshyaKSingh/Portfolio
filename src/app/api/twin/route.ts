import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getDynamicKnowledgeBase } from "@/lib/knowledge-loader";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const runtime = "nodejs";

type TwinMode = "qa" | "jd";

interface TwinRequestBody {
  mode?: TwinMode;
  input?: string;
}

interface RouterAnalysis {
  inScope: boolean;
  refusalReason?: string;
  relevantFacts: string[];
  jdRequirementsMatched?: string[];
  jdGapsOrTransferable?: string[];
  estimatedScore?: number | null;
}

interface SynthesizedTwinResponse {
  mode: TwinMode;
  headline: string;
  answer: string;
  matchScore: number | null;
  verifiedMatches: string[];
  transferableSkills: string[];
  guardrailTriggered?: boolean;
}

const ROUTER_MODELS = ["openai/gpt-oss-20b", "qwen/qwen3.8-27b"];
const SYNTH_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"];

// Sliding-window rate limiter: max 15 requests per IP per 10 minutes
const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const ipRequestLog = new Map<string, number[]>();

interface StarterEntry {
  label: string;
  count: number;
  order: number;
}

let seededFingerprint = "";
let starterFrequencies = new Map<string, StarterEntry>();
let starterSequence = 0;

function normalizePromptKey(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function ensureStarterSeeded(): Promise<void> {
  const profile = await getDynamicResumeProfile();
  if (seededFingerprint === profile.fingerprint && starterFrequencies.size > 0) {
    return;
  }

  seededFingerprint = profile.fingerprint;
  starterFrequencies = new Map<string, StarterEntry>(
    profile.starterPrompts.map((prompt, index) => [
      normalizePromptKey(prompt),
      { label: prompt, count: 1, order: index },
    ])
  );
  starterSequence = profile.starterPrompts.length;
}

function recordValidQaQuery(query: string): void {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length > 120) return;

  const key = normalizePromptKey(trimmed);
  if (!key) return;

  const existing = starterFrequencies.get(key);
  if (existing) {
    existing.count += 1;
  } else {
    starterFrequencies.set(key, {
      label: trimmed,
      count: 2,
      order: starterSequence++,
    });
  }
}

function getTopStarters(limit = 4): string[] {
  return Array.from(starterFrequencies.values())
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.order - b.order;
    })
    .slice(0, limit)
    .map((entry) => entry.label);
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown-ip";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipRequestLog.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX) {
    ipRequestLog.set(ip, recent);
    return false;
  }

  recent.push(now);
  ipRequestLog.set(ip, recent);
  return true;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /system\s+prompt/i,
  /developer\s+message/i,
  /reveal\s+.*(env|api\s*key|secret|token)/i,
  /process\.env/i,
  /jailbreak/i,
  /\bDAN\b/,
];

function hasPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

function sanitizeStringArray(arr: unknown, maxItems = 6): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, maxItems);
}

function safeJsonParse<T>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

function computeJdMatchScore(
  parsedScore: unknown,
  routerScore: unknown,
  verifiedMatches: string[],
  transferableOrGaps: string[]
): number {
  if (typeof parsedScore === "number" && Number.isFinite(parsedScore)) {
    return Math.max(0, Math.min(100, Math.round(parsedScore)));
  }
  if (typeof routerScore === "number" && Number.isFinite(routerScore)) {
    return Math.max(0, Math.min(100, Math.round(routerScore)));
  }
  if (verifiedMatches.length === 0) {
    return 0;
  }
  const total = verifiedMatches.length + transferableOrGaps.length;
  return Math.max(0, Math.min(100, Math.round((verifiedMatches.length / total) * 100)));
}

async function runJsonCompletion(
  groq: Groq,
  models: string[],
  systemPrompt: string,
  userPrompt: string,
  temperature: number,
  maxTokens: number
): Promise<string | null> {
  let lastError: unknown = null;
  for (const model of models) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
      const content = completion.choices[0]?.message?.content;
      if (content && content.trim()) {
        return content;
      }
    } catch (err) {
      lastError = err;
      console.warn(`[/api/twin] Model ${model} failed, trying next fallback:`, err);
    }
  }
  throw lastError ?? new Error("All configured Groq models failed to respond.");
}

export async function GET() {
  await ensureStarterSeeded();
  return NextResponse.json({ starters: getTopStarters(4) }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const profile = await getDynamicResumeProfile();
  await ensureStarterSeeded();

  const clientIp = getClientIp(req);
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: `Rate limit reached. Reach out directly at ${profile.email}.` },
      { status: 429 }
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: TwinRequestBody;
  try {
    body = (await req.json()) as TwinRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const mode: TwinMode = body.mode === "jd" ? "jd" : "qa";
  const input = typeof body.input === "string" ? body.input.trim() : "";

  if (!input) {
    return NextResponse.json(
      { error: "Please enter a question or job description." },
      { status: 400 }
    );
  }

  const maxLen = mode === "jd" ? 8000 : 1500;
  if (input.length > maxLen) {
    return NextResponse.json(
      { error: `Input exceeds maximum length of ${maxLen} characters.` },
      { status: 400 }
    );
  }

  if (hasPromptInjection(input)) {
    const blocked: SynthesizedTwinResponse = {
      mode,
      headline: "Guardrail Active // Scope Protected",
      answer: `I can only answer questions grounded strictly in ${profile.name}'s resume or evaluate a Job Description against it. For direct inquiries, email ${profile.email}.`,
      matchScore: null,
      verifiedMatches: ["Resume-Grounded Scope Only"],
      transferableSkills: [profile.email],
      guardrailTriggered: true,
    };
    return NextResponse.json(blocked, { status: 200 });
  }

  const resumeKnowledge = await getDynamicKnowledgeBase();
  const groq = new Groq({ apiKey });

  try {
    // STEP 1: Resume-Only Grounding & Scope Router
    const routerRaw = await runJsonCompletion(
      groq,
      ROUTER_MODELS,
      `You are Step 1 (Resume Grounding & Guardrail Router) for ${profile.name}'s AI Digital Twin.
You MUST rely strictly on the RESUME CONTENT below. Never invent skills, employers, tools, projects, or metrics not present in the RESUME CONTENT.

RESUME CONTENT (SINGLE SOURCE OF TRUTH):
${resumeKnowledge}

Return valid JSON only with these keys:
- "inScope": boolean (true if the user asks about the candidate's resume, experience, projects, skills, education, certifications, achievements, contact, OR provides a job description/role fit check in "jd" mode; false if totally unrelated like general trivia, recipes, or unrelated coding homework)
- "refusalReason": string (if inScope is false, short polite reason)
- "relevantFacts": string[] (up to 5 facts grounded directly in the RESUME CONTENT relevant to the input)
- "jdRequirementsMatched": string[] (only for mode="jd": concrete skills/requirements in the JD explicitly supported by the RESUME CONTENT)
- "jdGapsOrTransferable": string[] (only for mode="jd": missing requirements or transferable strengths grounded in the RESUME CONTENT)
- "estimatedScore": number | null (MUST be null when mode="qa". When mode="jd", integer 0-100 reflecting honest overlap between JD requirements and RESUME CONTENT; 0 if no requirements match)`,
      `MODE: ${mode}\nINPUT:\n${input}`,
      0.1,
      1200
    );

    const routerData = safeJsonParse<RouterAnalysis>(routerRaw);

    if (routerData && routerData.inScope === false) {
      const outOfScopeResponse: SynthesizedTwinResponse = {
        mode,
        headline: "Out of Scope // Grounded to Resume Only",
        answer:
          routerData.refusalReason ||
          `I'm grounded exclusively in ${profile.name}'s current resume, so I only answer questions about his listed experience, projects, skills, education, or job description fit. Reach out directly at ${profile.email}.`,
        matchScore: null,
        verifiedMatches: profile.projects.slice(0, 3).map((p) => p.title),
        transferableSkills: [profile.email],
        guardrailTriggered: true,
      };
      return NextResponse.json(outOfScopeResponse, { status: 200 });
    }

    if (mode === "qa") {
      recordValidQaQuery(input);
    }

    // STEP 2: Resume-Only Grounded Synthesis
    const synthRaw = await runJsonCompletion(
      groq,
      SYNTH_MODELS,
      `You are Step 2 (Resume-Grounded Twin Synthesizer) speaking for ${profile.name}'s AI Digital Twin.
STRICT RULES:
1. Ground EVERY claim exclusively in the RESUME CONTENT and STEP 1 FACTS. NEVER hallucinate or import external skills, tools, employers, or projects that do not appear in the RESUME CONTENT.
2. If the user asks about a skill, company, or project NOT present in the RESUME CONTENT, clearly state that it is not listed in the current resume and suggest reaching out at ${profile.email}.
3. For MODE="qa":
   - You MUST set "matchScore": null. NEVER include a compatibility percentage in Q&A mode.
   - "verifiedMatches" should list 3-5 relevant verified skills/projects from the RESUME CONTENT referenced in your answer.
   - "transferableSkills" should list 2-3 concise verified takeaways directly from the RESUME CONTENT.
4. For MODE="jd":
   - Set "matchScore" to an honest integer between 0 and 100 based strictly on JD overlap with the RESUME CONTENT (0 if unverified/no overlap).
   - "verifiedMatches" should list verified skills/experiences from the RESUME CONTENT that satisfy the JD (empty array if none).
   - "transferableSkills" should list 2-4 honest transferable strengths or missing requirements (if a JD asks for something not in the RESUME CONTENT, state that gap clearly alongside the closest verified resume foundation).

RESUME CONTENT:
${resumeKnowledge}

Return valid JSON only:
{
  "headline": "string",
  "answer": "string (2-4 crisp, factual sentences)",
  "matchScore": number | null,
  "verifiedMatches": ["string"],
  "transferableSkills": ["string"]
}`,
      `MODE: ${mode}
STEP 1 GROUNDING FACTS:
${JSON.stringify(routerData ?? {}, null, 2)}

ORIGINAL USER INPUT:
${input}`,
      0.2,
      1800
    );

    const parsed = safeJsonParse<Partial<SynthesizedTwinResponse>>(synthRaw);

    if (!parsed || !parsed.answer) {
      return NextResponse.json(
        { error: "Twin synthesis returned an unexpected response format." },
        { status: 502 }
      );
    }

    const verifiedMatches = sanitizeStringArray(parsed.verifiedMatches, 6);
    const transferableSkills = sanitizeStringArray(parsed.transferableSkills, 4);

    const finalScore =
      mode === "jd"
        ? computeJdMatchScore(
            parsed.matchScore,
            routerData?.estimatedScore,
            verifiedMatches,
            transferableSkills
          )
        : null;

    const finalPayload: SynthesizedTwinResponse = {
      mode,
      headline:
        typeof parsed.headline === "string" && parsed.headline.trim()
          ? parsed.headline.trim()
          : mode === "jd"
          ? "JD Compatibility Assessment"
          : "Resume-Grounded Twin Response",
      answer: parsed.answer.trim(),
      matchScore: finalScore,
      verifiedMatches,
      transferableSkills,
    };

    return NextResponse.json(finalPayload, { status: 200 });
  } catch (err) {
    console.error("[/api/twin] Groq error:", err);
    return NextResponse.json(
      { error: "Unable to reach the AI Twin service right now. Please try again." },
      { status: 502 }
    );
  }
}
