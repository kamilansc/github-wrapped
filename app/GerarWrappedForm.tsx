"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";

const initialGenerateWrappedState = {
  message: "",
};

export function GerarWrappedForm() {
  const [state, formAction, pending] = useActionState(
    gerarWrapped,
    initialGenerateWrappedState,
  );

  return (
    <form action={formAction}>
      <label htmlFor="username">Usuário do GitHub</label>
      <input
        id="username"
        name="username"
        type="text"
        autoComplete="username"
        placeholder="octocat"
        maxLength={39}
        required
      />
      {state.message && <p aria-live="polite">{state.message}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Gerando..." : "Gerar Wrapped"}
      </button>
    </form>
  );
}
