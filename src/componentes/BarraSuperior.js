// Barra superior, no modelo da Bíblia e do Aulas: início, categoria e conto. Os dois últimos
// abrem uma janela de escolha, então dá para trocar de conto sem voltar às listas.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ALTURA_BARRA, FONTE_NEGRITO, LARGURA, useEstilos } from "../estilos";
import BotaoIcone from "./BotaoIcone";
import Icone from "./Icone";

function Seletor({ texto, rotulo, aoTocar, estilo }) {
  const { cores } = useEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={aoTocar}
      style={({ pressed }) => [estilos.seletor, estilo, pressed && { backgroundColor: cores.botaoBarraAtivo }]}
    >
      <Text numberOfLines={1} style={[estilos.texto, { color: cores.sobreBarra }]}>
        {texto}
      </Text>
      <View style={{ flexShrink: 0 }}>
        <Icone nome="expandir" cor={cores.sobreBarra} tamanho={20} opacidade={0.8} />
      </View>
    </Pressable>
  );
}

/** categoria e conto: os nomes atuais, ou null se nada foi escolhido. */
export default function BarraSuperior({ categoria, conto, aoIrInicio, aoAbrir }) {
  const { cores } = useEstilos();
  const margens = useSafeAreaInsets();
  return (
    <View
      style={[
        estilos.barra,
        { backgroundColor: cores.barra, height: ALTURA_BARRA + margens.top, paddingTop: margens.top, paddingLeft: Math.max(6, margens.left), paddingRight: Math.max(6, margens.right) },
      ]}
    >
      <View style={estilos.conteudo}>
        <BotaoIcone icone="inicio" rotulo="Início" aoTocar={aoIrInicio} cor={cores.sobreBarra} fundo="transparent" fundoAtivo={cores.botaoBarraAtivo} />
        <Seletor
          texto={categoria ?? "Categoria"}
          rotulo={categoria ? `Escolher categoria. Atual: ${categoria}` : "Escolher categoria"}
          aoTocar={() => aoAbrir("categoria")}
          estilo={[estilos.categoria, conto && { maxWidth: "46%" }]}
        />
        <Seletor texto={conto ?? "Conto"} rotulo={conto ? `Escolher conto. Atual: ${conto}` : "Escolher conto"} aoTocar={() => aoAbrir("conto")} estilo={estilos.conto} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { elevation: 4, zIndex: 10 },
  conteudo: { flex: 1, flexDirection: "row", alignItems: "center", gap: 2, width: "100%", maxWidth: LARGURA, alignSelf: "center" },
  seletor: { flexDirection: "row", alignItems: "center", gap: 2, minWidth: 0, height: 40, paddingLeft: 10, paddingRight: 6, borderRadius: 20, overflow: "hidden" },
  categoria: { flexShrink: 1, maxWidth: "62%" },
  conto: { flex: 1, justifyContent: "center" },
  texto: { fontFamily: FONTE_NEGRITO, fontSize: 15, flexShrink: 1 },
});
