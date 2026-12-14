# Componentes compartilhados

Procure aqui antes de criar um componente. O que só uma tela usa fica na pasta da tela, em `features/`.
Ao criar, mover ou remover um componente daqui, atualize a linha dele.

## `system/` — kit de interface (importe de `components/system`)

| Componente | O que faz | Quando usar |
|---|---|---|
| `Button` | Botão único do app (primary, secondary, ghost, danger, icon) | Todo botão novo. Um primary por tela |
| `Modal` (+ `ModalHeader`, `ModalBody`…) | Janela padrão, vira folha inferior no celular | Todo modal novo |
| `ConfirmDialog` / `ConfirmDeleteDialog` / `useConfirm` | Confirmação e exclusão de cadastro | Antes de ação que perde dados |
| `ActionSheet` | Lista de ações de um item | O "⋯" das listas no celular |
| `Badge` / `StatusOSBadge` | Selo em pílula; status da OS | Status e marcadores |
| `ModalFotoCampo` / `ModalFotoGrade` | Uma foto ou galeria dentro de modal | Cadastro com foto |
| `ICONES_STATUS`, `IconeAlerta` | Ícones de status e de alerta | Junto de status |
| `StatCard` | Cartão de métrica | Faixa de números (hoje sem uso) |
| `PageHeader` | Título, subtítulo e ações da página | Cabeçalho de tela (hoje sem uso) |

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
| `Input` (`input.tsx`) | Campo de texto com os tipos do app (CPF/CNPJ, placa, moeda…) |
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
| `DesktopTopBar` | Barra do topo com trilha e busca |
| `AppTopBar` / `Topbar` | Barra do topo no celular e nos checklists |
| `BuscaGlobal` | Paleta de busca (⌘K) |
| `Privacidade` (`Valor`, `GraficoPrivado`) | Modo privacidade: todo valor em dinheiro passa por aqui |
| `Toast` (`useToast`) | Aviso rápido que some sozinho |
| `AssinaturaPad` | Área de assinatura |
| `Camera/CameraCapture` | Captura de foto pela câmera |
| `ui.tsx` | `useResponsive` e estilos antigos; não acrescente nada novo aqui |
