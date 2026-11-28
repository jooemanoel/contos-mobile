// Componente raiz: lista de contos ↔ leitura. Carrega a fonte, busca a biblioteca nova ao
// abrir (sem avisar se estiver offline) e trata o botão voltar do Android.
import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, useFonts } from "@expo-google-fonts/atkinson-hyperlegible";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { Barra } from "./src/componentes/basicos";
import { ProvedorPreferencias } from "./src/estado/preferencias";
import { FONTE, FONTE_NEGRITO, useEstilos } from "./src/estilos";
import { proximoDaCategoria } from "./src/nucleo/texto.js";
import { atualizarBiblioteca, bibliotecaLocal } from "./src/servicos/armazenamento";
import Inicio from "./src/telas/Inicio";
import Leitura from "./src/telas/Leitura";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontes] = useFonts({ [FONTE]: AtkinsonHyperlegible_400Regular, [FONTE_NEGRITO]: AtkinsonHyperlegible_700Bold });
  useEffect(() => {
    if (fontes) SplashScreen.hideAsync().catch(() => {});
  }, [fontes]);
  if (!fontes) return null;
  return (
    <SafeAreaProvider>
      <ProvedorPreferencias>
        <Aplicativo />
      </ProvedorPreferencias>
    </SafeAreaProvider>
  );
}

function Aplicativo() {
  const { e, cores } = useEstilos();
  const margens = useSafeAreaInsets();
  const [biblioteca, setBiblioteca] = useState(bibliotecaLocal);
  const [aberto, setAberto] = useState(null); // id do conto na tela
  const [atualizando, setAtualizando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const atual = useRef(biblioteca); // a atualização compara com a biblioteca do momento
  useEffect(() => {
    atual.current = biblioteca;
  }, [biblioteca]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(cores.fundo).catch(() => {});
  }, [cores.fundo]);

  const atualizar = useCallback(async (manual) => {
    setAtualizando(true);
    try {
      const antes = atual.current;
      const nova = await atualizarBiblioteca(antes?.versao);
      if (nova) {
        const novos = nova.contos.filter((c) => !antes?.contos.some((x) => x.id === c.id)).length;
        setBiblioteca(nova);
        setMensagem(novos > 0 ? { tipo: "ok", texto: novos === 1 ? "1 conto novo chegou!" : `${novos} contos novos chegaram!` } : manual ? { tipo: "ok", texto: "Os contos foram atualizados." } : null);
      } else if (manual) {
        setMensagem({ tipo: "ok", texto: "Você já tem todos os contos." });
      }
    } catch (err) {
      if (manual) setMensagem({ tipo: "aviso", texto: `Não deu para buscar agora. Está sem internet? (${err?.message || err})` });
    } finally {
      setAtualizando(false);
    }
  }, []);

  // Busca contos novos ao abrir (silencioso se estiver offline).
  useEffect(() => {
    const t = setTimeout(() => atualizar(false), 0);
    return () => clearTimeout(t);
  }, [atualizar]);

  const voltar = useCallback(() => {
    if (!aberto) return false;
    setAberto(null);
    return true;
  }, [aberto]);

  useEffect(() => {
    const s = BackHandler.addEventListener("hardwareBackPress", voltar);
    return () => s.remove();
  }, [voltar]);

  const conto = biblioteca.contos.find((c) => c.id === aberto);
  const abrir = (c) => {
    setMensagem(null);
    setAberto(c.id);
  };

  return (
    <View style={[e.app, { paddingTop: margens.top, paddingBottom: margens.bottom }]}>
      <StatusBar style={cores.escuro ? "light" : "dark"} />
      {conto ? (
        <Leitura
          key={conto.id}
          conto={conto}
          nomeCategoria={biblioteca.categorias.find((c) => c.id === conto.categoria)?.nome ?? ""}
          proximo={proximoDaCategoria(biblioteca, conto)}
          aoVoltar={voltar}
          aoAbrir={abrir}
        />
      ) : (
        <>
          <Barra titulo="Contos" />
          <View style={{ flex: 1 }}>
            <Inicio biblioteca={biblioteca} mensagem={mensagem} atualizando={atualizando} aoAtualizar={() => atualizar(true)} aoAbrir={abrir} />
          </View>
        </>
      )}
    </View>
  );
}
