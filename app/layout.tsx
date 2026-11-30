import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { BASE_PATH } from "@/lib/base-path";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  weight: ["400", "500", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://affectioned.com"),
  title: "AFFECTIONED — Makassar Streetwear",
  description:
    "AFFECTIONED — independent streetwear from Makassar. WhatsApp, TikTok, Instagram and the online store.",
  openGraph: {
    title: "AFFECTIONED — Makassar Streetwear",
    description: "Independent streetwear from Makassar. Order via WhatsApp.",
    images: [`${BASE_PATH}/garments/i-dont-care-tee-520.webp`],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

/** Set the theme before paint so there is no flash of the wrong one. */
const themeScript = `(function(){try{var s=localStorage.getItem('aff-theme');document.documentElement.dataset.theme=(s==='light'||s==='dark')?s:'dark';}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} antialiased`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
