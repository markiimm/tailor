import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { THEME_SCRIPT, ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { PwaRegister } from "@/components/providers/PwaRegister";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Tailor — CSS para Tailwind, sob medida",
    template: "%s · Tailor",
  },
  description: SITE.description,
  applicationName: "Tailor",
  keywords: ["css", "tailwind", "tailwindcss", "converter", "css to tailwind", "conversor", "react", "jsx"],
  authors: [{ name: SITE.author, url: SITE.authorGithub }],
  creator: SITE.author,
  openGraph: {
    type: "website",
    title: "Tailor — CSS para Tailwind, sob medida",
    description: SITE.description,
    siteName: "Tailor",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tailor — CSS para Tailwind, sob medida",
    description: SITE.description,
  },
  appleWebApp: { capable: true, title: "Tailor", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`dark ${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <MotionProvider>
            <ToastProvider>{children}</ToastProvider>
          </MotionProvider>
        </ThemeProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
