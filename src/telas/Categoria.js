// Contos de uma categoria, com a capa, o resumo e o que já foi lido.
import { useRef } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { Ilustracao, Progresso } from "../componentes/basicos";
import { usePreferencias } from "../estado/preferencias";
import { useEstilos } from "../estilos";
import { descreverConto } from "../nucleo/texto.js";

/** rolagemRef: ref do App com a posição da lista, para voltar ao mesmo ponto depois da leitura. */
export default function Categoria({ categoria, contos, rolagemRef, aoAbrir }) {
  const { e } = useEstilos();
  const { progresso } = usePreferencias();
  const lista = useRef(null);
  const restaurar = useRef(true);
  return (
    <FlatList
      ref={lista}
      data={contos}
      keyExtractor={(c) => c.id}
      contentContainerStyle={e.pagina}
      initialNumToRender={contos.length} // listas curtas; com tudo montado, dá para voltar à posição
      onContentSizeChange={() => {
        if (!restaurar.current) return;
        restaurar.current = false;
        if (rolagemRef.current > 0) lista.current?.scrollToOffset({ offset: rolagemRef.current, animated: false });
      }}
      onScroll={(ev) => {
        rolagemRef.current = ev.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={100}
      ListHeaderComponent={categoria.descricao ? <Text style={[e.textoSuave, { marginTop: 8, marginBottom: 14 }]}>{categoria.descricao}</Text> : null}
      renderItem={({ item }) => <CartaoConto conto={item} p={progresso.contos[item.id]} aoAbrir={() => aoAbrir(item)} />}
    />
  );
}

function CartaoConto({ conto, p, aoAbrir }) {
  const { e, cores } = useEstilos();
  const lendo = p && !p.lido && p.fracao > 0.02;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${conto.titulo}. ${conto.resumo}${p?.lido ? " Já lido." : ""}`}
      onPress={aoAbrir}
      style={({ pressed }) => [e.cartaoConto, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={{ borderRadius: 10, overflow: "hidden", borderWidth: 1, borderColor: cores.borda }}>
        <Ilustracao svg={conto.capa} largura={104} fundo={cores.superficie} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[e.texto, { fontFamily: "AtkinsonNegrito", fontSize: 17 }]}>{conto.titulo}</Text>
        <Text style={[e.textoSuave, { fontSize: 14 }]} numberOfLines={3}>
          {conto.resumo}
        </Text>
        <Text style={[e.textoSuave, { fontSize: 13, color: p?.lido ? cores.certo : cores.textoSuave }]}>
          {p?.lido ? "✓ Lido · " : ""}
          {descreverConto(conto)}
        </Text>
        {lendo ? (
          <View style={{ marginTop: 4 }}>
            <Progresso fracao={p.fracao} altura={3} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
