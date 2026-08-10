import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Manutenção Rodar",
  description: "Gestão de frota com login administrativo JWT"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
