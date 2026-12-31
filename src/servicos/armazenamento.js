// Arquivos do app em Paths.document (apagados só ao desinstalar ou limpar os dados):
//   biblioteca.json    última biblioteca baixada (textos + ilustrações)
//   preferencias.json  tamanho da letra, maiúsculas, tema
//   progresso.json     onde parou em cada conto, contos lidos, último aberto
//
// A biblioteca vem do GitHub Pages do repositório "contos": primeiro o catalogo.json
// (pequeno, diz a versão e o nome do arquivo), e só se a versão mudou, a biblioteca.
// O app também traz uma biblioteca embutida (src/biblioteca.json), usada até a primeira
// atualização, para funcionar sem internet desde a instalação.
import { Image } from "expo-image";
import embutida from "../biblioteca.json";
import { TAMANHO_PADRAO, bibliotecaValida, imagensDaBiblioteca, urlImagem } from "../nucleo/texto.js";
import { gravarJSON, lerJSON } from "./arquivos";

export const URL_BASE = "https://jooemanoel.github.io/contos/v2";
const TEMPO_LIMITE_MS = 20000;

export function urlDaImagem(arquivo) {
  return urlImagem(arquivo, URL_BASE);
}

/**
 * Baixa todas as pinturas da biblioteca para o cache em disco do expo-image, em pequenos
 * lotes, avisando o progresso (feitos, total). Devolve { feitos, total, falhas }.
 */
export async function baixarTodasImagens(biblioteca, aoProgresso) {
  const arquivos = imagensDaBiblioteca(biblioteca, { incluirMiniaturas: true });
  const total = arquivos.length;
  let feitos = 0;
  let falhas = 0;
  aoProgresso?.(0, total);
  const LOTE = 6;
  for (let i = 0; i < total; i += LOTE) {
    const urls = arquivos.slice(i, i + LOTE).map(urlDaImagem);
    const resultados = await Promise.all(urls.map((u) => Image.prefetch(u, "disk").catch(() => false)));
    for (const ok of resultados) {
      if (ok) feitos++;
      else falhas++;
    }
    aoProgresso?.(feitos + falhas, total);
  }
  return { feitos, total, falhas };
}

const ARQUIVO_BIBLIOTECA = "biblioteca.json";
const ARQUIVO_PREFERENCIAS = "preferencias.json";
const ARQUIVO_PROGRESSO = "progresso.json";

// ---------- Biblioteca ----------

/** A biblioteca baixada, ou a embutida no app se ainda não houver uma. */
export function bibliotecaLocal() {
  const salva = lerJSON(ARQUIVO_BIBLIOTECA, null);
  return bibliotecaValida(salva) ? salva : embutida;
}

async function buscar(url) {
  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
  try {
    const resposta = await fetch(url, { cache: "no-store", signal: controle.signal });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(temporizador);
  }
}

/**
 * Busca a biblioteca nova, se houver. Devolve a biblioteca nova ou null (já estava em dia).
 * Lança erro se estiver sem internet ou se o arquivo vier estragado.
 */
export async function atualizarBiblioteca(versaoAtual) {
  const catalogo = await buscar(`${URL_BASE}/catalogo.json?t=${Date.now()}`);
  if (!catalogo?.versao || !catalogo?.arquivo) throw new Error("O catálogo recebido é inválido.");
  if (catalogo.versao === versaoAtual) return null;
  const nova = await buscar(`${URL_BASE}/${catalogo.arquivo}`);
  if (!bibliotecaValida(nova)) throw new Error("A biblioteca recebida é inválida.");
  gravarJSON(ARQUIVO_BIBLIOTECA, nova);
  return nova;
}

// ---------- Preferências ----------

export const PREFERENCIAS_PADRAO = { tamanho: TAMANHO_PADRAO, maiusculas: false, tema: "sistema" };

export function lerPreferencias() {
  return { ...PREFERENCIAS_PADRAO, ...lerJSON(ARQUIVO_PREFERENCIAS, {}) };
}

export function gravarPreferencias(p) {
  gravarJSON(ARQUIVO_PREFERENCIAS, p);
}

// ---------- Progresso ----------
// { contos: { [id]: { fracao, lido, atualizadoEm } }, ultimo }

export function lerProgresso() {
  return { contos: {}, ultimo: null, ...lerJSON(ARQUIVO_PROGRESSO, {}) };
}

export function gravarProgresso(p) {
  gravarJSON(ARQUIVO_PROGRESSO, p);
}
