import Link from "next/link";

export default function PaginaRanking() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Ranking (provisório)</h1>
      <p>Rota estática `/ranking`.</p>
      <nav style={{ marginTop: "1rem" }}>
        <Link href="/">Voltar ao início</Link>
      </nav>
    </main>
  );
}
