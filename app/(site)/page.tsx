import Link from "next/link";

export default function PaginaInicial() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>GitHub Wrapped — Início (provisório)</h1>
      <p>Estrutura inicial de rotas da Etapa 1.</p>
      <nav style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <Link href="/ranking">Ranking</Link>
        <Link href="/torvalds">Capa (/torvalds)</Link>
        <Link href="/torvalds/numeros">Tela (/torvalds/numeros)</Link>
        <Link href="/torvalds/compartilhar">Compartilhar (/torvalds/compartilhar)</Link>
      </nav>
    </main>
  );
}
