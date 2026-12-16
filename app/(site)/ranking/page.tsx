import Link from "next/link";
import { Pagina } from "../pagina";

export default function PaginaRanking() {
  return (
    <Pagina>
      <h1>Ranking (provisório)</h1>
      <p>Rota estática `/ranking`.</p>
      <nav style={{ marginTop: "1rem" }}>
        <Link href="/">Voltar ao início</Link>
      </nav>
    </Pagina>
  );
}
