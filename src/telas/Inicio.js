// Tela inicial: "continuar lendo", filtro por categoria e a lista de contos com a capa.
import { useMemo, useState } from "react";
import { Pressable, SectionList, Text, View } from "react-native";
import AvisoAtualizacao from "../componentes/AvisoAtualizacao";
import { Botao, Chips, Ilustracao, Mensagem, Progresso } from "../componentes/basicos";
import { usePreferencias } from "../estado/preferencias";
import { useEstilos } from "../estilos";
import { agruparPorCategoria, descreverConto } from "../nucleo/texto.js";

export default function Inicio({ biblioteca, mensagem, atualizando, aoAtualizar, aoAbrir }) {
  const { e, cores } = useEstilos();
  const { progresso } = usePreferencias();
  const [filtro, setFiltro] = useState(null);
  const secoes = useMemo(() => agruparPorCategoria(biblioteca, filtro).map((s) => ({ ...s, data: s.contos })), [biblioteca, filtro]);

  const ultimo = biblioteca.contos.find((c) => c.id === progresso.ultimo);
  const pUltimo = ultimo ? progresso.contos[ultimo.id] : null;
  const mostrarContinuar = ultimo && pUltimo && !pUltimo.lido && pUltimo.fracao > 0.02;
  const lidos = biblioteca.contos.filter((c) => progresso.contos[c.id]?.lido).length;

  const opcoes = [{ valor: null, rotulo: "Todos" }, ...biblioteca.categorias.map((c) => ({ valor: c.id, rotulo: c.nome }))];

  const cabecalho = (
    <View style={{ paddingTop: 4 }}>
      <AvisoAtualizacao />
      {mensagem ? <Mensagem tipo={mensagem.tipo}>{mensagem.texto}</Mensagem> : null}
      {mostrarContinuar ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Continuar lendo ${ultimo.titulo}`}
          onPress={() => aoAbrir(ultimo)}
          style={({ pressed }) => [e.cartao, { marginTop: 12, borderColor: cores.destaque, gap: 8, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[e.textoSuave, { color: cores.destaque, fontFamily: "AtkinsonNegrito", letterSpacing: 1 }]}>CONTINUAR LENDO</Text>
          <Text style={[e.texto, { fontFamily: "AtkinsonNegrito", fontSize: 18 }]}>{ultimo.titulo}</Text>
          <Progresso fracao={pUltimo.fracao} />
        </Pressable>
      ) : null}
      {biblioteca.categorias.length > 1 ? (
        <View style={{ marginTop: 14 }}>
          <Chips opcoes={opcoes} valor={filtro} aoMudar={setFiltro} />
        </View>
      ) : null}
    </View>
  );

  const vazio = (
    <View style={[e.cartao, { marginTop: 16, gap: 12 }]}>
      <Text style={e.texto}>Ainda não há contos por aqui. Com internet, toque em atualizar para buscar os contos publicados.</Text>
      <Botao titulo={atualizando ? "Buscando..." : "Buscar contos"} desativado={atualizando} onPress={aoAtualizar} />
    </View>
  );

  const rodape = biblioteca.contos.length ? (
    <View style={{ marginTop: 24, gap: 12, alignItems: "flex-start" }}>
      <Text style={e.textoSuave}>
        {biblioteca.contos.length} contos · {lidos} lido{lidos === 1 ? "" : "s"}
      </Text>
      <Botao secundario titulo={atualizando ? "Buscando..." : "Buscar contos novos"} desativado={atualizando} onPress={aoAtualizar} />
    </View>
  ) : null;

  return (
    <SectionList
      sections={secoes}
      keyExtractor={(c) => c.id}
      contentContainerStyle={e.pagina}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={vazio}
      ListFooterComponent={rodape}
      renderSectionHeader={({ section }) => <Text style={e.secao}>{section.categoria.nome}</Text>}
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
