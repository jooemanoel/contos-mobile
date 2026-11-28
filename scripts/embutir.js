// Copia a biblioteca de contos para dentro do app (src/biblioteca.json), para o APK já
// abrir com os contos mesmo sem internet. Lê direto do repositório "contos" ao lado.
//
// Uso: npm run embutir                 → só os contos revisados (é o que vai no APK)
//      npm run embutir -- --rascunhos  → todos, para testar (não publique o APK assim!)
const { writeFileSync } = require("node:fs");
const { join, resolve } = require("node:path");

const RAIZ = resolve(__dirname, "..");
const REPO_CONTOS = resolve(RAIZ, "../contos");
const { lerCategorias, lerTodos, montarBiblioteca } = require(join(REPO_CONTOS, "scripts/construir.js"));

const rascunhos = process.argv.includes("--rascunhos");
const categorias = lerCategorias();
const contos = lerTodos({ categorias, rascunhos });
const biblioteca = montarBiblioteca(contos, categorias);
writeFileSync(join(RAIZ, "src/biblioteca.json"), JSON.stringify(biblioteca) + "\n");
console.log(`${contos.length} conto(s)${rascunhos ? " (com rascunhos)" : ""} → src/biblioteca.json (versão ${biblioteca.versao})`);
