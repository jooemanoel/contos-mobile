import assert from "node:assert/strict";
import { test } from "node:test";
import {
  agruparPorCategoria,
  agruparPorGrupo,
  bibliotecaValida,
  descreverCategoria,
  descreverConto,
  exibir,
  fracaoRolagem,
  imagensDaBiblioteca,
  limitarTamanho,
  proporcaoIlustracao,
  proporcaoSvg,
  proximoTema,
  svgDoTema,
  TAMANHOS,
  urlImagem,
  vizinhosDaCategoria,
} from "../src/nucleo/texto.js";

const conto = (id, categoria, extra = {}) => ({ id, categoria, titulo: id, minutos: 5, idade: "4+", blocos: [], ...extra });
const BIB = {
  versao: "abc",
  categorias: [{ id: "a", nome: "A" }, { id: "b", nome: "B" }, { id: "c", nome: "C" }],
  contos: [conto("a1", "a"), conto("b1", "b"), conto("a2", "a")],
};

test("exibir em maiúsculas respeita os acentos", () => {
  assert.equal(exibir("João e a coração", true), "JOÃO E A CORAÇÃO");
  assert.equal(exibir("João", false), "João");
});

test("svgDoTema troca só o fundo das figuras", () => {
  const svg = '<svg viewBox="0 0 400 260"><path fill="#FFFFFF" stroke="currentColor"/><circle fill="#ffffff"/></svg>';
  assert.equal(svgDoTema(svg, "#1b1a18"), '<svg viewBox="0 0 400 260"><path fill="#1b1a18" stroke="currentColor"/><circle fill="#1b1a18"/></svg>');
});

test("proporcaoSvg lê o viewBox", () => {
  assert.equal(proporcaoSvg('<svg viewBox="0 0 400 300">'), 400 / 300);
  assert.equal(proporcaoSvg("<svg>"), 400 / 260);
});

test("tamanho e tema", () => {
  assert.equal(limitarTamanho(-1), 0);
  assert.equal(limitarTamanho(99), TAMANHOS.length - 1);
  assert.equal(proximoTema("sistema"), "claro");
  assert.equal(proximoTema("escuro"), "sistema");
  assert.equal(proximoTema("???"), "sistema");
});

test("agruparPorCategoria mantém a ordem e omite categorias vazias", () => {
  const s = agruparPorCategoria(BIB);
  assert.deepEqual(s.map((x) => [x.categoria.id, x.contos.map((c) => c.id)]), [["a", ["a1", "a2"]], ["b", ["b1"]]]);
});

test("agruparPorGrupo junta as categorias do mesmo grupo e aceita biblioteca sem grupos", () => {
  const secao = (id, grupo) => ({ categoria: { id, nome: id, grupo }, contos: [] });
  const resumo = (secoes) => agruparPorGrupo(secoes).map((g) => [g.nome, g.secoes.map((s) => s.categoria.id)]);
  assert.deepEqual(resumo([secao("corpo", "Ciência"), secao("fadas", "Contos"), secao("bichos", "Ciência")]), [["Ciência", ["corpo", "bichos"]], ["Contos", ["fadas"]]]);
  assert.deepEqual(resumo([secao("a"), secao("b")]), [[null, ["a", "b"]]]);
  assert.deepEqual(resumo([]), []);
});

test("descreverCategoria conta os contos e os lidos", () => {
  const contos = agruparPorCategoria(BIB)[0].contos;
  assert.equal(descreverCategoria(contos, { contos: {} }), "2 contos");
  assert.equal(descreverCategoria(contos, { contos: { a1: { lido: true }, a2: { lido: false } } }), "2 contos · 1 lido");
  assert.equal(descreverCategoria(contos.slice(0, 1), { contos: {} }), "1 conto");
});

test("vizinhosDaCategoria", () => {
  const ids = (c) => Object.values(vizinhosDaCategoria(BIB, c)).map((x) => x?.id ?? null);
  assert.deepEqual(ids(BIB.contos[0]), [null, "a2"]);
  assert.deepEqual(ids(BIB.contos[2]), ["a1", null]);
  assert.deepEqual(ids(null), [null, null]);
});

test("descreverConto e fracaoRolagem", () => {
  assert.equal(descreverConto(conto("x", "a")), "5 min · 4+");
  assert.equal(descreverConto(conto("x", "a", { serie: "Vida de José", parte: 2 })), "5 min · 4+ · Vida de José, parte 2");
  assert.equal(fracaoRolagem(50, 300, 200), 0.5);
  assert.equal(fracaoRolagem(500, 300, 200), 1);
  assert.equal(fracaoRolagem(0, 100, 200), 1);
});

test("bibliotecaValida", () => {
  assert.equal(bibliotecaValida(BIB), true);
  assert.equal(bibliotecaValida({ versao: "x", categorias: [], contos: [{ id: 1 }] }), false);
  assert.equal(bibliotecaValida(null), false);
});

test("proporcaoIlustracao, urlImagem e imagensDaBiblioteca", () => {
  assert.equal(proporcaoIlustracao('<svg viewBox="0 0 400 300"/>'), 400 / 300);
  assert.equal(proporcaoIlustracao({ arquivo: "img/x/capa.webp", proporcao: 1.333 }), 1.333);
  assert.equal(urlImagem("img/x/capa.webp", "https://exemplo.com/v2/"), "https://exemplo.com/v2/img/x/capa.webp");
  assert.equal(urlImagem("/img/x/1.webp", "https://exemplo.com/v2"), "https://exemplo.com/v2/img/x/1.webp");

  const bib = {
    contos: [
      conto("a", "cat", {
        capa: { arquivo: "img/a/capa-1.webp", miniatura: "img/a/capa-mini-1.webp", proporcao: 1.333 },
        blocos: [{ tipo: "paragrafo", texto: "Oi" }, { tipo: "imagem", imagem: { arquivo: "img/a/1-1.webp", proporcao: 1.5 } }],
      }),
      conto("b", "cat", {
        capa: "<svg/>",
        blocos: [{ tipo: "imagem", svg: "<svg/>" }],
      }),
    ],
  };
  assert.deepEqual(imagensDaBiblioteca(bib), ["img/a/capa-1.webp", "img/a/1-1.webp"]);
  assert.deepEqual(imagensDaBiblioteca(bib, { incluirMiniaturas: true }), ["img/a/capa-1.webp", "img/a/capa-mini-1.webp", "img/a/1-1.webp"]);
});
