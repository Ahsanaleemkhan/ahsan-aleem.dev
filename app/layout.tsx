import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ahsan Aleem — Senior Full Stack Developer",
  description:
    "Senior Full Stack Developer specializing in WordPress, Shopify, and MERN Stack development. Based in Lahore, Pakistan.",
  keywords: [
    "Ahsan Aleem",
    "Full Stack Developer",
    "WordPress Developer",
    "Shopify Developer",
    "MERN Stack",
    "Lahore Pakistan",
  ],
  authors: [{ name: "Ahsan Aleem" }],
  creator: "Ahsan Aleem",
  openGraph: {
    title: "Ahsan Aleem — Senior Full Stack Developer",
    description:
      "Senior Full Stack Developer specializing in WordPress, Shopify, and MERN Stack development.",
    url: "https://ahsan-aleem.dev",
    siteName: "Ahsan Aleem Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahsan Aleem — Senior Full Stack Developer",
    description: "Senior Full Stack Developer — WordPress, Shopify, MERN Stack",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${jakarta.variable} antialiased`} style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
