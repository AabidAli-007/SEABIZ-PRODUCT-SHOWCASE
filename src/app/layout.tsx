import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";
import DoodleBackground from "@/components/DoodleBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const oswald = Oswald({
  weight: ["300","400","500","600","700"],
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SEABIZ | Product Marketing Catalogue",
  description: "Connecting Products with Markets. Explore the SEABIZ FMCG digital product catalogue.",
  icons: {
    icon: "/brand/seabiz-logo-transparent.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${oswald.variable} antialiased`}>
        <DoodleBackground />
        {children}
      </body>
    </html>
  );
}
