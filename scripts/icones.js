// Gera os ícones do app: um livro aberto em traço, no estilo das ilustrações dos contos.
// Uso: npm run icones   (grava em assets/)
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const sharp = require("sharp");

const COR_FUNDO = "#b4532a"; // mesma cor de destaque do tema claro
const COR_SIMBOLO = "#ffffff";

// Livro aberto com uma estrelinha em cima (viewBox 0 0 100 100).
const LIVRO = (cor) => `
  <g fill="none" stroke="${cor}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M50 34 Q36 24 12 26 V76 Q36 74 50 84 Q64 74 88 76 V26 Q64 24 50 34 Z"/>
    <path d="M50 34 V84"/>
    <path d="M22 40 q12 -2 20 4 M22 52 q12 -2 20 4 M58 44 q8 -6 20 -4 M58 56 q8 -6 20 -4"/>
    <path d="M50 4 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 Z" fill="${cor}"/>
  </g>`;

function svg(tamanho, proporcao, fundo, cantos = 0, cor = COR_SIMBOLO) {
  const lado = tamanho * proporcao;
  const margem = (tamanho - lado) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}" viewBox="0 0 ${tamanho} ${tamanho}">
  ${fundo ? `<rect width="${tamanho}" height="${tamanho}" rx="${cantos}" fill="${fundo}"/>` : ""}
  <svg x="${margem}" y="${margem}" width="${lado}" height="${lado}" viewBox="0 0 100 100">${LIVRO(cor)}</svg>
</svg>`;
}

const ICONES = {
  "icon.png": svg(1024, 0.62, COR_FUNDO),
  // Ícone adaptativo do Android: só ~66% central fica sempre visível.
  "android-icon-foreground.png": svg(1024, 0.44, null),
  "android-icon-background.png": svg(1024, 0, COR_FUNDO),
  "android-icon-monochrome.png": svg(1024, 0.44, null, 0, "#000000"),
  "splash-icon.png": svg(512, 0.9, null),
  "favicon.png": svg(48, 0.8, COR_FUNDO, 10),
};

(async () => {
  for (const [nome, conteudo] of Object.entries(ICONES)) {
    writeFileSync(join(__dirname, "../assets", nome), await sharp(Buffer.from(conteudo)).png().toBuffer());
    console.log(`Gerado assets/${nome}`);
  }
})();
