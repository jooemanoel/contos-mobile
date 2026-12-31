// Copia a biblioteca de contos para dentro do app (src/biblioteca.json) e embute as
// miniaturas das capas em WebP em assets/miniaturas/ (mapeadas em src/miniaturas.js),
// para o APK já abrir com os contos e capas mesmo sem internet.
//
// Uso: npm run embutir                 → só os contos revisados (é o que vai no APK)
//      npm run embutir -- --rascunhos  → todos, para testar (não publique o APK assim!)
const { copyFileSync, mkdirSync, rmSync, writeFileSync } = require("node:fs");
const { join, resolve } = require("node:path");

const RAIZ = resolve(__dirname, "..");
const REPO_CONTOS = resolve(RAIZ, "../contos");
const { lerCategorias, lerTodos, montarBiblioteca, origemImagem } = require(join(REPO_CONTOS, "scripts/construir.js"));

const rascunhos = process.argv.includes("--rascunhos");
const categorias = lerCategorias();
const contos = lerTodos({ categorias, rascunhos });
const biblioteca = montarBiblioteca(contos, categorias);
writeFileSync(join(RAIZ, "src/biblioteca.json"), JSON.stringify(biblioteca) + "\n");

const pastaMiniaturas = join(RAIZ, "assets/miniaturas");
rmSync(pastaMiniaturas, { recursive: true, force: true });
mkdirSync(pastaMiniaturas, { recursive: true });
const entradas = [];
for (const c of biblioteca.contos) {
  if (c.capa && typeof c.capa === "object" && c.capa.miniatura) {
    const destino = join(pastaMiniaturas, `${c.id}.webp`);
    copyFileSync(origemImagem(c.capa.miniatura), destino);
    entradas.push(`  ${JSON.stringify(c.capa.miniatura)}: require("../assets/miniaturas/${c.id}.webp"),`);
  }
}
const codigoMiniaturas = `// Mapa de miniaturas das capas embutidas no APK (gerado por scripts/embutir.js).\nexport default {\n${entradas.join("\n")}${entradas.length ? "\n" : ""}};\n`;
writeFileSync(join(RAIZ, "src/miniaturas.js"), codigoMiniaturas);

console.log(`${contos.length} conto(s), ${entradas.length} miniatura(s)${rascunhos ? " (com rascunhos)" : ""} → src/biblioteca.json (versão ${biblioteca.versao})`);
