import assert from "node:assert/strict";
import { test } from "node:test";
import {
  agruparPorCategoria,
  bibliotecaValida,
  descreverConto,
  exibir,
  fracaoRolagem,
  limitarTamanho,
  proporcaoSvg,
  proximoDaCategoria,
  proximoTema,
  svgDoTema,
  TAMANHOS,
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
  assert.deepEqual(agruparPorCategoria(BIB, "b").map((x) => x.categoria.id), ["b"]);
});

test("proximoDaCategoria", () => {
  assert.equal(proximoDaCategoria(BIB, BIB.contos[0]).id, "a2");
  assert.equal(proximoDaCategoria(BIB, BIB.contos[2]), null);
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
