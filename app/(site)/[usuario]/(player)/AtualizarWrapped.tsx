"use client";

import { useActionState } from "react";
import { atualizarWrapped } from "@/lib/actions";
import styles from "./AtualizarWrapped.module.css";

export function AtualizarWrapped({ username }: { username: string }) {
  const [state, formAction, pending] = useActionState(atualizarWrapped, {
    message: "",
  });

  return (
    <form action={formAction} className={styles.updateForm}>
      <input name="username" type="hidden" value={username} />
      <button className={styles.updateButton} disabled={pending} type="submit">
        {pending ? "Atualizando..." : "Atualizar"}
      </button>
      {state.message && (
        <p aria-live="polite" className={styles.updateMessage} role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
