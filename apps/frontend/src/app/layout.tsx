import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Self Sell",
  description: "Gerador de landing pages para afiliados"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="mx-auto min-h-screen w-full max-w-5xl p-6">{children}</main>
      </body>
    </html>
  );
}
