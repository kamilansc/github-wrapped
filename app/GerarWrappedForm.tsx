"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";
import styles from "./GerarWrappedForm.module.css";

const initialGenerateWrappedState = {
  message: "",
};

export function GerarWrappedForm() {
  const [state, formAction, pending] = useActionState(
    gerarWrapped,
    initialGenerateWrappedState,
  );

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.label} htmlFor="username">
        Usuário do GitHub
      </label>
      <div className={styles.inputWrap}>
        <span aria-hidden="true" className={styles.inputPrefix}>
          @
        </span>
        <input
          autoComplete="username"
          className={styles.input}
          id="username"
          maxLength={39}
          name="username"
          placeholder="octocat"
          required
          type="text"
        />
      </div>
      {state.message && (
        <p aria-live="polite" className={styles.message} role="status">
          {state.message}
        </p>
      )}
      <button className={styles.button} disabled={pending} type="submit">
        {pending ? "Gerando..." : "Gerar Wrapped"}
      </button>
    </form>
  );
}
