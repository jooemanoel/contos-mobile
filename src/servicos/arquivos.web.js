// Versão web de arquivos.js (o expo-file-system não funciona no navegador): localStorage.
// Serve só para testar o app no Expo web.
const PREFIXO = "contos:";

export function lerJSON(nome, padrao) {
  try {
    const t = globalThis.localStorage?.getItem(PREFIXO + nome);
    return t ? JSON.parse(t) : padrao;
  } catch {
    return padrao;
  }
}

export function gravarJSON(nome, dados) {
  try {
    globalThis.localStorage?.setItem(PREFIXO + nome, JSON.stringify(dados));
  } catch {
    // cota cheia: só não guarda
  }
}
