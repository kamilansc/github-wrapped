import type { ReactNode } from "react";
import styles from "./player.module.css";

export default function PlayerLayout({ children }: { children: ReactNode }) {
  return (
    <main className={styles.stage}>
      <div className={styles.frame}>
        <div className={styles.progress} aria-label="Progresso do Wrapped">
          {Array.from({ length: 5 }, (_, index) => (
            <span className={styles.progressTrack} key={index}>
              <span className={styles.progressFill} />
            </span>
          ))}
        </div>
        <div className={styles.screen}>{children}</div>
      </div>
    </main>
  );
}
