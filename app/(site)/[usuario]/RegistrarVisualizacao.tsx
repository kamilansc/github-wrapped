"use client";

import { useEffect, useRef } from "react";

export default function RegistrarVisualizacao({
  usuario,
}: {
  usuario: string;
}) {
  const usuarioRegistrado = useRef<string | null>(null);

  useEffect(() => {
    const usuarioNormalizado = usuario.toLowerCase();
    if (usuarioRegistrado.current === usuarioNormalizado) return;

    usuarioRegistrado.current = usuarioNormalizado;
    void fetch(`/api/wrapped/${encodeURIComponent(usuario)}/view`, {
      method: "POST",
    })
      .then((response) => {
        if (!response.ok) {
          console.error(
            "Não foi possível registrar visualização:",
            response.status,
          );
        }
      })
      .catch((error: unknown) => {
        console.error("Não foi possível registrar visualização:", error);
      });
  }, [usuario]);

  return null;
}
