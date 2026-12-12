// Janela de escolha (categoria ou conto), no modelo da Bíblia: sobe de baixo no celular e fica
// centralizada em telas largas. Fecha no X, tocando fora ou com o voltar do Android.
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTE_NEGRITO, useEstilos } from "../estilos";
import BotaoIcone from "./BotaoIcone";

export const LARGURA_JANELA = 640;
const LARGURA_CENTRALIZADA = 700;

export default function Janela({ titulo, aberta, aoFechar, children }) {
  const { cores } = useEstilos();
  const margens = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const centralizada = width >= LARGURA_CENTRALIZADA;
  return (
    <Modal visible={aberta} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={aoFechar}>
      <View style={[estilos.fundo, centralizada && { justifyContent: "center" }]}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.45)" }]} onPress={aoFechar} accessibilityLabel="Fechar a janela" />
        <View
          accessibilityViewIsModal
          style={[estilos.janela, centralizada && { borderRadius: 24 }, { backgroundColor: cores.superficie, maxHeight: Math.min(height * 0.85, 760), paddingBottom: centralizada ? 0 : margens.bottom }]}
        >
          <View style={[estilos.cabecalho, { borderBottomColor: cores.borda }]}>
            <Text accessibilityRole="header" numberOfLines={1} style={[estilos.titulo, { color: cores.texto }]}>
              {titulo}
            </Text>
            <BotaoIcone icone="fechar" rotulo="Fechar" aoTocar={aoFechar} cor={cores.texto} fundo="transparent" fundoAtivo={cores.superficie2} />
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  janela: { width: "100%", maxWidth: LARGURA_JANELA, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden", elevation: 24 },
  cabecalho: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 10, paddingBottom: 6, paddingLeft: 20, paddingRight: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  titulo: { flex: 1, fontFamily: FONTE_NEGRITO, fontSize: 18 },
});
