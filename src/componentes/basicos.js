// Componentes simples reutilizados nas telas.
import { Pressable, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { useEstilos } from "../estilos";
import { proporcaoSvg, svgDoTema } from "../nucleo/texto.js";

export function Botao({ titulo, onPress, secundario, desativado, estilo, rotuloAcessivel }) {
  const { e } = useEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel || titulo}
      accessibilityState={{ disabled: !!desativado }}
      disabled={desativado}
      onPress={onPress}
      style={({ pressed }) => [secundario ? e.botaoSecundario : e.botao, { opacity: desativado ? 0.45 : pressed ? 0.75 : 1 }, estilo]}
    >
      <Text style={secundario ? e.botaoSecundarioTexto : e.botaoTexto}>{titulo}</Text>
    </Pressable>
  );
}

export function Mensagem({ tipo = "erro", children }) {
  const { e } = useEstilos();
  const caixa = { erro: e.erro, aviso: e.aviso, ok: e.ok }[tipo];
  const texto = { erro: e.erroTexto, aviso: e.avisoTexto, ok: e.okTexto }[tipo];
  return (
    <View style={caixa} accessibilityLiveRegion="polite">
      <Text style={texto}>{children}</Text>
    </View>
  );
}

/** Barra superior com "voltar", título e botões à direita. */
export function Barra({ titulo, aoVoltar, children }) {
  const { e } = useEstilos();
  return (
    <View style={e.barra}>
      {aoVoltar ? <BotaoBarra texto="‹" rotulo="Voltar" onPress={aoVoltar} estiloTexto={{ fontSize: 30, lineHeight: 34 }} /> : null}
      <Text style={e.barraTitulo} numberOfLines={1}>
        {titulo}
      </Text>
      {children}
    </View>
  );
}

export function BotaoBarra({ texto, rotulo, onPress, ativo, estiloTexto }) {
  const { e, cores } = useEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={ativo != null ? { selected: !!ativo } : undefined}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [e.botaoBarra, ativo && { backgroundColor: cores.destaque }, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={[e.botaoBarraTexto, ativo && { color: cores.sobreDestaque }, estiloTexto]}>{texto}</Text>
    </Pressable>
  );
}

/** Chips de escolha única: opcoes = [{ valor, rotulo }]. */
export function Chips({ opcoes, valor, aoMudar }) {
  const { e } = useEstilos();
  return (
    <View style={e.linha} accessibilityRole="radiogroup">
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={String(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativo }}
            onPress={() => aoMudar(o.valor)}
            style={({ pressed }) => [e.chip, ativo && e.chipAtivo, { opacity: pressed ? 0.75 : 1 }]}
          >
            <Text style={[e.chipTexto, ativo && e.chipTextoAtivo]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Ilustração em SVG: o traço sai na cor do texto e o fundo das figuras na cor de fundo,
 * então o mesmo desenho funciona nos temas claro, sépia e escuro.
 */
export function Ilustracao({ svg, descricao, largura, fundo }) {
  const { cores } = useEstilos();
  const proporcao = proporcaoSvg(svg);
  const corFundo = fundo ?? cores.fundo;
  return (
    <View
      accessible={!!descricao}
      accessibilityRole={descricao ? "image" : undefined}
      accessibilityLabel={descricao}
      style={largura ? { width: largura, height: largura / proporcao } : { width: "100%", aspectRatio: proporcao }}
    >
      <SvgXml xml={svgDoTema(svg, corFundo)} color={cores.texto} width="100%" height="100%" />
    </View>
  );
}

/** Barra fina de progresso (0 a 1). */
export function Progresso({ fracao, altura = 4 }) {
  const { cores } = useEstilos();
  const f = Math.min(1, Math.max(0, fracao));
  return (
    <View style={{ height: altura, borderRadius: altura / 2, backgroundColor: cores.borda, overflow: "hidden" }}>
      <View style={{ width: `${Math.round(f * 1000) / 10}%`, height: "100%", backgroundColor: cores.destaque }} />
    </View>
  );
}
