"use client";

import { useActionState } from "react";
import {
  registrarReacao,
  type ReactionActionState,
} from "@/lib/actions";
import type { ReactionCounts, ReactionKind } from "@/lib/supabase";
import styles from "../../wrapped.module.css";

const INITIAL_STATE: ReactionActionState = {
  status: "idle",
  message: "",
};

const REACTIONS: {
  kind: ReactionKind;
  label: string;
  emoji: string;
}[] = [
  { kind: "fogo", label: "Fogo", emoji: "🔥" },
  { kind: "palmas", label: "Palmas", emoji: "👏" },
  { kind: "uau", label: "Uau", emoji: "😮" },
];

export function ReacoesWrapped({
  wrappedId,
  counts,
}: {
  wrappedId: string;
  counts: ReactionCounts;
}) {
  const [state, formAction, pending] = useActionState(
    registrarReacao,
    INITIAL_STATE,
  );

  return (
    <div className={styles.reactions}>
      <form action={formAction}>
        <input name="wrappedId" type="hidden" value={wrappedId} />
        <div
          aria-label="Reagir a este Wrapped"
          className={styles.reactionButtons}
          role="group"
        >
          {REACTIONS.map(({ kind, label, emoji }) => (
            <button
              className={styles.reactionButton}
              disabled={pending}
              key={kind}
              name="kind"
              type="submit"
              value={kind}
            >
              <span aria-hidden="true">{emoji}</span>
              <span>{label}</span>
              <strong>{counts[kind].toLocaleString("pt-BR")}</strong>
            </button>
          ))}
        </div>
      </form>
      <p
        aria-live="polite"
        className={styles.reactionStatus}
        data-status={state.status}
      >
        {pending ? "Enviando reação..." : state.message}
      </p>
    </div>
  );
}
