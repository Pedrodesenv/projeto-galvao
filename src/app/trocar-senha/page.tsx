import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { TrocarSenhaForm } from "./form";

export const metadata = { title: "Crie a sua senha · Conexão GA" };

export default function TrocarSenhaPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4ece0] px-8 py-14 text-[#2b2118]">
      <div className="w-full max-w-[342px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="mb-10 w-32 bg-[#1a1410] p-2" />
        <Suspense fallback={<p className="text-sm text-[#7a6a58]">Carregando…</p>}>
          <Gate />
        </Suspense>
      </div>
    </main>
  );
}

/** Só quem está com senha provisória fica nesta tela. */
async function Gate() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.mustChangePassword) redirect("/");
  return <TrocarSenhaForm />;
}