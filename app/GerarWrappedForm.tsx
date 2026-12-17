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
      <div className={styles.labelGroup}>
        <label className={styles.label} htmlFor="username">
          Usuário do GitHub
        </label>
        <p className={styles.description} id="username-hint">
          Digite apenas o nome de usuário público (sem @ ou link) para gerar sua
          retrospectiva com os dados do GitHub.
        </p>
      </div>
      <div className={styles.formRow}>
        <div className={styles.inputWrap}>
          <span aria-hidden="true" className={styles.inputPrefix}>
            @
          </span>
          <input
            aria-describedby="username-hint"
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
        <button className={styles.button} disabled={pending} type="submit">
          {pending ? "Gerando..." : "Gerar Wrapped"}
        </button>
      </div>
      {state.message && (
        <p aria-live="polite" className={styles.message} role="status">
          {state.message}
        </p>
      )}
    </form>
  );
}
