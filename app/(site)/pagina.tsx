import styles from "./pagina.module.css";

export function Pagina({ children }: { children: React.ReactNode }) {
  return <main className={styles.pagina}>{children}</main>;
}