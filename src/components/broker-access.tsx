"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { resetBrokerPassword, setBrokerActive } from "@/app/admin-actions";
import { TempPassword } from "@/components/broker-form";
import { FormError } from "@/components/form";

export function BrokerAccess({ brokerId, active, canReset }: { brokerId: string; active: boolean; canReset: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [temp, setTemp] = useState("");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          className="btn-ghost disabled:opacity-60"
          disabled={pending}
          onClick={() => {
            if (active && !window.confirm("Desativar o acesso deste corretor? Ele será desconectado agora.")) return;
            start(async () => {
              setError(""); setTemp("");
              const r = await setBrokerActive(brokerId, !active);
              if (!r.ok) setError(r.error ?? "Erro.");
              router.refresh();
            });
          }}
        >
          {active ? "Desativar acesso" : "Reativar acesso"}
        </button>
        {canReset && (
          <button
            className="btn-ghost disabled:opacity-60"
            disabled={pending}
            onClick={() => {
              if (!window.confirm("Gerar uma nova senha provisória? A senha atual deixa de funcionar e o corretor será desconectado.")) return;
              start(async () => {
                setError(""); setTemp("");
                const r = await resetBrokerPassword(brokerId);
                if (r.ok && r.tempPassword) setTemp(r.tempPassword); else setError(r.error ?? "Erro.");
              });
            }}
          >
            Redefinir senha
          </button>
        )}
      </div>
      <FormError message={error} />
      {temp && <TempPassword value={temp} />}
    </div>
  );
}
