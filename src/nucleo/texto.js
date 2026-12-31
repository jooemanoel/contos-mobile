// Funções puras (sem React Native), testadas em test/texto.test.js.

/** Tamanhos de letra da leitura, do A− ao A+ (o índice fica nas preferências). */
export const TAMANHOS = [16, 18, 20, 23, 26, 30, 34];
export const TAMANHO_PADRAO = 2;

/** Ordem do botão de tema na tela de leitura. */
export const TEMAS = ["sistema", "claro", "sepia", "escuro"];
export const NOMES_TEMAS = { sistema: "Tema do aparelho", claro: "Claro", sepia: "Sépia", escuro: "Escuro" };

export function proximoTema(tema) {
  const i = TEMAS.indexOf(tema);
  return TEMAS[(i + 1) % TEMAS.length];
}

export function limitarTamanho(indice) {
  return Math.min(TAMANHOS.length - 1, Math.max(0, indice));
}

/** Texto como aparece na leitura: em maiúsculas (letra de forma) se a opção estiver ligada. */
export function exibir(texto, maiusculas) {
  return maiusculas ? String(texto).toLocaleUpperCase("pt-BR") : String(texto);
}

/**
 * Prepara o SVG de uma ilustração para o tema: o "#FFFFFF" (fundo das figuras da frente)
 * vira a cor de fundo do tema. O traço usa currentColor, que vem da prop color do SvgXml.
 */
export function svgDoTema(svg, fundo) {
  return String(svg).replace(/#FFFFFF/gi, fundo);
}

/** Proporção (largura / altura) a partir do viewBox, para reservar o espaço certo. */
export function proporcaoSvg(svg) {
  const m = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(String(svg));
  if (!m) return 400 / 260;
  const [l, a] = [Number(m[1]), Number(m[2])];
  return l > 0 && a > 0 ? l / a : 400 / 260;
}

/** Proporção de uma ilustração (SVG em texto ou pintura { arquivo, proporcao }). */
export function proporcaoIlustracao(ilustracao) {
  if (ilustracao && typeof ilustracao === "object") return ilustracao.proporcao > 0 ? ilustracao.proporcao : 400 / 260;
  return proporcaoSvg(ilustracao);
}

/** Monta a URL completa de uma pintura relativa (ex.: "img/davi/capa-abc.webp"). */
export function urlImagem(arquivo, base) {
  return `${String(base).replace(/\/+$/, "")}/${String(arquivo).replace(/^\/+/, "")}`;
}

/** Lista de caminhos únicos de pinturas WebP da biblioteca (capas + cenas). */
export function imagensDaBiblioteca(biblioteca, { incluirMiniaturas = false } = {}) {
  const set = new Set();
  for (const c of biblioteca?.contos ?? []) {
    if (c.capa && typeof c.capa === "object") {
      if (c.capa.arquivo) set.add(c.capa.arquivo);
      if (incluirMiniaturas && c.capa.miniatura) set.add(c.capa.miniatura);
    }
    for (const b of c.blocos ?? []) {
      if (b.tipo === "imagem" && b.imagem?.arquivo) set.add(b.imagem.arquivo);
    }
  }
  return [...set];
}

/** Lista com uma seção por categoria (na ordem da biblioteca), só as que têm contos. */
export function agruparPorCategoria(biblioteca) {
  return (biblioteca?.categorias ?? [])
    .map((c) => ({ categoria: c, contos: biblioteca.contos.filter((x) => x.categoria === c.id) }))
    .filter((s) => s.contos.length > 0);
}

/**
 * Junta as seções por grupo ("Ciência" → Corpo humano, Como funciona, Bichos de verdade), na
 * ordem em que aparecem. Sem o campo "grupo" (biblioteca antiga), o nome do grupo é null.
 */
export function agruparPorGrupo(secoes) {
  const grupos = [];
  for (const s of secoes) {
    const nome = s.categoria.grupo ?? null;
    const grupo = grupos.find((g) => g.nome === nome);
    if (grupo) grupo.secoes.push(s);
    else grupos.push({ nome, secoes: [s] });
  }
  return grupos;
}

/** "20 contos · 3 lidos" (sem a segunda parte se nenhum foi lido). */
export function descreverCategoria(contos, progresso) {
  const lidos = contos.filter((c) => progresso?.contos?.[c.id]?.lido).length;
  const total = `${contos.length} conto${contos.length === 1 ? "" : "s"}`;
  return lidos ? `${total} · ${lidos} lido${lidos === 1 ? "" : "s"}` : total;
}

/** Contos anterior e próximo da mesma categoria (null no começo e no fim). */
export function vizinhosDaCategoria(biblioteca, conto) {
  if (!conto) return { anterior: null, proximo: null };
  const mesma = (biblioteca?.contos ?? []).filter((c) => c.categoria === conto.categoria);
  const i = mesma.findIndex((c) => c.id === conto.id);
  return { anterior: mesma[i - 1] ?? null, proximo: i >= 0 ? (mesma[i + 1] ?? null) : null };
}

/** "5 min · 4+" e, se houver, "· parte 2". */
export function descreverConto(conto) {
  const partes = [`${conto.minutos} min`, conto.idade];
  if (conto.serie && conto.parte) partes.push(`${conto.serie}, parte ${conto.parte}`);
  return partes.join(" · ");
}

/** Fração lida (0 a 1) a partir da rolagem. Conteúdo menor que a tela conta como lido. */
export function fracaoRolagem(y, alturaConteudo, alturaTela) {
  const rolavel = alturaConteudo - alturaTela;
  if (!(rolavel > 0)) return 1;
  return Math.min(1, Math.max(0, y / rolavel));
}

/** Considera lido ao chegar perto do fim. */
export const FRACAO_LIDO = 0.96;

/** Confere se um objeto tem cara de biblioteca válida (antes de gravar uma baixada). */
export function bibliotecaValida(b) {
  return (
    !!b &&
    typeof b.versao === "string" &&
    Array.isArray(b.categorias) &&
    Array.isArray(b.contos) &&
    b.contos.every((c) => c && typeof c.id === "string" && typeof c.titulo === "string" && Array.isArray(c.blocos))
  );
}
