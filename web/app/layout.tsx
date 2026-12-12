import type { Metadata, Viewport } from "next";
import { Libre_Caslon_Text, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const caslon = Libre_Caslon_Text({
  variable: "--font-caslon",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
});
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
});
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "REFREN Loop",
  description: "O melodie intră. Douăsprezece clipuri ies. Publicul votează.",
};
export const viewport: Viewport = { themeColor: "#080808" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${caslon.variable} ${plexMono.variable} ${plexSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
