// Componente raiz, no modelo da Bíblia e do Aulas: barra superior (início, categoria e conto),
// o conteúdo no meio (categorias → contos da categoria → leitura) e barra inferior (letra, tema,
// anterior e próximo). A categoria e o conto da barra abrem janelas de escolha. Carrega a fonte, busca a biblioteca nova ao
// abrir (sem avisar se estiver offline) e trata o botão voltar do Android.
import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, useFonts } from "@expo-google-fonts/atkinson-hyperlegible";
import * as SplashScreen from "expo-splash-screen";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import BarraInferior from "./src/componentes/BarraInferior";
import BarraSuperior from "./src/componentes/BarraSuperior";
import Janela from "./src/componentes/Janela";
import { GradeCategorias, ListaContos } from "./src/componentes/Seletores";
import { ProvedorPreferencias, usePreferencias } from "./src/estado/preferencias";
import { FONTE, FONTE_NEGRITO, useEstilos } from "./src/estilos";
import { agruparPorCategoria, vizinhosDaCategoria } from "./src/nucleo/texto.js";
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
  const { progresso } = usePreferencias();
  const [biblioteca, setBiblioteca] = useState(bibliotecaLocal);
  const [aberto, setAberto] = useState(null); // id do conto na tela
  const [idCategoria, setIdCategoria] = useState(null); // categoria escolhida (null = tela inicial)
  const [janela, setJanela] = useState(null); // "categoria", "conto" ou null
  const [categoriaJanela, setCategoriaJanela] = useState(null); // categoria mostrada na janela de contos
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

  const secoes = useMemo(() => agruparPorCategoria(biblioteca), [biblioteca]);
  const secaoDe = (id) => secoes.find((s) => s.categoria.id === id);
  const conto = biblioteca.contos.find((c) => c.id === aberto);
  const secao = secaoDe(conto?.categoria ?? idCategoria); // a da barra: do conto na tela ou da lista
  const secaoJanela = secaoDe(categoriaJanela);
  const { anterior, proximo } = vizinhosDaCategoria(biblioteca, conto);

  const mostrarCategoria = (id) => {
    if (id !== idCategoria) rolagemCategoria.current = 0;
    setIdCategoria(id);
  };
  const abrirCategoria = (id) => {
    setMensagem(null);
    mostrarCategoria(id);
  };
  const abrir = (c) => {
    setMensagem(null);
    setAberto(c.id);
  };
  const irInicio = () => {
    setAberto(null);
    setIdCategoria(null);
  };

  // Janelas da barra superior. Depois da categoria, vêm os contos dela; a tela só muda quando
  // um conto é escolhido. Sem categoria ainda, "Conto" começa pela escolha da categoria.
  const abrirJanela = (qual) => {
    if (qual === "conto" && !secao) return setJanela("categoria");
    setCategoriaJanela(secao?.categoria.id ?? null);
    setJanela(qual);
  };
  const fecharJanela = () => setJanela(null);
  const escolherCategoria = (id) => {
    setCategoriaJanela(id);
    setJanela("conto");
  };
  const escolherConto = (c) => {
    fecharJanela();
    mostrarCategoria(c.categoria); // o voltar leva à lista da categoria do conto
    abrir(c);
  };

  return (
    <View style={e.app}>
      {/* As barras são escuras em todos os temas: ícones do sistema sempre claros. */}
      <StatusBar style="light" />
      <NavigationBar style="light" />

      <BarraSuperior categoria={secao?.categoria.nome ?? null} conto={conto?.titulo ?? null} aoIrInicio={irInicio} aoAbrir={abrirJanela} />
      <View style={{ flex: 1 }}>
        {conto ? (
          <Leitura key={conto.id} conto={conto} nomeCategoria={secao?.categoria.nome ?? ""} proximo={proximo} aoVoltar={voltar} aoAbrir={abrir} />
        ) : secao ? (
          <Categoria key={secao.categoria.id} categoria={secao.categoria} contos={secao.contos} rolagemRef={rolagemCategoria} aoAbrir={abrir} />
        ) : (
          <Inicio biblioteca={biblioteca} mensagem={mensagem} atualizando={atualizando} aoAtualizar={() => atualizar(true)} aoAbrir={abrir} aoAbrirCategoria={abrirCategoria} />
        )}
      </View>
      <BarraInferior anterior={anterior} proximo={proximo} aoAbrir={abrir} />

      <Janela titulo={janela === "conto" ? (secaoJanela?.categoria.nome ?? "") : "Categorias"} aberta={janela !== null} aoFechar={fecharJanela}>
        {janela === "categoria" ? <GradeCategorias secoes={secoes} progresso={progresso} atual={secao?.categoria.id} aoEscolher={escolherCategoria} /> : null}
        {janela === "conto" && secaoJanela ? <ListaContos contos={secaoJanela.contos} progresso={progresso} atual={conto?.id} aoEscolher={escolherConto} /> : null}
      </Janela>
    </View>
  );
}
