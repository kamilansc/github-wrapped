import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GitHub Wrapped",
    template: "%s | GitHub Wrapped",
  },
  description:
    "Sua retrospectiva anual do GitHub em formato de stories: números, linguagens, repositório destaque e ritmo de código.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={jetbrainsMono.variable}>
      <body>{children}</body>
    </html>
  );
}
