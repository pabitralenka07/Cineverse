import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CINEVERSE — 3D Cinema Ticket Booking",
  description:
    "Next-generation movie ticket booking with a 3D panorama hero, live cinema hall seat picker, and instant QR tickets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#07080d] font-sans text-white antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
