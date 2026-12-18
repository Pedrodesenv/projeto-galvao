import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Fontes do protótipo: Manrope no texto e Jost nos títulos em caixa alta.
const manrope = localFont({ src: "./fonts/Manrope.woff2", variable: "--font-manrope", weight: "200 800" });
const jost = localFont({ src: "./fonts/Jost.woff2", variable: "--font-jost", weight: "100 900" });

export const metadata: Metadata = {
  title: "Galvão Amorim — Portal do Corretor",
  description: "Programa de relacionamento e incentivo de vendas dos corretores",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} ${jost.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}` }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
