import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Great_Vibes,
  Inter
} from "next/font/google";
import { PlannerProvider } from "@/components/layout/planner-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant"
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes"
});

export const metadata: Metadata = {
  title: "Do Sim ao Nosso Lar",
  description:
    "Planejamento do casamento e da futura casa de Alessandro e Larissa."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.variable} ${cormorant.variable} ${greatVibes.variable}`}
      >
        <PlannerProvider>{children}</PlannerProvider>
      </body>
    </html>
  );
}
