import ExperienceSection from "@/components/ExperienceSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

export default async function ExperiencePage() {
  const profile = await getDynamicResumeProfile();

  return (
    <ExperienceSection
      timeline={profile.timeline}
      stackCategories={profile.stackCategories}
      certifications={profile.certifications}
      email={profile.email}
      github={profile.github}
      linkedin={profile.linkedin}
      resumePath={profile.resumePath}
      resumeFilename={profile.resumeFilename}
    />
  );
}
