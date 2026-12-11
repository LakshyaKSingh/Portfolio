import HeroSection from "@/components/HeroSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profile = await getDynamicResumeProfile();

  return (
    <HeroSection
      name={profile.name}
      subtitle={profile.subtitle}
      summary={profile.summary}
      primaryHighlight={profile.highlights.primary}
      secondaryHighlight={profile.highlights.secondary}
    />
  );
}
