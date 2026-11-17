"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/app/admin-actions";

/**
 * Envia o formulário para uma ação do servidor SEM limpar os campos quando há erro
 * (o <form action={...}> do React 19 apaga tudo depois de cada envio).
 */
export function useFormAction(action: (prev: FormState, data: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(action, { ok: false });
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, pending, onSubmit };
}
