import BuildsSection from "@/components/BuildsSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

export default async function BuildsPage() {
  const profile = await getDynamicResumeProfile();

  return (
    <BuildsSection
      projects={profile.projects}
      stackCategories={profile.stackCategories}
    />
  );
}
