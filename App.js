// Componente raiz: categorias → contos da categoria → leitura. Carrega a fonte, busca a biblioteca nova ao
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
import Categoria from "./src/telas/Categoria";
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
  const [idCategoria, setIdCategoria] = useState(null); // categoria escolhida (null = tela inicial)
  const rolagemCategoria = useRef(0); // posição da lista de contos, para voltar a ela depois da leitura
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

  // Leitura → de onde veio (categoria ou tela inicial); categoria → tela inicial.
  const voltar = useCallback(() => {
    if (aberto) setAberto(null);
    else if (idCategoria) setIdCategoria(null);
    else return false;
    return true;
  }, [aberto, idCategoria]);

  useEffect(() => {
    const s = BackHandler.addEventListener("hardwareBackPress", voltar);
    return () => s.remove();
  }, [voltar]);

  const conto = biblioteca.contos.find((c) => c.id === aberto);
  const categoria = biblioteca.categorias.find((c) => c.id === idCategoria);
  const abrirCategoria = (id) => {
    setMensagem(null);
    rolagemCategoria.current = 0;
    setIdCategoria(id);
  };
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
      ) : categoria ? (
        <>
          <Barra titulo={categoria.nome} aoVoltar={voltar} />
          <View style={{ flex: 1 }}>
            <Categoria categoria={categoria} contos={biblioteca.contos.filter((c) => c.categoria === categoria.id)} rolagemRef={rolagemCategoria} aoAbrir={abrir} />
          </View>
        </>
      ) : (
        <>
          <Barra titulo="Contos" />
          <View style={{ flex: 1 }}>
            <Inicio biblioteca={biblioteca} mensagem={mensagem} atualizando={atualizando} aoAtualizar={() => atualizar(true)} aoAbrir={abrir} aoAbrirCategoria={abrirCategoria} />
          </View>
        </>
      )}
    </View>
  );
}
