// Cores, fontes e estilos do app. O tema (sistema, claro, sépia ou escuro) e o tamanho da
// letra vêm das preferências (estado/preferencias.js).
import { useMemo } from "react";
import { StyleSheet, useColorScheme } from "react-native";
import { usePreferencias } from "./estado/preferencias";
import { TAMANHOS } from "./nucleo/texto.js";

export const CORES = {
  claro: {
    nome: "claro",
    escuro: false,
    fundo: "#fbf8f2",
    superficie: "#ffffff",
    texto: "#2a2620",
    textoSuave: "#6d655a",
    borda: "#e2dbcf",
    destaque: "#b4532a",
    sobreDestaque: "#ffffff",
    certo: "#2f7a3e",
    aviso: "#7a5200",
    avisoFundo: "#fff1cf",
    erro: "#b3261e",
    erroFundo: "#fbe9e7",
  },
  sepia: {
    nome: "sepia",
    escuro: false,
    fundo: "#f3e7cf",
    superficie: "#f9f0dd",
    texto: "#4a3b28",
    textoSuave: "#7d6a50",
    borda: "#dccaa6",
    destaque: "#9c4a22",
    sobreDestaque: "#fff8ec",
    certo: "#4a6b2a",
    aviso: "#6d4a00",
    avisoFundo: "#f7e2b0",
    erro: "#a3341a",
    erroFundo: "#f6d9c8",
  },
  escuro: {
    nome: "escuro",
    escuro: true,
    fundo: "#1b1a18",
    superficie: "#26241f",
    texto: "#e9e4d8",
    textoSuave: "#a59e90",
    borda: "#3a3730",
    destaque: "#f0a477",
    sobreDestaque: "#2a160b",
    certo: "#8fcf8f",
    aviso: "#ffd27a",
    avisoFundo: "#3a2e12",
    erro: "#ff8a80",
    erroFundo: "#3a1a18",
  },
};

// Atkinson Hyperlegible: fonte pensada para leitura fácil (letras como b/d e I/l bem
// diferentes). Carregada em App.js com useFonts; o negrito é outra família (o Android não
// aplica fontWeight a fontes carregadas assim).
export const FONTE = "Atkinson";
export const FONTE_NEGRITO = "AtkinsonNegrito";

/** Troca fontWeight por FONTE/FONTE_NEGRITO em todo estilo de texto. */
function comFonte(estilos) {
  for (const estilo of Object.values(estilos)) {
    if (estilo.fontSize == null && estilo.fontWeight == null) continue;
    const negrito = Number(estilo.fontWeight) >= 600 || estilo.fontWeight === "bold";
    estilo.fontFamily ??= negrito ? FONTE_NEGRITO : FONTE;
    delete estilo.fontWeight;
  }
  return estilos;
}

/** Tema efetivo: "sistema" vira claro ou escuro conforme o aparelho. */
export function useTema() {
  const { preferencias } = usePreferencias();
  const sistema = useColorScheme() === "dark" ? "escuro" : "claro";
  return preferencias.tema === "sistema" ? sistema : preferencias.tema;
}

export function useEstilos() {
  const tema = useTema();
  const { preferencias } = usePreferencias();
  const tamanho = TAMANHOS[preferencias.tamanho] ?? TAMANHOS[2];
  return useMemo(() => {
    const cores = CORES[tema] ?? CORES.claro;
    return { cores, tamanho, e: criarEstilos(cores, tamanho) };
  }, [tema, tamanho]);
}

function criarEstilos(c, tamanho) {
  const cartao = { backgroundColor: c.superficie, borderWidth: 1, borderColor: c.borda, borderRadius: 14, padding: 14 };
  return StyleSheet.create(
    comFonte({
      app: { flex: 1, backgroundColor: c.fundo },
      pagina: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 48, width: "100%", maxWidth: 680, alignSelf: "center" },
      barra: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, minHeight: 56, borderBottomWidth: 1, borderColor: c.borda, backgroundColor: c.superficie },
      barraTitulo: { flex: 1, color: c.texto, fontSize: 20, fontWeight: "700", paddingHorizontal: 6 },
      botaoBarra: { minWidth: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
      botaoBarraTexto: { color: c.destaque, fontSize: 19, fontWeight: "700" },
      titulo: { color: c.texto, fontSize: 24, fontWeight: "700", lineHeight: 30 },
      secao: { color: c.texto, fontSize: 19, fontWeight: "700", marginTop: 22, marginBottom: 8 },
      texto: { color: c.texto, fontSize: 16, lineHeight: 23 },
      textoSuave: { color: c.textoSuave, fontSize: 14, lineHeight: 20 },
      cartao,
      cartaoConto: { ...cartao, flexDirection: "row", gap: 12, marginBottom: 10, padding: 10, alignItems: "center" },
      linha: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
      botao: { borderRadius: 24, paddingVertical: 10, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", backgroundColor: c.destaque, minHeight: 46 },
      botaoTexto: { color: c.sobreDestaque, fontSize: 16, fontWeight: "700" },
      botaoSecundario: { borderRadius: 24, paddingVertical: 10, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: c.destaque, minHeight: 46 },
      botaoSecundarioTexto: { color: c.destaque, fontSize: 16, fontWeight: "600" },
      chip: { borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: c.borda, backgroundColor: c.superficie, minHeight: 40, justifyContent: "center" },
      chipAtivo: { backgroundColor: c.destaque, borderColor: c.destaque },
      chipTexto: { color: c.texto, fontSize: 15 },
      chipTextoAtivo: { color: c.sobreDestaque, fontWeight: "700" },
      aviso: { backgroundColor: c.avisoFundo, borderRadius: 10, padding: 12, marginTop: 10 },
      avisoTexto: { color: c.aviso, fontSize: 15, lineHeight: 22 },
      erro: { backgroundColor: c.erroFundo, borderRadius: 10, padding: 12, marginTop: 10 },
      erroTexto: { color: c.erro, fontSize: 15, lineHeight: 22 },
      ok: { backgroundColor: c.superficie, borderWidth: 1, borderColor: c.borda, borderRadius: 10, padding: 12, marginTop: 10 },
      okTexto: { color: c.certo, fontSize: 15, lineHeight: 22 },
      // Leitura: o tamanho acompanha o A−/A+.
      leituraTitulo: { color: c.texto, fontSize: Math.round(tamanho * 1.45), lineHeight: Math.round(tamanho * 1.8), fontWeight: "700", marginTop: 16 },
      leituraMeta: { color: c.textoSuave, fontSize: Math.max(14, Math.round(tamanho * 0.75)), lineHeight: Math.round(Math.max(14, tamanho * 0.75) * 1.5), marginTop: 6, marginBottom: 10 },
      paragrafo: { color: c.texto, fontSize: tamanho, lineHeight: Math.round(tamanho * 1.6), marginTop: Math.round(tamanho * 0.8) },
      subtitulo: { color: c.texto, fontSize: Math.round(tamanho * 1.15), lineHeight: Math.round(tamanho * 1.5), fontWeight: "700", marginTop: tamanho * 1.4 },
      separador: { color: c.textoSuave, fontSize: tamanho, textAlign: "center", marginTop: tamanho * 1.2, letterSpacing: 8 },
      fim: { color: c.textoSuave, fontSize: Math.round(tamanho * 1.1), textAlign: "center", marginTop: tamanho * 2, fontWeight: "700", letterSpacing: 2 },
    }),
  );
}
