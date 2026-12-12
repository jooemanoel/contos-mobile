// Tela inicial: "continuar lendo" e as categorias. Os contos só aparecem depois de escolher
// uma categoria (telas/Categoria.js), para cada família ir direto ao que quer ler.
import { useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import AvisoAtualizacao from "../componentes/AvisoAtualizacao";
import { Botao, Ilustracao, Mensagem, Progresso } from "../componentes/basicos";
import { usePreferencias } from "../estado/preferencias";
import { useEstilos } from "../estilos";
import { agruparPorCategoria, descreverCategoria } from "../nucleo/texto.js";

export default function Inicio({ biblioteca, mensagem, atualizando, aoAtualizar, aoAbrir, aoAbrirCategoria }) {
  const { e, cores } = useEstilos();
  const { progresso } = usePreferencias();
  const secoes = useMemo(() => agruparPorCategoria(biblioteca), [biblioteca]);

  const ultimo = biblioteca.contos.find((c) => c.id === progresso.ultimo);
  const pUltimo = ultimo ? progresso.contos[ultimo.id] : null;
  const mostrarContinuar = ultimo && pUltimo && !pUltimo.lido && pUltimo.fracao > 0.02;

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
      {secoes.length ? <Text style={e.secao}>O que vamos ler hoje?</Text> : null}
    </View>
  );

  const vazio = (
    <View style={[e.cartao, { marginTop: 16, gap: 12 }]}>
      <Text style={e.texto}>Ainda não há contos por aqui. Com internet, toque em atualizar para buscar os contos publicados.</Text>
      <Botao titulo={atualizando ? "Buscando..." : "Buscar contos"} desativado={atualizando} onPress={aoAtualizar} />
    </View>
  );

  const rodape = secoes.length ? (
    <View style={{ marginTop: 24, gap: 12, alignItems: "flex-start" }}>
      <Text style={e.textoSuave}>Ao todo, {descreverCategoria(biblioteca.contos, progresso)}</Text>
      <Botao secundario titulo={atualizando ? "Buscando..." : "Buscar contos novos"} desativado={atualizando} onPress={aoAtualizar} />
    </View>
  ) : null;

  return (
    <FlatList
      data={secoes}
      keyExtractor={(s) => s.categoria.id}
      contentContainerStyle={e.pagina}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={vazio}
      ListFooterComponent={rodape}
      renderItem={({ item }) => <CartaoCategoria secao={item} progresso={progresso} aoAbrir={() => aoAbrirCategoria(item.categoria.id)} />}
    />
  );
}

/** Cartão da categoria, com a capa do primeiro conto como desenho. */
function CartaoCategoria({ secao, progresso, aoAbrir }) {
  const { e, cores } = useEstilos();
  const { categoria, contos } = secao;
  const situacao = descreverCategoria(contos, progresso);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${categoria.nome}. ${categoria.descricao ?? ""}. ${situacao}`}
      onPress={aoAbrir}
      style={({ pressed }) => [e.cartaoConto, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={{ borderRadius: 10, overflow: "hidden", borderWidth: 1, borderColor: cores.borda }}>
        <Ilustracao svg={contos[0].capa} largura={104} fundo={cores.superficie} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[e.texto, { fontFamily: "AtkinsonNegrito", fontSize: 18 }]}>{categoria.nome}</Text>
        {categoria.descricao ? <Text style={[e.textoSuave, { fontSize: 14 }]}>{categoria.descricao}</Text> : null}
        <Text style={[e.textoSuave, { fontSize: 13 }]}>{situacao}</Text>
      </View>
    </Pressable>
  );
}
