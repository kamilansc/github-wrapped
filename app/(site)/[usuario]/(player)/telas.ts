export const TELA_SLUGS = [
  "numeros",
  "linguagens",
  "destaque",
  "ritmo",
  "resumo",
] as const;

export type TelaSlug = (typeof TELA_SLUGS)[number];

export function isTelaSlug(value: string): value is TelaSlug {
  return TELA_SLUGS.some((tela) => tela === value);
}
