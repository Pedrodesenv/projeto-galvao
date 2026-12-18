import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ResetForm } from "./reset-form";

export const metadata = { title: "Nova senha · Conexão GA" };

export default function RedefinirSenha({ searchParams }: PageProps<"/redefinir-senha">) {
  return (
    <AuthShell>
      <Suspense fallback={null}>
        <Inner searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Inner({ searchParams }: { searchParams: PageProps<"/redefinir-senha">["searchParams"] }) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <ResetForm token={one(q.token)} invalid={!!one(q.error)} />;
}
