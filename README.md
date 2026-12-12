# Contos (mobile)

App Android (React Native + Expo SDK 58) para **ler contos infantis ilustrados** com as crianças.
Os contos ficam no repositório [contos](https://github.com/jooemanoel/contos) e são publicados no
GitHub Pages; o app baixa a biblioteca ao abrir e lê tudo **offline**.

- Visual no modelo da [Bíblia](https://github.com/jooemanoel/biblia-simples-mobile) e do [Aulas](https://github.com/jooemanoel/aulas-mobile), na cor do Contos. **Barra superior:** início, categoria e conto (cada seletor abre uma janela, então dá para trocar de conto sem voltar às listas). **Barra inferior:** tamanho da letra, maiúsculas, tema e conto anterior/próximo.
- A tela inicial mostra só as **categorias**, separadas por grupo (Pessoas, Ciência, Contos e lendas, Religião); os contos aparecem depois de escolher uma. A janela de categorias da barra superior usa os mesmos grupos, como os livros da Bíblia por testamento. A ordem, os nomes e os grupos vêm do [categorias.json](https://github.com/jooemanoel/contos/blob/main/categorias.json) do repositório contos.
- Leitura com letra **Atkinson Hyperlegible**, botões **A− / A+** (7 tamanhos), opção de **MAIÚSCULAS** (letra de forma) e tema do aparelho, claro, sépia ou escuro.
- Ilustrações em traço (SVG) que acompanham o tema: o traço usa a cor do texto e o fundo das figuras usa a cor de fundo.
- Guarda onde a leitura parou, mostra "Continuar lendo" e marca os contos lidos.
- Contos novos aparecem sem APK novo: o app consulta o `catalogo.json` ao abrir.

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/prints/categorias.png" width="220" alt="Tela inicial com as categorias separadas por grupo"><br>Tela inicial: categorias por grupo</td>
    <td align="center"><img src="docs/prints/contos.png" width="220" alt="Contos da categoria Contos de fadas"><br>Contos da categoria</td>
    <td align="center"><img src="docs/prints/leitura-sepia.png" width="220" alt="Início do conto A ovelha perdida no tema sépia"><br>Leitura (tema sépia)</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/prints/ilustracao.png" width="220" alt="Ilustração da fada madrinha no meio do texto da Gata Borralheira"><br>Ilustração no meio do texto</td>
    <td align="center"><img src="docs/prints/maiusculas.png" width="220" alt="Texto em letras maiúsculas"><br>MAIÚSCULAS (letra de forma)</td>
    <td align="center"><img src="docs/prints/escuro.png" width="220" alt="A mesma ilustração no tema escuro"><br>Tema escuro</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/prints/janela.png" width="220" alt="Janela com as categorias por grupo, aberta pela barra superior"><br>Escolha da categoria pela barra superior</td>
  </tr>
</table>

## Como funciona

```mermaid
flowchart LR
  subgraph PC[No computador]
    A[contos/contos/*/conto.md + SVGs] --> C[npm run construir]
  end
  C -->|commit + push| P[(GitHub Pages<br/>jooemanoel.github.io/contos)]
  subgraph Cel[No celular]
    P -->|catalogo.json ao abrir| L[Lista]
    P -->|biblioteca-hash.json se mudou| L
    L --> R[Leitura offline]
  end
```

- `catalogo.json` é pequeno e diz a versão (hash) e o nome da biblioteca; o app só baixa a biblioteca se a versão mudou.
- O hash no nome do arquivo evita que o cache do Pages (10 minutos) entregue uma biblioteca velha.
- O APK traz uma cópia embutida (`src/biblioteca.json`) para funcionar desde a primeira abertura sem internet.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run embutir` | Copia os contos **revisados** do repositório `../contos` para `src/biblioteca.json` (rode antes de gerar o APK) |
| `npm run embutir -- --rascunhos` | Inclui os rascunhos (só para testar; não publique o APK assim) |
| `npm run icones` | Gera os ícones em `assets/` |
| `npm test` / `npm run lint` | Testes de `src/nucleo` e ESLint |
| `npm run apk:local` | Build local do APK (~6 min) |

## Versão nova do app

Igual aos outros apps: o app consulta a release *Latest* deste repositório (no máximo uma vez por hora)
e, se a versão for maior que a do `app.json`, mostra **Atualizar agora**, que baixa e instala o APK
dentro do app. Publique cada versão como release `vX.Y.Z` com o `.apk` anexado e aumente o
`android.versionCode`.

## Testar no navegador

O `expo-file-system` não funciona no web; `src/servicos/arquivos.web.js` troca por `localStorage`.
Para testar: `npm install --no-save react-dom@19.3.0 react-native-web@~0.21.4` e `npx expo start --web`.
Depois, `npm prune` (não deixe esses pacotes no `package.json`).

## Estrutura

```
App.js                        barras e janelas, categorias → contos → leitura, busca da biblioteca ao abrir
src/componentes/Barra*.js     barras superior (início, categoria, conto) e inferior (letra, tema, anterior/próximo)
src/componentes/Janela.js     janela de escolha; Seletores.js tem as listas de categorias e contos
src/telas/Inicio.js           continuar lendo e as categorias
src/telas/Categoria.js        contos da categoria, cartões com a capa
src/telas/Leitura.js          texto + ilustrações, perguntas, posição da leitura
src/estado/preferencias.js    contexto com preferências e progresso (gravados em arquivo)
src/servicos/armazenamento.js biblioteca (Pages + embutida), preferências, progresso
src/servicos/arquivos(.web).js leitura/gravação de JSON (arquivo no celular, localStorage no web)
src/servicos/atualizacao.js   aviso de versão nova e instalação do APK
src/nucleo/texto.js           funções puras (testadas)
```
