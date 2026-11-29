// Tela de leitura: capa, título, texto e ilustrações. Na barra, A−/A+ (tamanho da letra),
// Aa (maiúsculas, a letra de forma da alfabetização) e o tema (aparelho, claro, sépia, escuro).
// Guarda onde a leitura parou (fração da rolagem) e volta para lá ao abrir de novo.
// Depois do "Fim", as perguntas do conto, com a resposta revelada por um toque.
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Barra, Botao, BotaoBarra, Ilustracao } from "../componentes/basicos";
import { usePreferencias } from "../estado/preferencias";
import { useEstilos } from "../estilos";
import { FRACAO_LIDO, NOMES_TEMAS, TAMANHOS, descreverConto, exibir, fracaoRolagem, limitarTamanho, proximoTema } from "../nucleo/texto.js";

const ICONE_TEMA = { sistema: "◐", claro: "☀", sepia: "☕", escuro: "☾" };

export default function Leitura({ conto, nomeCategoria, proximo, aoVoltar, aoAbrir }) {
  const { e } = useEstilos();
  const { preferencias, mudarPreferencias, progresso, atualizarConto } = usePreferencias();
  const { tamanho, maiusculas, tema } = preferencias;

  const rolagem = useRef(null);
  const medidas = useRef({ conteudo: 0, tela: 0 });
  const inicial = progresso.contos[conto.id]?.fracao ?? 0;
  const fracao = useRef(inicial);
  const restaurar = useRef(inicial > 0); // rola até onde parou quando o conteúdo tiver tamanho
  const temporizador = useRef(null);
  const fimY = useRef(0); // posição do "Fim" no conteúdo: chegar nele marca o conto como lido
  const chegouFim = useRef(false);

  const salvar = useCallback(() => {
    clearTimeout(temporizador.current);
    temporizador.current = null;
    atualizarConto(conto.id, { fracao: fracao.current, lido: chegouFim.current || fracao.current >= FRACAO_LIDO });
  }, [atualizarConto, conto.id]);

  // Marca como último aberto já na entrada e grava a posição ao sair.
  useEffect(() => {
    salvar();
    return salvar;
  }, [salvar]);

  // Mudou a letra: o texto muda de altura; volta para a mesma fração.
  useEffect(() => {
    restaurar.current = fracao.current > 0;
  }, [tamanho, maiusculas]);

  // Precisa das duas medidas (conteúdo e tela), que chegam em ordem diferente conforme a plataforma.
  function tentarRestaurar() {
    const { conteudo, tela } = medidas.current;
    if (!restaurar.current || !(conteudo > 0) || !(tela > 0)) return;
    restaurar.current = false;
    rolagem.current?.scrollTo({ y: fracao.current * Math.max(0, conteudo - tela), animated: false });
  }

  function aoRolar(ev) {
    const { contentOffset, contentSize, layoutMeasurement } = ev.nativeEvent;
    fracao.current = fracaoRolagem(contentOffset.y, contentSize.height, layoutMeasurement.height);
    if (fimY.current > 0 && contentOffset.y + layoutMeasurement.height >= fimY.current) chegouFim.current = true;
    if (!temporizador.current) temporizador.current = setTimeout(salvar, 800);
  }

  function lerDeNovo() {
    fracao.current = 0;
    chegouFim.current = false;
    rolagem.current?.scrollTo({ y: 0, animated: true });
    atualizarConto(conto.id, { fracao: 0 });
  }

  const t = (texto) => exibir(texto, maiusculas);

  return (
    <View style={{ flex: 1 }}>
      <Barra titulo="" aoVoltar={aoVoltar}>
        <BotaoBarra texto="A−" rotulo="Diminuir a letra" onPress={() => mudarPreferencias({ tamanho: limitarTamanho(tamanho - 1) })} />
        <BotaoBarra texto="A+" rotulo="Aumentar a letra" onPress={() => mudarPreferencias({ tamanho: limitarTamanho(tamanho + 1) })} estiloTexto={{ fontSize: 23 }} />
        <BotaoBarra texto={maiusculas ? "AA" : "Aa"} rotulo="Letra maiúscula" ativo={maiusculas} onPress={() => mudarPreferencias({ maiusculas: !maiusculas })} />
        <BotaoBarra
          texto={ICONE_TEMA[tema] ?? "◐"}
          rotulo={`Tema: ${NOMES_TEMAS[tema]}. Toque para trocar.`}
          onPress={() => mudarPreferencias({ tema: proximoTema(tema) })}
          estiloTexto={{ fontSize: 22 }}
        />
      </Barra>
      <ScrollView
        ref={rolagem}
        contentContainerStyle={e.pagina}
        onLayout={(ev) => {
          medidas.current.tela = ev.nativeEvent.layout.height;
          tentarRestaurar();
        }}
        onContentSizeChange={(_, altura) => {
          medidas.current.conteudo = altura;
          tentarRestaurar();
        }}
        onScroll={aoRolar}
        scrollEventThrottle={200}
      >
        <View style={{ marginTop: 8 }}>
          <Ilustracao svg={conto.capa} />
        </View>
        <Text style={e.leituraTitulo} accessibilityRole="header">
          {t(conto.titulo)}
        </Text>
        <Text style={e.leituraMeta}>
          {nomeCategoria} · {descreverConto(conto)}
        </Text>
        {conto.blocos.map((b, i) => (
          <Bloco key={i} bloco={b} t={t} />
        ))}
        <Text style={e.fim} onLayout={(ev) => (fimY.current = ev.nativeEvent.layout.y)}>
          {t("Fim")}
        </Text>
        {conto.perguntas?.length ? <Perguntas key={conto.id} perguntas={conto.perguntas} t={t} /> : null}
        <View style={{ marginTop: 28, gap: 12 }}>
          {proximo ? <Botao titulo={`Próximo: ${proximo.titulo}`} onPress={() => aoAbrir(proximo)} /> : null}
          <Botao secundario titulo="Voltar para a lista" onPress={aoVoltar} />
          <Botao secundario titulo="Ler de novo" onPress={lerDeNovo} />
        </View>
        <Text style={[e.textoSuave, { marginTop: 24, textAlign: "center" }]}>Letra: {TAMANHOS[tamanho]}</Text>
      </ScrollView>
    </View>
  );
}

/** "Vamos ver se você lembra?": perguntas com a resposta escondida até um toque. */
function Perguntas({ perguntas, t }) {
  const { e, cores, tamanho } = useEstilos();
  const [abertas, setAbertas] = useState(() => new Set());
  const alternar = (i) =>
    setAbertas((a) => {
      const n = new Set(a);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const todas = abertas.size === perguntas.length;
  return (
    <View style={{ marginTop: Math.round(tamanho * 1.6), gap: 12 }}>
      <Text style={e.subtitulo} accessibilityRole="header">
        {t("Vamos ver se você lembra?")}
      </Text>
      {perguntas.map((q, i) => {
        const aberta = abertas.has(i);
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`${q.pergunta} ${aberta ? `Resposta: ${q.resposta}` : "Toque para ver a resposta"}`}
            onPress={() => alternar(i)}
            style={({ pressed }) => [e.cartao, { gap: 8, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={[e.paragrafo, { marginTop: 0, fontFamily: "AtkinsonNegrito" }]}>
              {i + 1}. {t(q.pergunta)}
            </Text>
            {aberta ? (
              <Text style={[e.paragrafo, { marginTop: 0, color: cores.certo }]}>{t(q.resposta)}</Text>
            ) : (
              <Text style={[e.botaoSecundarioTexto, { fontSize: Math.max(15, Math.round(tamanho * 0.8)) }]}>{t("Toque para ver a resposta")}</Text>
            )}
          </Pressable>
        );
      })}
      <Botao
        secundario
        titulo={todas ? "Esconder as respostas" : "Mostrar todas as respostas"}
        onPress={() => setAbertas(todas ? new Set() : new Set(perguntas.map((_, i) => i)))}
      />
    </View>
  );
}

function Bloco({ bloco, t }) {
  const { e, tamanho } = useEstilos();
  if (bloco.tipo === "paragrafo") return <Text style={e.paragrafo}>{t(bloco.texto)}</Text>;
  if (bloco.tipo === "subtitulo") return <Text style={e.subtitulo}>{t(bloco.texto)}</Text>;
  if (bloco.tipo === "separador") return <Text style={e.separador}>* * *</Text>;
  if (bloco.tipo === "imagem")
    return (
      <View style={{ marginTop: Math.round(tamanho * 1.2), marginBottom: 4 }}>
        <Ilustracao svg={bloco.svg} descricao={bloco.descricao} />
      </View>
    );
  return null;
}
