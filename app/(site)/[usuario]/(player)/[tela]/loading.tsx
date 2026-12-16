import styles from "../../wrapped.module.css";

export default function LoadingTela() {
  return (
    <section
      aria-busy="true"
      aria-label="Carregando tela da retrospectiva"
      className={styles.slide}
    >
      <p className={styles.eyebrow}>Sua retrospectiva</p>
      <h1 className={styles.slideTitle}>Preparando seus destaques...</h1>
      <div aria-hidden="true" className={styles.statGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            className={styles.statCard}
            key={index}
            style={{
              minHeight: "5rem",
              background:
                "color-mix(in srgb, var(--fg) 12%, transparent)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
