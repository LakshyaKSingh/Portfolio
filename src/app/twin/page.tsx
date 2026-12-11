import TwinSection from "@/components/TwinSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

export default async function TwinPage() {
  const profile = await getDynamicResumeProfile();

  return (
    <TwinSection
      initialStarters={profile.starterPrompts}
      sampleJd={profile.sampleJd}
    />
  );
}
