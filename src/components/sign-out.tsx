"use client";

import { authClient } from "@/lib/auth-client";

/** Sai da conta e abre a tela de login indicada (corretor: /login, equipe: /equipe). */
export function SignOut({ className = "", to = "/login" }: { className?: string; to?: string }) {
  return (
    <button
      className={className}
      onClick={async () => {
        await authClient.signOut();
        // Navegação completa: evita que a página atual recarregue sem sessão e mande para outro login.
        window.location.assign(to);
      }}
    >
      Sair
    </button>
  );
}
