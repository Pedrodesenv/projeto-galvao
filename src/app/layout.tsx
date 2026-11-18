import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const outfit = localFont({ src: "./fonts/Outfit.woff2", variable: "--font-outfit", weight: "100 900" });

export const metadata: Metadata = {
  title: "Galvão Amorim — Portal do Corretor",
  description: "Programa de relacionamento e incentivo de vendas dos corretores",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}` }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
