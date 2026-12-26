import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { content } from "@/lib/content";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin", "vietnamese"], weight: ["500", "700", "800"] });
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam", subsets: ["latin", "vietnamese"], weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(content.siteUrl),
  title: `Thiệp mời tốt nghiệp · ${content.shortName}`,
  description: `Lễ tốt nghiệp của ${content.honoree} · 09/01/2027 · ${content.institution}`,
};
export const viewport: Viewport = { themeColor: "#fffdf6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${bricolage.variable} ${beVietnam.variable}`}>
      <body className="min-h-dvh antialiased">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
