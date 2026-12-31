// Tela inicial: "continuar lendo" e as categorias, separadas por grupo. Os contos só aparecem depois de escolher
// uma categoria (telas/Categoria.js), para cada família ir direto ao que quer ler.
import { useMemo, useState } from "react";
import { Pressable, SectionList, Text, View } from "react-native";
import AvisoAtualizacao from "../componentes/AvisoAtualizacao";
import { Botao, Ilustracao, Mensagem, Progresso } from "../componentes/basicos";
import { usePreferencias } from "../estado/preferencias";
import { useEstilos } from "../estilos";
import { agruparPorCategoria, agruparPorGrupo, descreverCategoria, imagensDaBiblioteca } from "../nucleo/texto.js";
import { baixarTodasImagens } from "../servicos/armazenamento";

export default function Inicio({ biblioteca, mensagem, atualizando, aoAtualizar, aoAbrir, aoAbrirCategoria }) {
  const { e, cores, t } = useEstilos();
  const { progresso } = usePreferencias();
  const [baixandoImagens, setBaixandoImagens] = useState(null); // { feitos, total } ou null
  const [avisoImagens, setAvisoImagens] = useState(null);
  const grupos = useMemo(() => agruparPorGrupo(agruparPorCategoria(biblioteca)).map((g) => ({ key: g.nome ?? "sem-grupo", nome: g.nome, data: g.secoes })), [biblioteca]);
  const totalImagens = useMemo(() => imagensDaBiblioteca(biblioteca, { incluirMiniaturas: true }).length, [biblioteca]);

  const baixarImagens = async () => {
    setAvisoImagens(null);
    setBaixandoImagens({ feitos: 0, total: totalImagens });
    try {
      const r = await baixarTodasImagens(biblioteca, (feitos, total) => setBaixandoImagens({ feitos, total }));
      if (r.falhas === 0) setAvisoImagens({ tipo: "ok", texto: `Todas as ${r.feitos} imagens foram guardadas para ler sem internet.` });
      else if (r.feitos > 0) setAvisoImagens({ tipo: "aviso", texto: `${r.feitos} de ${r.total} imagens guardadas. Tente novamente com internet para completar.` });
      else setAvisoImagens({ tipo: "aviso", texto: "Não deu para baixar as imagens agora. Está sem internet?" });
    } finally {
      setBaixandoImagens(null);
    }
  };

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
          <Text style={[e.texto, { fontFamily: "AtkinsonNegrito", fontSize: 18 }]}>{t(ultimo.titulo)}</Text>
          <Progresso fracao={pUltimo.fracao} />
        </Pressable>
      ) : null}
      {grupos.length ? <Text style={[e.titulo, { marginTop: 12, marginBottom: 6 }]}>{t("O que vamos ler hoje?")}</Text> : null}
    </View>
  );

  const vazio = (
    <View style={[e.cartao, { marginTop: 16, gap: 12 }]}>
      <Text style={e.texto}>Ainda não há contos por aqui. Com internet, toque em atualizar para buscar os contos publicados.</Text>
      <Botao titulo={atualizando ? "Buscando..." : "Buscar contos"} desativado={atualizando} onPress={aoAtualizar} />
    </View>
  );

  const rodape = grupos.length ? (
    <View style={{ marginTop: 24, gap: 12, alignItems: "flex-start" }}>
      <Text style={e.textoSuave}>Ao todo, {descreverCategoria(biblioteca.contos, progresso)}</Text>
      <View style={e.linha}>
        <Botao secundario titulo={atualizando ? "Buscando..." : "Buscar contos novos"} desativado={atualizando} onPress={aoAtualizar} />
        {totalImagens > 0 ? (
          <Botao
            secundario
            titulo={baixandoImagens ? `Baixando (${baixandoImagens.feitos}/${baixandoImagens.total})...` : "Baixar todas as imagens"}
            desativado={!!baixandoImagens}
            onPress={baixarImagens}
          />
        ) : null}
      </View>
      {avisoImagens ? <Mensagem tipo={avisoImagens.tipo}>{avisoImagens.texto}</Mensagem> : null}
    </View>
  ) : null;

  return (
    <SectionList
      sections={grupos}
      stickySectionHeadersEnabled={false}
      keyExtractor={(s) => s.categoria.id}
      contentContainerStyle={e.pagina}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={vazio}
      ListFooterComponent={rodape}
      renderSectionHeader={({ section }) =>
        section.nome ? (
          <Text accessibilityRole="header" style={[e.grupo, { marginTop: 14, marginBottom: 8, marginHorizontal: 4 }]}>
            {section.nome.toLocaleUpperCase("pt-BR")}
          </Text>
        ) : (
          <View style={{ height: 8 }} />
        )
      }
      renderItem={({ item }) => <CartaoCategoria secao={item} progresso={progresso} aoAbrir={() => aoAbrirCategoria(item.categoria.id)} />}
    />
  );
}

/** Cartão da categoria, com a capa do primeiro conto como desenho. */
function CartaoCategoria({ secao, progresso, aoAbrir }) {
  const { e, cores, t } = useEstilos();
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
        <Ilustracao conteudo={contos[0].capa} largura={104} fundo={cores.superficie} miniatura />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={e.itemTitulo}>{t(categoria.nome)}</Text>
        {categoria.descricao ? <Text style={e.itemTexto}>{t(categoria.descricao)}</Text> : null}
        <Text style={e.itemMeta}>{situacao}</Text>
      </View>
    </Pressable>
  );
}
