import { Suspense, type CSSProperties } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import styles from "./wrapped.module.css";

type ThemeVariables = CSSProperties &
  Record<
    | "--palette-bg"
    | "--fg"
    | "--ac"
    | "--a"
    | "--b"
    | "--c1"
    | "--c2"
    | "--c3",
    string
  >;

async function ConteudoLayout({
  children,
  modal,
  params,
}: LayoutProps<"/[usuario]">) {
  const { usuario } = await params;
  const wrapped = await getWrapped(
    usuario.toLowerCase(),
    await getCurrentYear(),
  );

  if (!wrapped) {
    return (
      <>
        {children}
        {modal}
      </>
    );
  }

  const palette = wrapped.data.palette;
  if (!palette) {
    throw new Error(`O Wrapped de ${usuario} não contém uma paleta salva.`);
  }

  const themeStyle: ThemeVariables = {
    "--palette-bg": palette.bg,
    "--fg": palette.fg,
    "--ac": palette.accent,
    "--a": palette.c1,
    "--b": palette.c2,
    "--c1": palette.c1,
    "--c2": palette.c2,
    "--c3": palette.c3,
  };

  return (
    <div style={themeStyle}>
      {children}
      {modal}
    </div>
  );
}

export default function UsuarioLayout(props: LayoutProps<"/[usuario]">) {
  return (
    <Suspense
      fallback={
        <main className={styles.coverPage}>
          <p className={styles.routeLoading}>Carregando Wrapped...</p>
        </main>
      }
    >
      <ConteudoLayout {...props} />
    </Suspense>
  );
}
