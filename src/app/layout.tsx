import type { Metadata, Viewport } from "next";
import { Courier_Prime } from "next/font/google";
import "./globals.css";
import { initScript } from "@/components/grow";

// PRD: all text in Courier Prime, regular weight; bold only for the selected intensity/sweetness label.
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-courier", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Taigu 大愚 — Menu",
  description: "Matcha and hojicha drinks, Japanese desserts and bento at Taigu. See every item as a watercolour painting, with prices.",
  openGraph: {
    title: "Taigu 大愚 — Menu",
    description: "Matcha and hojicha drinks, Japanese desserts and bento. Browse the full menu before you visit.",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Taigu logo" }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F2EBDD",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-grow is set by the inline script before first paint (header bonsai animation)
    <html lang="en" className={courier.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
