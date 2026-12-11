import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lakshya Kumar Singh — AI & Agentic Systems Engineer",
  description:
    "Portfolio and live AI Digital Twin of Lakshya Kumar Singh — dynamically powered by his live resume.",
  icons: {
    icon: "/assets/avatar-waving.png",
    shortcut: "/assets/avatar-waving.png",
    apple: "/assets/avatar-waving.png",
  },
  openGraph: {
    title: "Lakshya Kumar Singh — AI & Agentic Systems Engineer",
    description:
      "Interactive portfolio & live AI Digital Twin dynamically grounded in public/Resume.pdf.",
    type: "website",
    images: [
      {
        url: "/assets/avatar-waving.png",
        width: 1024,
        height: 1024,
        alt: "Lakshya Kumar Singh — AI & Agentic Systems Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lakshya Kumar Singh — AI & Agentic Systems Engineer",
    description:
      "Interactive portfolio & live AI Digital Twin dynamically grounded in public/Resume.pdf.",
    images: ["/assets/avatar-waving.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getDynamicResumeProfile();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased selection:bg-[#FFB703] selection:text-[#18181B]">
        <div className="min-h-screen flex flex-col overflow-x-hidden">
          <Header resumePath={profile.resumePath} />
          <main className="flex-1">{children}</main>
          <FooterSection
            name={profile.name}
            subtitle={profile.subtitle}
            email={profile.email}
            github={profile.github}
            linkedin={profile.linkedin}
            resumePath={profile.resumePath}
            resumeFilename={profile.resumeFilename}
          />
        </div>
      </body>
    </html>
  );
}
