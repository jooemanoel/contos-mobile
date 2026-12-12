import { Pressable, StyleSheet, Text } from "react-native";
import { FONTE_NEGRITO } from "../estilos";
import Icone from "./Icone";

/** Botão redondo das barras e janelas, com um ícone ou um texto curto ("Aa"). */
export default function BotaoIcone({ icone, texto, rotulo, aoTocar, desativado, ativo, cor, fundo, fundoAtivo }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !!desativado, selected: ativo }}
      disabled={desativado}
      onPress={aoTocar}
      hitSlop={4}
      style={({ pressed }) => [
        estilos.botao,
        { backgroundColor: ativo || (pressed && !desativado) ? fundoAtivo : fundo },
        desativado && estilos.desativado,
      ]}
    >
      {texto ? <Text style={[estilos.texto, { color: cor }]}>{texto}</Text> : <Icone nome={icone} cor={cor} />}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  texto: { fontFamily: FONTE_NEGRITO, fontSize: 19 },
  desativado: { opacity: 0.38 },
});
