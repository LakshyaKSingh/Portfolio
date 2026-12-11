import { getDynamicKnowledgeBase, getResumeFingerprint } from "@/lib/knowledge-loader";

export type AgentState = "idle" | "listening" | "thinking" | "success";

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  architectureNote: string;
  tags: string[];
  metrics: string;
  accent: "cyan" | "amber";
  featuredWide?: boolean;
}

export interface TimelineStop {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  highlight: string;
  tags: string[];
  accent: "cyan" | "amber";
}

export interface StackCategory {
  id: string;
  title: string;
  accent: "cyan" | "amber";
  items: string[];
}

export interface ResumeProfile {
  fingerprint: string;
  name: string;
  subtitle: string;
  summary: string;
  email: string;
  github: string;
  linkedin: string;
  resumePath: string;
  resumeFilename: string;
  highlights: {
    primary: string;
    secondary: string;
  };
  projects: ProjectItem[];
  timeline: TimelineStop[];
  stackCategories: StackCategory[];
  certifications: string[];
  starterPrompts: string[];
  sampleJd: string;
}

interface CachedProfile {
  fingerprint: string;
  profile: ResumeProfile;
}

let cachedProfile: CachedProfile | null = null;

const SECTION_HEADER_PATTERNS: Array<{ key: string; regex: RegExp }> = [
  { key: "summary", regex: /^(PROFESSIONAL\s+SUMMARY|SUMMARY|PROFILE)$/i },
  { key: "education", regex: /^EDUCATION$/i },
  { key: "experience", regex: /^(PROFESSIONAL\s+EXPERIENCE|WORK\s+EXPERIENCE|EXPERIENCE)$/i },
  { key: "projects", regex: /^(KEY\s+PROJECTS|PROJECTS|SELECTED\s+PROJECTS)$/i },
  { key: "certifications", regex: /^CERTIFICATIONS?$/i },
  { key: "skills", regex: /^(TECHNICAL\s+SKILLS|SKILLS|TECH\s+STACK)$/i },
  { key: "achievements", regex: /^(ACHIEVEMENTS?\s*(&|AND)?\s*LEADERSHIP|ACHIEVEMENTS?|LEADERSHIP|AWARDS?)$/i },
];

function cleanLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function joinWrappedBullets(lines: string[]): string[] {
  const bullets: string[] = [];
  let current = "";
  for (const line of lines) {
    if (/^[●•\-*]/.test(line)) {
      if (current) bullets.push(current.trim());
      current = line.replace(/^[●•\-*]\s*/, "");
    } else if (current) {
      current += " " + line;
    } else {
      current = line;
    }
  }
  if (current) bullets.push(current.trim());
  return bullets;
}

function splitSections(lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = { header: [] };
  let activeKey = "header";

  for (const line of lines) {
    const matched = SECTION_HEADER_PATTERNS.find((s) => s.regex.test(line));
    if (matched) {
      activeKey = matched.key;
      if (!sections[activeKey]) sections[activeKey] = [];
    } else {
      if (!sections[activeKey]) sections[activeKey] = [];
      sections[activeKey].push(line);
    }
  }
  return sections;
}

function parseProjects(projectLines: string[]): ProjectItem[] {
  if (projectLines.length === 0) return [];

  // Split projects by blocks ending with "Tech Stack:" or starting with title lines containing "|" / year
  const blocks: string[][] = [];
  let currentBlock: string[] = [];

  for (const line of projectLines) {
    const looksLikeProjectHeader =
      currentBlock.length > 0 &&
      !/^[●•\-*]/.test(line) &&
      !/^Tech\s*Stack:/i.test(line) &&
      (line.includes("|") || /\[\s*Github\s*\]/i.test(line) || /\b(20\d{2}|Present)\b/.test(line)) &&
      currentBlock.some((l) => /^Tech\s*Stack:/i.test(l) || /^[●•\-*]/.test(l));

    if (looksLikeProjectHeader) {
      blocks.push(currentBlock);
      currentBlock = [line];
    } else {
      currentBlock.push(line);
    }
  }
  if (currentBlock.length > 0) blocks.push(currentBlock);

  return blocks.map((block, idx) => {
    const headerLine = block[0] || `Project ${idx + 1}`;
    const [rawTitlePart, rawMetaPart] = headerLine.split("|").map((s) => s.trim());
    const cleanTitle = rawTitlePart
      .replace(/\[Github\]|\[Demo\]/gi, "")
      .replace(/[—–-]\s*$/g, "")
      .trim();

    const techLine = block.find((l) => /^Tech\s*Stack:/i.test(l));
    const tags = techLine
      ? techLine
        .replace(/^Tech\s*Stack:\s*/i, "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
      : [];

    const bodyLines = block.slice(1).filter((l) => !/^Tech\s*Stack:/i.test(l));
    const bullets = joinWrappedBullets(bodyLines);
    const summary = bullets.join(" ") || cleanTitle;

    const flowParts = tags.slice(0, 3);
    const architectureNote =
      flowParts.length > 0 ? flowParts.join(" -> ") : "Production Pipeline";

    const firstSentence = bullets[0] ? bullets[0].split(".")[0] : cleanTitle;
    const isLastOdd = idx === blocks.length - 1 && blocks.length % 2 === 1;

    return {
      id: cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `project-${idx + 1}`,
      title: cleanTitle,
      subtitle: rawMetaPart || "Featured Build",
      summary,
      architectureNote,
      tags,
      metrics: firstSentence,
      accent: idx % 2 === 0 ? "cyan" : "amber",
      featuredWide: isLastOdd,
    };
  });
}

function parseExperienceStops(expLines: string[]): TimelineStop[] {
  if (expLines.length === 0) return [];
  const stops: TimelineStop[] = [];
  let currentHeader = "";
  let currentBody: string[] = [];

  const flush = () => {
    if (!currentHeader) return;
    const [rolePart, orgAndPeriod] = currentHeader.split("|").map((s) => s.trim());
    const periodMatch = (orgAndPeriod || currentHeader).match(
      /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\s*20\d{2}\s*[–-]\s*(?:Present|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\s*20\d{2}))/i
    );
    const period = periodMatch ? periodMatch[1].trim() : "Experience";
    const org = (orgAndPeriod || "")
      .replace(periodMatch?.[0] ?? "", "")
      .replace(/[,–-]\s*$/, "")
      .trim() || "Industry Experience";

    const bullets = joinWrappedBullets(currentBody);
    const scaleMatch = bullets.join(" ").match(/(\d[\d,]+\+\s*employees?)/i);

    stops.push({
      id: `exp-${stops.length + 1}`,
      period,
      title: rolePart || "Engineer",
      organization: org,
      description: bullets.join(" "),
      highlight: scaleMatch ? `${scaleMatch[1]} operations` : bullets[0]?.slice(0, 60) || org,
      tags: ["Automation", "Operations", "Analytics"],
      accent: stops.length % 2 === 0 ? "cyan" : "amber",
    });
  };

  for (const line of expLines) {
    if (!/^[●•\-*]/.test(line) && line.includes("|")) {
      flush();
      currentHeader = line;
      currentBody = [];
    } else {
      currentBody.push(line);
    }
  }
  flush();

  return stops;
}

function parseStackCategories(skillLines: string[]): StackCategory[] {
  const categories: StackCategory[] = [];
  for (const line of skillLines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const title = line.slice(0, colonIdx).trim();
    const items = line
      .slice(colonIdx + 1)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (title && items.length > 0) {
      categories.push({
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title,
        accent: categories.length % 2 === 0 ? "cyan" : "amber",
        items,
      });
    }
  }
  return categories;
}

function parseEducationStop(eduLines: string[]): TimelineStop | null {
  if (eduLines.length === 0) return null;
  const joined = eduLines.join(" ");
  const sgpaMatch = joined.match(/SGPA:\s*([0-9.]+\s*\/\s*[0-9.]+)/i);
  const periodMatch = joined.match(/(20\d{2}\s*[–-]\s*20\d{2}(?:\s*\([^)]+\))?)/i);
  const [degreePart, ...rest] = (eduLines[0] || "").split(",");
  const orgClean = rest
    .join(",")
    .replace(periodMatch?.[0] ?? "", "")
    .trim();

  return {
    id: "education",
    period: periodMatch ? periodMatch[1].trim() : "Education",
    title: degreePart?.trim() || "Degree",
    organization: orgClean || "University",
    description: joined,
    highlight: sgpaMatch ? `SGPA ${sgpaMatch[1]}` : "Academic Foundation",
    tags: sgpaMatch ? [`SGPA ${sgpaMatch[1]}`, "IT"] : ["Academic"],
    accent: "amber",
  };
}

function parseAchievements(achLines: string[]): TimelineStop[] {
  const bullets = joinWrappedBullets(achLines);
  const notable = bullets.filter((b) =>
    /competition|iit|techxpression|hackathon|datathon|award/i.test(b)
  );
  return notable.slice(0, 3).map((item, idx) => {
    const parts = item.split(/[–—-]/);
    const title = (parts[0] || item).trim();
    const desc = parts.slice(1).join("–").trim() || item;
    return {
      id: `ach-${idx + 1}`,
      period: item.match(/20\d{2}/)?.[0] || "Achievement",
      title,
      organization: "Achievement & Leadership",
      description: desc,
      highlight: title,
      tags: ["Leadership", "Achievement"],
      accent: idx % 2 === 0 ? "amber" : "cyan",
    };
  });
}

function buildDynamicStarters(
  projects: ProjectItem[],
  experience: TimelineStop[],
  stack: StackCategory[],
  achievements: TimelineStop[]
): string[] {
  const prompts: string[] = [];

  if (experience[0]) {
    prompts.push(
      `Walk me through your ${experience[0].title} impact at ${experience[0].organization}`
    );
  }
  for (const proj of projects.slice(0, 2)) {
    prompts.push(`Explain the architecture of ${proj.title}`);
  }
  if (achievements[0]) {
    prompts.push(`Tell me about ${achievements[0].title}`);
  }
  if (prompts.length < 4 && stack.length > 0) {
    const topSkills = stack
      .flatMap((c) => c.items)
      .slice(0, 4)
      .join(", ");
    prompts.push(`What have you built with ${topSkills}?`);
  }

  return prompts.slice(0, 4);
}

function parseResumeText(rawText: string, fingerprint: string): ResumeProfile {
  const lines = cleanLines(rawText);
  const sections = splitSections(lines);

  const headerText = (sections.header || []).join(" ");
  const name = sections.header?.[0] || "LAKSHYA KUMAR SINGH";
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : "lakshyasingh0806@gmail.com";

  const githubMatch = rawText.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i);
  const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i);

  const summary = (sections.summary || []).join(" ");
  const subtitle = /agentic/i.test(summary)
    ? "AI, Data Science & Agentic Systems Engineer"
    : "AI & Data Systems Engineer";

  const projects = parseProjects(sections.projects || []);
  const expStops = parseExperienceStops(sections.experience || []);
  const eduStop = parseEducationStop(sections.education || []);
  const achievementStops = parseAchievements(sections.achievements || []);
  const stackCategories = parseStackCategories(sections.skills || []);

  const certBullets = joinWrappedBullets(sections.certifications || []).flatMap((line) =>
    line
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const timeline: TimelineStop[] = [
    ...expStops,
    ...achievementStops,
    ...(eduStop ? [eduStop] : []),
  ];

  const primaryHighlight = expStops[0]
    ? `${expStops[0].organization} • ${expStops[0].highlight}`
    : "Production Data & AI Automation";

  const secondaryHighlight = eduStop
    ? `${eduStop.title} • ${eduStop.highlight}`
    : "B.Sc. Information Technology";

  const allSkillTags = stackCategories.flatMap((c) => c.items).slice(0, 8);
  const sampleJd =
    allSkillTags.length > 0
      ? `We are hiring an engineer proficient in ${allSkillTags.join(", ")}. Experience building end-to-end automated data pipelines, dashboards, and AI applications is strongly preferred.`
      : "We are hiring an AI & Data Engineer skilled in Python, ML, data pipelines, and automation.";

  const starterPrompts = buildDynamicStarters(
    projects,
    expStops,
    stackCategories,
    achievementStops
  );

  void headerText;

  return {
    fingerprint,
    name,
    subtitle,
    summary:
      summary ||
      "Building autonomous multi-agent workflows, ML pipelines, and production data automation.",
    email,
    github: githubMatch ? githubMatch[0] : "https://github.com/lakshyaksingh",
    linkedin: linkedinMatch ? linkedinMatch[0] : "https://linkedin.com/in/lakshyaksingh",
    resumePath: "/Resume.pdf",
    resumeFilename: "Lakshya_Kumar_Singh_Resume.pdf",
    highlights: {
      primary: primaryHighlight,
      secondary: secondaryHighlight,
    },
    projects,
    timeline,
    stackCategories,
    certifications: certBullets,
    starterPrompts,
    sampleJd,
  };
}

export async function getDynamicResumeProfile(): Promise<ResumeProfile> {
  const fingerprint = await getResumeFingerprint();
  if (cachedProfile && cachedProfile.fingerprint === fingerprint) {
    return cachedProfile.profile;
  }

  const rawText = await getDynamicKnowledgeBase();
  const profile = parseResumeText(rawText, fingerprint);
  cachedProfile = { fingerprint, profile };
  return profile;
}
