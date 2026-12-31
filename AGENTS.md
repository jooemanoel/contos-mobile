# Instruções do projeto — Contos (Mobile)

## Visão geral

- Aplicativo Android (React Native + Expo SDK 58) para leitura offline de contos infantis ilustrados com a fonte **Atkinson Hyperlegible**, opção de **MAIÚSCULAS** e temas claro, sépia e escuro.
- Consome `v2/catalogo.json`, `v2/biblioteca-<hash>.json` e pinturas WebP em `v2/img/` publicados pelo repositório `contos` no GitHub Pages, mantendo uma cópia embutida (`src/biblioteca.json`) e miniaturas das capas (`assets/miniaturas/` + `src/miniaturas.js`) para funcionar desde a primeira abertura sem internet.
- Não usa Expo Router: barras superior (início, categoria, conto) e inferior (tamanho da letra, maiúsculas, tema, anterior/próximo) gerenciadas em `App.js`.

## Comandos

| Comando | Quando usar |
| --- | --- |
| `npm start` | Servidor Expo Go. |
| `npm run android` | Compila e instala via USB. |
| `npm test` | Testes unitários de `src/nucleo/` (`node --no-warnings --test test/`). Obrigatório após alterar lógica pura. |
| `npm run lint` | ESLint (`App.js`, `src`, `scripts`, `test`). Obrigatório antes de concluir. |
| `npm run embutir` | Copia os contos **revisados** de `../contos` para `src/biblioteca.json` (rodar antes de gerar APK). |
| `npm run embutir -- --rascunhos` | Inclui rascunhos apenas para teste local (**nunca** publicar APK assim). |
| `npm run icones` | Regera ícones em `assets/`. |
| `npm run apk` / `npm run apk:local` | Build EAS ou build local (`expo prebuild --clean` + `gradlew.bat assembleRelease`). |

- Instale pacotes Expo/RN sempre com `npx expo install <pacote>`.

## Mapa da arquitetura

- `App.js` — barras, janelas, navegação `categorias → contos → leitura` e verificação do `catalogo.json` ao abrir.
- `src/telas/` — `Inicio.js` (continuar lendo e categorias por grupo), `Categoria.js`, `Leitura.js` (texto, SVGs adaptados ao tema, perguntas e progresso).
- `src/componentes/` — `BarraSuperior.js`, `BarraInferior.js`, `Janela.js`, `Seletores.js`.
- `src/estado/preferencias.js` — contexto de preferências (7 tamanhos, maiúsculas, tema) e progresso.
- `src/servicos/` — `armazenamento.js` (biblioteca remota + embutida), `arquivos.js` e `arquivos.web.js` (`localStorage` para teste no navegador), `atualizacao.js` (release Latest do GitHub).
- `src/nucleo/texto.js` — funções puras testadas em `test/`.
- `src/biblioteca.json` e `src/miniaturas.js` — cópia embutida e mapa de miniaturas gerados por `npm run embutir` (não editar à mão).
- `plugins/cmake-recente.js` — CMake 3.31.6 para contornar limite de caminhos no Windows.

## Regras e convenções

- **Ilustrações híbridas**: `Ilustracao` (`basicos.js`) renderiza pinturas WebP com `expo-image` (`cachePolicy="disk"`, véu escuro suave no tema escuro e fallback com descrição quando offline) e mantém suporte aos SVGs legados (`currentColor` / `#FFFFFF`) durante a migração.
- **Teste no navegador**: se instalar `react-dom` e `react-native-web` com `--no-save` para testar `--web`, rode `npm prune` depois — **nunca** adicione esses pacotes ao `package.json`.
- **Auto-atualização**: compara `version` do `app.json` com a release *Latest* (no máx. 1x/hora); ao lançar versão, rode `npm run embutir` (sem `--rascunhos`), atualize `version` e `android.versionCode`.
- **CNG / Expo SDK 58**: nunca edite `android/` manualmente; consulte a doc do Expo SDK 58 para APIs nativas.

## Verificação antes de concluir

1. Rode `npm test` e `npm run lint`.
2. Antes de gerar APK de release, rode `npm run embutir` (sem `--rascunhos`).
