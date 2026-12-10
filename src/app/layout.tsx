import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai, Sriracha, Young_Serif } from "next/font/google";
import "./globals.css";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-young-serif",
  display: "swap",
});

const sriracha = Sriracha({
  weight: "400",
  subsets: ["latin", "thai"],
  variable: "--font-sriracha",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  weight: ["400", "500", "600"],
  subsets: ["latin", "thai"],
  variable: "--font-noto-sans-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kret4zx",
  description: "🌱 สวัสดี, ชื่อโบววี่ ♡ ยินดีที่ได้รู้จักนะคะ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${youngSerif.variable} ${sriracha.variable} ${notoSansThai.variable}`}
    >
      <body className="bg-gingham font-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
