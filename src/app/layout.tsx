import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nutri AI",
  description: "Agente nutricional com IA para planos alimentares personalizados",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}