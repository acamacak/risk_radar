import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const image = new URL("/og.png", base).toString();

  return {
    metadataBase: base,
    title: "Risk Radar · AI-assisted RAID monitoring",
    description: "A guided workflow that monitors delivery updates, flags risks, dependencies and blockers, and keeps a programme manager in control of the RAID log.",
    openGraph: {
      title: "Risk Radar · Flag delivery risk early",
      description: "Monitor issue updates, review AI-proposed risks, and update the RAID log with human approval.",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: "Risk Radar social preview" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Risk Radar · Flag delivery risk early",
      description: "Monitor issue updates, review AI-proposed risks, and update the RAID log with human approval.",
      images: [image],
    },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#566b9f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
