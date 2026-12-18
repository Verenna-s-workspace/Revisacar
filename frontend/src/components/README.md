# Componentes compartilhados

Procure aqui antes de criar um componente. O que só uma tela usa fica na pasta da tela, em `features/`.
Ao criar, mover ou remover um componente daqui, atualize a linha dele.

## `system/` — kit de interface (importe de `components/system`)

| Componente | O que faz | Quando usar |
|---|---|---|
| `Button` | Botão único do app (primary, secondary, ghost, danger, menu, link, chip, fab; md 36, sm 32, lg 44) | Todo botão novo. Um primary por tela |
| `Segmentado` | Botões em grupo em que só um fica ativo (Dia/Semana/Mês, Todos/Só os meus, abas); `radiogroup` (padrão) ou `tablist` (`mode="tabs"`), setas no teclado; 36 no desktop, 44 no celular (`size="lg"`) | Todo controle de "um entre poucos". Para filtros de seleção múltipla use o chip do `Button` |
| `IconButton` | Quadrado só com ícone (voltar, ações da barra, fechar, editar); `aria-label` obrigatório; 32/36/44 (`size`), `variant` ghost (padrão) ou `bordered` | Todo botão sem texto. Com texto use `Button`; card ou linha clicável não é botão de ícone |
| `AcaoDeslize` | Ação atrás da linha ao deslizar (celular): ícone sobre o rótulo, tom neutro/ok/perigo | Editar/Excluir/Pagar reveladas em listas mobile; vai dentro de `.rc-acoes` |
| `AreaClicavel` | Região inteira clicável (cartão, linha, célula, item de menu lateral): `<button>` sem cara de botão; layout e hover são da tela | Cartão/linha que abre algo. Com rótulo de ação é `Button`; só ícone é `IconButton` |
| `Interruptor` | Liga/desliga (`role="switch"`), md 44 × 26 ou sm 32 × 18, texto opcional clicável | Todo liga/desliga; nunca `<input type="checkbox">` estilizado nem botão com `aria-checked` à mão |
| `Modal` (+ `ModalHeader`, `ModalBody`…) | Janela padrão, vira folha inferior no celular | Todo modal novo |
| `ConfirmDialog` / `ConfirmDeleteDialog` / `useConfirm` | Confirmação e exclusão de cadastro | Antes de ação que perde dados |
| `ActionSheet` | Lista de ações de um item | O "⋯" das listas no celular |
| `SeloStatus` / `StatusOS` | Selo de status (ponto + texto); `StatusOS` já sabe a cor de cada status da OS. Cores em `system/Status.css` | Todo status e marcador de estado. Não crie outro selo |
| `ModalFotoCampo` / `ModalFotoGrade` | Uma foto ou galeria dentro de modal | Cadastro com foto |
| `IconeAlerta` | Ícone de alerta | Avisos críticos |

## `os/` — fases da Ordem de Serviço (importe de `components/os`)

| Componente | O que faz |
|---|---|
| `PaginaFaseOS` | Casca das fases depois do Diagnóstico |
| `LayoutFaseOS` | Esqueleto cabeçalho, stepper, card e painel lateral |
| `CabecalhoOS` | Cabeçalho com placa, modelo e status |
| `StepperFases` | Stepper das 6 fases |
| `SubEtapas` | Sub-etapas da fase atual |
| `PainelResumo` | Painel lateral com as etapas e a ação principal |
| `PainelTotal` | Painel lateral com o total da OS |
| `RodapeEtapa` | "Voltar / Continuar" do card |
| `GavetaOS` | Gaveta lateral (histórico) |
| `Recolhivel` | Bloco recolhido de campos secundários |
| `AvisoOS` | Aviso persistente na página |
| `IconeEtapa` | Marcador de etapa completa, pendente ou opcional |

## `inputs/` — campos

| Componente | O que faz |
|---|---|
| `Input` (`Input.tsx`) | Campo de texto com os tipos do app (CPF/CNPJ, placa, moeda…) |
| `Select` | Lista de opções, com grupos |
| `Textarea` | Texto longo |
| `masks.ts` | Máscaras e validações. Não reimplemente numa tela |

## `placa/`, `icons/`, `layout/`

| Componente | O que faz |
|---|---|
| `Placa` | Desenha a placa no padrão certo. Não use `PlacaCinza`/`PlacaMercosul` direto |
| `Icons` | Registro de ícones do app |
| `icons/comuns` | Ícones usados por mais de uma tela (buscar, filtros, editar, lixeira…). Não redesenhe num módulo |
| `Sidebar` (`layout/Navigation`) | Menu lateral e itens de navegação |
| `SidebarIcons` | Ícones só da sidebar |

## Soltos

| Componente | O que faz |
|---|---|
| `DesktopShell` | Casco do painel no desktop (sidebar e barra do topo) |
| `BarraTopoDesktop` | Barra do topo com trilha e busca |
| `AppTopbar` / `Topbar` | Barra do topo no celular e nos checklists |
| `BuscaGlobal` | Paleta de busca (⌘K) |
| `Privacidade` (`Valor`, `GraficoPrivado`) | Modo privacidade: todo valor em dinheiro passa por aqui |
| `Toast` (`useToast`) | Aviso rápido que some sozinho |
| `AssinaturaPad` | Área de assinatura |
| `Camera/CameraCapture` | Captura de foto pela câmera |
| `Card` / `Skeleton` | Cartão (clicável com `onNavegar`) e bloco de carregamento |
| `Lightbox` / `PhotoGrid` | Foto em tela cheia e grade de fotos com envio |
| `estilos_botao.ts` | Estilos antigos de botão; em botão novo use o `Button` |
