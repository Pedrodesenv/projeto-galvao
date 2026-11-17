"use client";

import { useState } from "react";
import { Field, FormError, FormOk } from "@/components/form";
import { authClient } from "@/lib/auth-client";

export function ChangePasswordForm() {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="card max-w-md space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        const current = String(f.get("current") ?? ""), next = String(f.get("next") ?? ""), again = String(f.get("again") ?? "");
        setError(""); setOk("");
        if (next.length < 8) return setError("A nova senha precisa ter pelo menos 8 caracteres.");
        if (next !== again) return setError("A confirmação não confere com a nova senha.");
        if (next === current) return setError("A nova senha precisa ser diferente da atual.");
        setBusy(true);
        const { error: err } = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
        setBusy(false);
        if (err) return setError(err.message?.toLowerCase().includes("password") ? "A senha atual está incorreta." : "Não foi possível trocar a senha. Tente de novo.");
        form.reset();
        setOk("Senha alterada. Os outros aparelhos conectados foram desconectados.");
      }}
    >
      <Field label="Senha atual"><input className="input" type="password" name="current" required autoComplete="current-password" /></Field>
      <Field label="Nova senha" hint="Mínimo de 8 caracteres"><input className="input" type="password" name="next" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="Repita a nova senha"><input className="input" type="password" name="again" required minLength={8} autoComplete="new-password" /></Field>
      <FormError message={error} />
      <FormOk message={ok} />
      <button className="btn disabled:opacity-60" disabled={busy}>{busy ? "Salvando…" : "Trocar senha"}</button>
    </form>
  );
}
