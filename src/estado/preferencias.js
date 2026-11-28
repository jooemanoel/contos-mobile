// Preferências de leitura (tamanho da letra, maiúsculas, tema) e progresso de cada conto,
// num contexto React para todas as telas. Gravadas em arquivo a cada mudança.
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { gravarPreferencias, gravarProgresso, lerPreferencias, lerProgresso } from "../servicos/armazenamento";

const Contexto = createContext(null);

/** Grava o valor sempre que ele muda (menos na primeira renderização). */
function useGravar(valor, gravar) {
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    gravar(valor);
  }, [valor, gravar]);
}

export function ProvedorPreferencias({ children }) {
  const [preferencias, setPreferencias] = useState(lerPreferencias);
  const [progresso, setProgresso] = useState(lerProgresso);
  useGravar(preferencias, gravarPreferencias);
  useGravar(progresso, gravarProgresso);

  const mudarPreferencias = useCallback((campos) => setPreferencias((p) => ({ ...p, ...campos })), []);

  /** Mescla campos no progresso de um conto e o marca como o último aberto. */
  const atualizarConto = useCallback((id, campos) => {
    setProgresso((p) => {
      const antes = p.contos[id] ?? {};
      const depois = { ...antes, ...campos, lido: !!(antes.lido || campos.lido) };
      if (antes.fracao === depois.fracao && antes.lido === depois.lido && p.ultimo === id) return p;
      return { ...p, ultimo: id, contos: { ...p.contos, [id]: { ...depois, atualizadoEm: Date.now() } } };
    });
  }, []);

  /** Recomeça um conto: volta para o topo e tira a marca de lido. */
  const recomecarConto = useCallback((id) => {
    setProgresso((p) => ({ ...p, contos: { ...p.contos, [id]: { fracao: 0, lido: false, atualizadoEm: Date.now() } } }));
  }, []);

  const valor = useMemo(
    () => ({ preferencias, mudarPreferencias, progresso, atualizarConto, recomecarConto }),
    [preferencias, mudarPreferencias, progresso, atualizarConto, recomecarConto],
  );
  return createElement(Contexto.Provider, { value: valor }, children);
}

export function usePreferencias() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("usePreferencias fora do ProvedorPreferencias");
  return valor;
}
