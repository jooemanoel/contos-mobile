// Componentes simples reutilizados nas telas.
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { useEstilos } from "../estilos";
import miniaturasEmbutidas from "../miniaturas";
import { proporcaoIlustracao, svgDoTema } from "../nucleo/texto.js";
import { urlDaImagem } from "../servicos/armazenamento";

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

/**
 * Ilustração híbrida: aceita tanto pintura WebP ({ arquivo, proporcao, miniatura }) quanto
 * SVG em texto (usado durante a migração). No tema escuro, pinturas recebem um leve véu
 * escuro para não ofuscar a leitura.
 */
export function Ilustracao({ conteudo, svg, imagem, descricao, largura, fundo, miniatura = false }) {
  const { cores, e } = useEstilos();
  const [erro, setErro] = useState(false);
  const img = imagem ?? (conteudo && typeof conteudo === "object" ? conteudo : null);
  const xml = svg ?? (typeof conteudo === "string" ? conteudo : null);
  const proporcao = proporcaoIlustracao(img ?? xml);
  const corFundo = fundo ?? cores.fundo;
  const tamanho = largura ? { width: largura, height: largura / proporcao } : { width: "100%", aspectRatio: proporcao };

  if (img) {
    const caminho = miniatura && img.miniatura ? img.miniatura : img.arquivo;
    const fonte = miniaturasEmbutidas[caminho] ?? { uri: urlDaImagem(caminho) };
    const raio = largura ? 0 : 12;
    return (
      <View
        accessible={!!descricao}
        accessibilityRole={descricao ? "image" : undefined}
        accessibilityLabel={descricao}
        style={[tamanho, { borderRadius: raio, overflow: "hidden", backgroundColor: cores.superficie2 }]}
      >
        {erro ? (
          <View style={{ flex: 1, padding: 12, alignItems: "center", justifyContent: "center" }}>
            <Text style={[e.textoSuave, { textAlign: "center" }]} numberOfLines={largura ? 2 : 4}>
              {descricao || "Ilustração disponível com internet"}
            </Text>
          </View>
        ) : (
          <>
            <Image source={fonte} contentFit="cover" cachePolicy="disk" transition={200} onError={() => setErro(true)} style={{ width: "100%", height: "100%" }} />
            {cores.escuro ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.14)" }]} /> : null}
          </>
        )}
      </View>
    );
  }

  return (
    <View
      accessible={!!descricao}
      accessibilityRole={descricao ? "image" : undefined}
      accessibilityLabel={descricao}
      style={tamanho}
    >
      <SvgXml xml={svgDoTema(xml, corFundo)} color={cores.texto} width="100%" height="100%" />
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
