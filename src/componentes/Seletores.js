// Conteúdo das janelas da barra superior: grade de categorias, separada por grupo (como os
// livros da Bíblia por testamento), e lista de contos.
import { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useEstilos } from "../estilos";
import { agruparPorGrupo, descreverCategoria, descreverConto } from "../nucleo/texto.js";
import { LARGURA_JANELA } from "./Janela";

const ESPACO = 6;
const PADDING = 12;

/** Rolagem que abre com o item atual centralizado. centralizar(y, altura do item). */
function useCentralizar() {
  const rolagem = useRef(null);
  const altura = useRef(0);
  const posicionado = useRef(false);
  const aoMedirJanela = (ev) => {
    altura.current = ev.nativeEvent.layout.height;
  };
  // A posição é calculada no quadro seguinte, quando tudo já foi medido.
  const centralizar = (calcularY, h) => {
    if (posicionado.current) return;
    posicionado.current = true;
    requestAnimationFrame(() => rolagem.current?.scrollTo({ y: Math.max(0, calcularY() + h / 2 - altura.current / 2), animated: false }));
  };
  return { rolagem, aoMedirJanela, centralizar };
}

/** itens = [{ id, titulo, detalhe, lido }]. O item atual abre já visível e realçado. */
function Lista({ itens, atual, aoEscolher }) {
  const { e, cores, t } = useEstilos();
  const { rolagem, aoMedirJanela, centralizar } = useCentralizar();
  const aoMedirAtual = (ev) => {
    const { y, height } = ev.nativeEvent.layout;
    centralizar(() => y, height);
  };
  return (
    <ScrollView ref={rolagem} contentContainerStyle={estilos.corpo} onLayout={aoMedirJanela}>
      {itens.map((item) => {
        const eAtual = item.id === atual;
        const suave = eAtual ? cores.sobreRealce : cores.textoSuave;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: eAtual }}
            accessibilityLabel={`${item.titulo}. ${item.detalhe}${item.lido ? ", lido" : ""}`}
            onPress={() => aoEscolher(item.id)}
            onLayout={eAtual ? aoMedirAtual : undefined}
            style={({ pressed }) => [estilos.item, { backgroundColor: eAtual ? cores.realce : pressed ? cores.borda : cores.superficie2 }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[e.itemTitulo, eAtual && { color: cores.sobreRealce }]}>{t(item.titulo)}</Text>
              <Text style={[e.itemMeta, { color: suave }]}>{item.detalhe}</Text>
            </View>
            {item.lido ? <Text style={[e.itemTitulo, { color: eAtual ? cores.sobreRealce : cores.certo }]}>✓</Text> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function GradeCategorias({ secoes, progresso, atual, aoEscolher }) {
  const { e, cores, t, tamanho } = useEstilos();
  const { width } = useWindowDimensions();
  // Com a letra grande, células mais largas, para não quebrar as palavras.
  const minimo = tamanho > 23 ? 200 : 140;
  const util = Math.min(width, LARGURA_JANELA) - PADDING * 2;
  const colunas = Math.max(1, Math.floor((util + ESPACO) / (minimo + ESPACO)));
  const largura = Math.floor((util - ESPACO * (colunas - 1)) / colunas);
  const { rolagem, aoMedirJanela, centralizar } = useCentralizar();
  const topos = useRef({}); // topo de cada grupo na rolagem e da grade dentro do grupo
  return (
    <ScrollView ref={rolagem} contentContainerStyle={estilos.corpoGrade} onLayout={aoMedirJanela}>
      {agruparPorGrupo(secoes).map((g, i) => (
        <View key={g.nome ?? "sem-grupo"} onLayout={(ev) => (topos.current[`grupo${i}`] = ev.nativeEvent.layout.y)}>
          {g.nome ? (
            <Text accessibilityRole="header" style={[e.grupo, estilos.grupo]}>
              {g.nome.toLocaleUpperCase("pt-BR")}
            </Text>
          ) : null}
          <View style={estilos.grade} onLayout={(ev) => (topos.current[`grade${i}`] = ev.nativeEvent.layout.y)}>
            {g.secoes.map(({ categoria, contos }) => {
              const eAtual = categoria.id === atual;
              const detalhe = descreverCategoria(contos, progresso);
              return (
                <Pressable
                  key={categoria.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: eAtual }}
                  accessibilityLabel={`${categoria.nome}. ${detalhe}`}
                  onPress={() => aoEscolher(categoria.id)}
                  onLayout={
                    eAtual
                      ? (ev) => {
                          const { y, height } = ev.nativeEvent.layout;
                          centralizar(() => (topos.current[`grupo${i}`] ?? 0) + (topos.current[`grade${i}`] ?? 0) + y, height);
                        }
                      : undefined
                  }
                  style={({ pressed }) => [estilos.celula, { width: largura, backgroundColor: eAtual ? cores.realce : pressed ? cores.borda : cores.superficie2 }]}
                >
                  <Text style={[e.itemTitulo, eAtual && { color: cores.sobreRealce }]}>{t(categoria.nome)}</Text>
                  <Text style={[e.itemMeta, eAtual && { color: cores.sobreRealce }]}>{detalhe}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export function ListaContos({ contos, progresso, atual, aoEscolher }) {
  const itens = contos.map((c) => ({ id: c.id, titulo: c.titulo, detalhe: descreverConto(c), lido: progresso.contos[c.id]?.lido }));
  return <Lista itens={itens} atual={atual} aoEscolher={(id) => aoEscolher(contos.find((c) => c.id === id))} />;
}

const estilos = StyleSheet.create({
  corpo: { paddingHorizontal: PADDING, paddingVertical: 12, gap: ESPACO },
  corpoGrade: { paddingHorizontal: PADDING, paddingTop: 4, paddingBottom: 16 },
  grupo: { marginTop: 14, marginBottom: 8, marginHorizontal: 8 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: ESPACO },
  celula: { minHeight: 52, borderRadius: 12, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8 },
  item: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
});
