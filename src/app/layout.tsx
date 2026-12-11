import type { Metadata } from "next";
import { Space_Grotesk, Caveat, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import { getDynamicResumeProfile } from "@/lib/resume-profile";

export const dynamic = "force-dynamic";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
});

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
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${caveat.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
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
