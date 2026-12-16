import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import RegistrarVisualizacao from "./RegistrarVisualizacao";
import styles from "./wrapped.module.css";

async function ConteudoCapa({
  params,
}: Pick<PageProps<"/[usuario]">, "params">) {
  const { usuario } = await params;
  const year = await getCurrentYear();
  const wrapped = await getWrapped(usuario.toLowerCase(), year);

  if (!wrapped) notFound();

  return (
    <main className={styles.coverPage}>
      <RegistrarVisualizacao usuario={usuario} />
      <section className={styles.coverCard}>
        <p className={styles.coverKicker}>Sua retrospectiva do GitHub</p>
        <div className={styles.avatar}>
          {wrapped.data.avatarUrl ? (
            <Image
              alt={`Avatar de ${usuario}`}
              className={styles.avatarImage}
              height={160}
              priority
              src={wrapped.data.avatarUrl}
              width={160}
            />
          ) : (
            <span aria-hidden="true" className={styles.avatarFallback}>
              {usuario.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <h1 className={styles.coverName}>{usuario}</h1>
        <p className={styles.coverYear}>{wrapped.year}</p>
        <Link className={styles.startLink} href={`/${usuario}/numeros`}>
          Começar
        </Link>
      </section>
    </main>
  );
}

export default function PaginaUsuario({
  params,
}: PageProps<"/[usuario]">) {
  return (
    <Suspense fallback={<p>Carregando capa...</p>}>
      <ConteudoCapa params={params} />
    </Suspense>
  );
}
