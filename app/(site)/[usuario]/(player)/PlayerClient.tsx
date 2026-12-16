"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, type MouseEvent, type ReactNode } from "react";
import { TELA_SLUGS, type TelaSlug } from "./telas";
import styles from "./player.module.css";

const SCREEN_DURATION_MS = 6_000;

type PlayerParams = {
  usuario: string;
  tela: TelaSlug;
};

export default function PlayerClient({ children }: { children: ReactNode }) {
  const { usuario, tela } = useParams<PlayerParams>();
  const router = useRouter();
  const currentIndex = TELA_SLUGS.indexOf(tela);

  const navigateTo = useCallback(
    (index: number) => {
      if (
        currentIndex < 0 ||
        index < 0 ||
        index >= TELA_SLUGS.length ||
        index === currentIndex
      ) {
        return;
      }

      router.push(`/${encodeURIComponent(usuario)}/${TELA_SLUGS[index]}`, {
        scroll: false,
      });
    },
    [currentIndex, router, usuario],
  );

  useEffect(() => {
    if (currentIndex < 0 || currentIndex >= TELA_SLUGS.length - 1) return;

    const timer = window.setTimeout(
      () => navigateTo(currentIndex + 1),
      SCREEN_DURATION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [currentIndex, navigateTo]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateTo(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateTo(currentIndex + 1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, navigateTo]);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (
      event.target instanceof Element &&
      event.target.closest("a, button")
    ) {
      return;
    }

    const { left, width } = event.currentTarget.getBoundingClientRect();
    const relativePosition = (event.clientX - left) / width;

    navigateTo(relativePosition < 0.3 ? currentIndex - 1 : currentIndex + 1);
  }

  return (
    <main className={styles.stage}>
      <div className={styles.frame} onClick={handleClick}>
        <Link
          aria-label="Sair da retrospectiva e voltar ao usuário"
          className={styles.closeButton}
          href={`/${encodeURIComponent(usuario)}`}
          title="Voltar à página do usuário"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </Link>
        <nav aria-label="Progresso do Wrapped" className={styles.progress}>
          {TELA_SLUGS.map((slug, index) => (
            <Link
              aria-current={index === currentIndex ? "step" : undefined}
              aria-label={`Ir para tela ${index + 1}`}
              className={styles.progressTrack}
              href={`/${encodeURIComponent(usuario)}/${slug}`}
              key={slug}
              prefetch={false}
            >
              <span
                className={[
                  styles.progressFill,
                  index < currentIndex ? styles.progressComplete : "",
                  index === currentIndex ? styles.progressActive : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                key={index === currentIndex ? tela : index}
                style={
                  index === currentIndex
                    ? { animationDuration: `${SCREEN_DURATION_MS}ms` }
                    : undefined
                }
              />
            </Link>
          ))}
        </nav>
        <div className={styles.screen} key={tela}>
          {children}
        </div>
      </div>
    </main>
  );
}
