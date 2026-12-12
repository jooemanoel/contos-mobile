// Conteúdo das janelas da barra superior: lista de categorias e lista de contos.
import { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useEstilos } from "../estilos";
import { descreverCategoria, descreverConto } from "../nucleo/texto.js";

/** itens = [{ id, titulo, detalhe, lido }]. O item atual abre já visível e realçado. */
function Lista({ itens, atual, aoEscolher }) {
  const { e, cores, t } = useEstilos();
  const rolagem = useRef(null);
  const altura = useRef(0);
  const posicionado = useRef(false);
  const centralizar = (ev) => {
    if (posicionado.current) return;
    posicionado.current = true;
    const { y, height } = ev.nativeEvent.layout;
    requestAnimationFrame(() => rolagem.current?.scrollTo({ y: Math.max(0, y + height / 2 - altura.current / 2), animated: false }));
  };
  return (
    <ScrollView ref={rolagem} contentContainerStyle={estilos.corpo} onLayout={(ev) => (altura.current = ev.nativeEvent.layout.height)}>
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
            onLayout={eAtual ? centralizar : undefined}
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

export function ListaCategorias({ secoes, progresso, atual, aoEscolher }) {
  const itens = secoes.map((s) => ({ id: s.categoria.id, titulo: s.categoria.nome, detalhe: descreverCategoria(s.contos, progresso) }));
  return <Lista itens={itens} atual={atual} aoEscolher={aoEscolher} />;
}

export function ListaContos({ contos, progresso, atual, aoEscolher }) {
  const itens = contos.map((c) => ({ id: c.id, titulo: c.titulo, detalhe: descreverConto(c), lido: progresso.contos[c.id]?.lido }));
  return <Lista itens={itens} atual={atual} aoEscolher={(id) => aoEscolher(contos.find((c) => c.id === id))} />;
}

const estilos = StyleSheet.create({
  corpo: { paddingHorizontal: 12, paddingVertical: 12, gap: 6 },
  item: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
});
