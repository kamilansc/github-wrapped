import { Suspense, type ReactNode } from "react";
import PlayerClient from "./PlayerClient";
import styles from "./player.module.css";

export default function PlayerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className={styles.stage}>
          <p className={styles.loadingState}>Carregando player...</p>
        </main>
      }
    >
      <PlayerClient>{children}</PlayerClient>
    </Suspense>
  );
}
