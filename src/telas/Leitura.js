// Tela de leitura: capa, título, texto e ilustrações. Na barra, A−/A+ (tamanho da letra),
// Aa (maiúsculas, a letra de forma da alfabetização) e o tema (aparelho, claro, sépia, escuro).
// Guarda onde a leitura parou (fração da rolagem) e volta para lá ao abrir de novo.
import { useCallback, useEffect, useRef } from "react";
import { ScrollView, Text, View } from "react-native";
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

  const salvar = useCallback(() => {
    clearTimeout(temporizador.current);
    temporizador.current = null;
    atualizarConto(conto.id, { fracao: fracao.current, lido: fracao.current >= FRACAO_LIDO });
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
    if (!temporizador.current) temporizador.current = setTimeout(salvar, 800);
  }

  function lerDeNovo() {
    fracao.current = 0;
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
        <Text style={e.fim}>{t("Fim")}</Text>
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
