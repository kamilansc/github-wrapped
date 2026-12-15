export default function UsuarioLayout({
  children,
  modal,
}: LayoutProps<"/[usuario]">) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
