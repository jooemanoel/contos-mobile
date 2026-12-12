// Barra inferior, no modelo da Bíblia e do Aulas: tamanho da letra, maiúsculas, tema e
// conto anterior/próximo da categoria.
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePreferencias } from "../estado/preferencias";
import { ALTURA_RODAPE, LARGURA, useEstilos } from "../estilos";
import { NOMES_TEMAS, TAMANHOS, limitarTamanho, proximoTema } from "../nucleo/texto.js";
import BotaoIcone from "./BotaoIcone";

const ICONE_TEMA = { sistema: "temaSistema", claro: "temaClaro", sepia: "temaSepia", escuro: "temaEscuro" };

export default function BarraInferior({ anterior, proximo, aoAbrir }) {
  const { cores } = useEstilos();
  const { preferencias, mudarPreferencias } = usePreferencias();
  const { tamanho, maiusculas, tema } = preferencias;
  const margens = useSafeAreaInsets();
  const botao = { cor: cores.sobreBarra, fundo: cores.botaoBarra, fundoAtivo: cores.botaoBarraAtivo };
  return (
    <View
      style={[
        estilos.barra,
        { backgroundColor: cores.barra, height: ALTURA_RODAPE + margens.bottom, paddingBottom: margens.bottom, paddingLeft: Math.max(12, margens.left), paddingRight: Math.max(12, margens.right) },
      ]}
    >
      <View style={estilos.conteudo}>
        <View style={estilos.grupo}>
          <BotaoIcone {...botao} icone="fonteMenor" rotulo="Diminuir a letra" desativado={tamanho <= 0} aoTocar={() => mudarPreferencias({ tamanho: limitarTamanho(tamanho - 1) })} />
          <BotaoIcone {...botao} icone="fonteMaior" rotulo="Aumentar a letra" desativado={tamanho >= TAMANHOS.length - 1} aoTocar={() => mudarPreferencias({ tamanho: limitarTamanho(tamanho + 1) })} />
        </View>
        <View style={estilos.grupo}>
          <BotaoIcone {...botao} texto={maiusculas ? "AA" : "Aa"} rotulo="Letra maiúscula" ativo={maiusculas} aoTocar={() => mudarPreferencias({ maiusculas: !maiusculas })} />
          <BotaoIcone {...botao} icone={ICONE_TEMA[tema] ?? "temaSistema"} rotulo={`Tema: ${NOMES_TEMAS[tema]}. Toque para trocar.`} aoTocar={() => mudarPreferencias({ tema: proximoTema(tema) })} />
        </View>
        <View style={estilos.grupo}>
          <BotaoIcone {...botao} icone="anterior" rotulo={anterior ? `Anterior: ${anterior.titulo}` : "Conto anterior"} desativado={!anterior} aoTocar={() => aoAbrir(anterior)} />
          <BotaoIcone {...botao} icone="seguinte" rotulo={proximo ? `Próximo: ${proximo.titulo}` : "Próximo conto"} desativado={!proximo} aoTocar={() => aoAbrir(proximo)} />
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { elevation: 6 },
  conteudo: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%", maxWidth: LARGURA, alignSelf: "center" },
  grupo: { flexDirection: "row", gap: 8 },
});
