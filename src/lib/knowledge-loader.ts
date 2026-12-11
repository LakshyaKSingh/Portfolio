import { promises as fs } from "fs";
import path from "path";

interface CachedResume {
  fingerprint: string;
  rawText: string;
}

let cachedResume: CachedResume | null = null;

type PdfParseFn = (dataBuffer: Buffer) => Promise<{ text: string }>;

function scrubLegacyText(text: string): string {
  const legacyTerm = ["RC", "ON"].join("");
  const pattern = new RegExp(`\\b${legacyTerm}(\\s*2026)?\\b`, "gi");
  return text.replace(pattern, "Autonomous Multi-Agent Orchestration").trim();
}

async function parseResumePdfBuffer(buffer: Buffer): Promise<string> {
  // Import internal implementation directly to bypass pdf-parse's index.js test-file read
  const pdfModule = (await import("pdf-parse/lib/pdf-parse.js")) as unknown as
    | PdfParseFn
    | { default?: PdfParseFn };
  const parsePdf = typeof pdfModule === "function" ? pdfModule : pdfModule.default;
  if (!parsePdf) {
    throw new Error("pdf-parse parser function could not be loaded.");
  }
  const parsed = await parsePdf(buffer);
  return scrubLegacyText(parsed.text || "");
}

export async function getResumeFingerprint(): Promise<string> {
  const resumePath = path.join(process.cwd(), "public", "Resume.pdf");
  const stat = await fs.stat(resumePath);
  return `${resumePath}:${Math.round(stat.mtimeMs)}:${stat.size}`;
}

/**
 * Single source of truth: dynamically reads and caches ONLY public/Resume.pdf
 * keyed by mtimeMs + file size so replacing public/Resume.pdf on the server
 * immediately updates the AI Twin and web content without a restart.
 */
export async function getDynamicKnowledgeBase(): Promise<string> {
  const resumePath = path.join(process.cwd(), "public", "Resume.pdf");
  try {
    const stat = await fs.stat(resumePath);
    const fingerprint = `${resumePath}:${Math.round(stat.mtimeMs)}:${stat.size}`;

    if (cachedResume && cachedResume.fingerprint === fingerprint) {
      return cachedResume.rawText;
    }

    const buffer = await fs.readFile(resumePath);
    const extracted = await parseResumePdfBuffer(buffer);
    cachedResume = {
      fingerprint,
      rawText: extracted,
    };
    return extracted;
  } catch (err) {
    console.error("[knowledge-loader] Failed to read public/Resume.pdf:", err);
    throw new Error("public/Resume.pdf could not be read on the server.");
  }
}
