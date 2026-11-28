// Leitura e gravação de arquivos JSON pequenos em Paths.document (apagados só ao desinstalar
// ou limpar os dados do app). A versão web (arquivos.web.js) usa o localStorage, só para
// testar o app no navegador.
import { File, Paths } from "expo-file-system";

const arquivo = (nome) => new File(Paths.document, nome);

export function lerJSON(nome, padrao) {
  try {
    const f = arquivo(nome);
    return f.exists ? JSON.parse(f.textSync()) : padrao;
  } catch {
    return padrao;
  }
}

export function gravarJSON(nome, dados) {
  try {
    const f = arquivo(nome);
    if (!f.exists) f.create({ intermediates: true });
    f.write(JSON.stringify(dados));
  } catch {
    // sem espaço ou sem permissão: o app continua, só não guarda
  }
}
