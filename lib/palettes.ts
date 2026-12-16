export type Palette = {
  name: string;
  bg: string;
  fg: string;
  accent: string;
  c1: string;
  c2: string;
  c3: string;
};

export const palettes: Palette[] = [
  {
    name: "neon-original",
    bg: "#0a0a23",
    fg: "#f7f7ff",
    accent: "#00e5c3",
    c1: "#0a0a23",
    c2: "#00e5c3",
    c3: "#7b5cff",
  },
  {
    name: "rosa-coral",
    bg: "#25102f",
    fg: "#fff8fb",
    accent: "#ff668a",
    c1: "#25102f",
    c2: "#ff668a",
    c3: "#ffb347",
  },
  {
    name: "oceano",
    bg: "#061f33",
    fg: "#f3fbff",
    accent: "#35d4ff",
    c1: "#061f33",
    c2: "#35d4ff",
    c3: "#2266e3",
  },
  {
    name: "floresta",
    bg: "#10271d",
    fg: "#f6fff8",
    accent: "#67d68a",
    c1: "#10271d",
    c2: "#67d68a",
    c3: "#d3d36b",
  },
  {
    name: "violeta",
    bg: "#1b1238",
    fg: "#faf7ff",
    accent: "#ad79ff",
    c1: "#1b1238",
    c2: "#ad79ff",
    c3: "#ed66b3",
  },
  {
    name: "laranja",
    bg: "#35170f",
    fg: "#fffaf5",
    accent: "#ff9f43",
    c1: "#35170f",
    c2: "#ff9f43",
    c3: "#e85d75",
  },
  {
    name: "grafite-lima",
    bg: "#171b1f",
    fg: "#f7fff1",
    accent: "#b5df52",
    c1: "#171b1f",
    c2: "#b5df52",
    c3: "#3bc2a5",
  },
  {
    name: "azul-royal",
    bg: "#101a44",
    fg: "#f7f9ff",
    accent: "#61a5ff",
    c1: "#101a44",
    c2: "#61a5ff",
    c3: "#8a70ff",
  },
];

export function getRandomPalette(): Palette {
  const index = Math.floor(Math.random() * palettes.length);
  return palettes[index];
}
