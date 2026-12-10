import type { CadastroInfo } from '../features/Checklist/Entrada/CadastroExistente';
import { useState, useCallback, useRef } from 'react';
import { SECTIONS } from '../constants';
import {
  nowDate, nowTime, randomOsNum,
  initChecklist,

  getChecklistStats, getCritItems,
} from '../utils';
import { LIM, sanitizarCampoPeca, sanitizarItemAdicional } from '../utils/campos_checklist';
import { api } from '../utils/api';
import { mensagemDoErro } from '../utils/api_erro';
import { comprimirImagem } from '../utils/imagem';
import { useFotosObrigatorias } from './useFotosObrigatorias';
import type {
  OSHeader, Cliente, Veiculo, Tecnico, Photo,
  SaveStatus, TabelaPeca,
} from '../types';

// ── Initial state ─────────────────────────────────────────────────────────────

const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const INITIAL_OS_HEADER = (): OSHeader => ({
  os_num:  randomOsNum(),
  os_date: nowDate(),
  os_time: nowTime(),
  os_km:   '',
  previsao_entrega: '',
  previsao_hora: '',
});


const INITIAL_CLIENTE: Cliente = { nome: '', doc: '', tel: '', email: '' };
const INITIAL_VEICULO: Veiculo = {
  placa: '', modelo: '', ano: '', cor: '',
  combustivel: '', nivel_combustivel: '', chassi: '', obs_entrada: '', obs_cliente: '',
};
const INITIAL_TECNICO: Tecnico = {
  nome: '', registro: '', data_saida: '', hora_saida: '', km_saida: '', parecer_geral: '',
};

/** `manter`: salva sem mexer no status da OS (salvamento automático da Entrada). */
export interface OpcoesSalvar { manter?: boolean }

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useOrdemServico() {
  const [step, setStep]             = useState(1);
  const [stepDir, setStepDir]       = useState<'forward' | 'back'>('forward');
  const [orderId, setOrderId]       = useState<string | null>(null);
  // Status da OS no servidor (null = OS ainda não salva). Quem decide é o backend:
  // salvar o checklist só alterna rascunho/em_orcamento; o resto vem do orçamento.
  const [ordemStatus, setOrdemStatus] = useState<string | null>(null);
  const [savedAt, setSavedAt]       = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('');
  /** Mensagem real (em português) do último salvamento que falhou; limpa quando um salvamento dá certo. */
  const [saveError, setSaveError] = useState<string | null>(null);
  // O que o servidor fez com cliente/veículo ao salvar (cadastrou, avisos). Só informativo.
  const [cadastroInfo, setCadastroInfo] = useState<CadastroInfo | null>(null);

  const [osHeader, setOsHeader] = useState<OSHeader>(INITIAL_OS_HEADER);
  const [cliente,  setCliente]  = useState<Cliente>(INITIAL_CLIENTE);
  const [veiculo,  setVeiculo]  = useState<Veiculo>(INITIAL_VEICULO);
  const [photos,   setPhotos]   = useState<Photo[]>([]);
  const [newPhotos, setNewPhotos] = useState<Photo[]>([]);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [tecnico,  setTecnico]  = useState<Tecnico>(INITIAL_TECNICO);
  // Assinatura do TÉCNICO responsável pela entrada (AssinaturaPad). Vive só na memória da sessão e serve
  // apenas para o PDF do checklist inicial: NÃO vai no payload e não é gravada no servidor (como era antes).
  const [assinaturaTecnico, setAssinaturaTecnico] = useState<string | null>(null);

  // 5 fotos obrigatórias da entrada (hodômetro, frente, traseira, laterais): estado compartilhado
  // pelas etapas pro bloqueio valer na tela de fotos, nas abas e no "Próxima etapa".
  const fotosObrig = useFotosObrigatorias(orderId, ordemStatus);

  // ── Checklist state ───────────────────────────────────────────────────────
  const [selected,        setSelected]        = useState<Set<string>>(new Set());
  const [checklist,       setChecklist]       = useState(initChecklist);
  const [itensAdicionais, setItensAdicionais] = useState<string[]>([]);

  // ── Partes / Trocar state ─────────────────────────────────────────────────
  const [trocaSet,    setTrocaSet]    = useState<Set<string>>(new Set());
  const [tabelaPecas, setTabelaPecas] = useState<TabelaPeca[]>([]);

  // ── Photos ────────────────────────────────────────────────────────────────

  // Fotos adicionais (livres): também são comprimidas antes de subir (o celular entrega 3–6 MB e o
  // servidor recusa acima de 5 MB). Se a compressão falhar, segue com o original.
  const guardarFoto = useCallback((photo: Photo) => {
    setPhotos((prev) => [...prev, photo]);
    setNewPhotos((prev) => [...prev, photo]);
  }, []);

  const handlePhotos = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivos = Array.from(e.target.files ?? []);
    arquivos.forEach(async (file) => {
      if (!file.type.startsWith('image/')) return;
      try {
        const { dataUrl } = await comprimirImagem(file);
        guardarFoto({ src: dataUrl, name: file.name.replace(/\.[^.]+$/, '') + '.jpg', path: undefined });
      } catch {
        const reader = new FileReader();
        reader.onload = (ev) => guardarFoto({ src: ev.target?.result as string, name: file.name, path: undefined });
        reader.readAsDataURL(file);
      }
    });
    e.target.value = '';
  }, [guardarFoto]);

  const removePhoto = useCallback(async (index: number) => {
    const foto = photos[index];
    if (!foto) return;
    if (foto.path && orderId) {
      try {
        await api.deleteFoto(orderId, foto.path);
      } catch (error) {
        console.error('Erro ao deletar foto:', error);
      }
    }
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setNewPhotos((prev) => prev.filter((_, i) => i !== index));
  }, [orderId, photos]);

  const addPhotoFromCamera = useCallback(async (photo: Photo) => {
    try {
      const { dataUrl } = await comprimirImagem(photo.src);
      guardarFoto({ ...photo, src: dataUrl });
    } catch {
      guardarFoto(photo);
    }
  }, [guardarFoto]);

  // ── Checklist actions ─────────────────────────────────────────────────────

  const toggleSection = useCallback((sectionId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(sectionId) ? next.delete(sectionId) : next.add(sectionId);
      return next;
    });
  }, []);

  const toggleAllSections = useCallback(() => {
    setSelected((prev) =>
      prev.size === SECTIONS.length
        ? new Set<string>()
        : new Set(SECTIONS.map((s) => s.id))
    );
  }, []);

  const setChecklistStatus = useCallback((key: string, val: string) => {
    setChecklist((prev) => {
      const current = prev[key] ?? { status: null, obs: '' };
      return {
        ...prev,
        [key]: { ...current, status: current.status === val ? null : val },
      };
    });
  }, []);

  const setChecklistObs = useCallback((key: string, val: string) => {
    setChecklist((prev) => {
      const current = prev[key] ?? { status: null, obs: '' };
      return { ...prev, [key]: { ...current, obs: val } };
    });
  }, []);

  // Item livre: nome limpo (regex), sem repetir (ignora maiúsculas) e com teto de itens.
  const addChecklistItem = useCallback((raw: string) => {
    const name = sanitizarItemAdicional(raw).trim();
    if (!name) return;
    if (itensAdicionais.length >= LIM.maxItensAdicionais) return;
    if (itensAdicionais.some((n) => n.toLowerCase() === name.toLowerCase())) return;
    setItensAdicionais((prev) => [...prev, name]);
    const key = `adicionais:${name}`;
    setChecklist((prev) => ({
      ...prev,
      [key]: prev[key] ?? { status: null, obs: '' },
    }));
  }, [itensAdicionais]);

  const removeChecklistItem = useCallback((index: number) => {
    setItensAdicionais((prev) => {
      const name    = prev[index];
      const newList = prev.filter((_, i) => i !== index);
      setChecklist((c) => {
        const next = { ...c };
        delete next[`adicionais:${name}`];
        return next;
      });
      return newList;
    });
  }, []);

  // ── Partes / Trocar actions ───────────────────────────────────────────────

  const toggleTroca = useCallback((key: string, pecaNome: string) => {
    setTrocaSet((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        // Remove from set and remove the corresponding auto row from table
        next.delete(key);
        setTabelaPecas((prevTable) =>
          prevTable.filter((row) => !(row.isAuto && row.sourceKey === key))
        );
      } else {
        // Add to set; add row only if no item with same name already exists
        next.add(key);
        setTabelaPecas((prevTable) => {
          const alreadyExists = prevTable.some(
            (row) => row.peca.toLowerCase() === pecaNome.toLowerCase()
          );
          if (alreadyExists) return prevTable;
          return [
            ...prevTable,
            { id: genId(), peca: pecaNome, modelo: '', marca: '', codigo: '', quantidade: '', isAuto: true, sourceKey: key },
          ];
        });
      }
      return next;
    });
  }, []);

  const updateTabelaPeca = useCallback((id: string, field: string, value: string) => {
    const limpo = sanitizarCampoPeca(field, value); // regex + limite por coluna (campos_checklist.ts)
    setTabelaPecas((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: limpo } : row))
    );
  }, []);

  const addTabelaPecaManual = useCallback(() => {
    setTabelaPecas((prev) => prev.length >= LIM.maxPecas ? prev : [
      ...prev,
      { id: genId(), peca: '', modelo: '', marca: '', codigo: '', quantidade: '', isAuto: false },
    ]);
  }, []);

  const removeTabelaPeca = useCallback((id: string) => {
    setTabelaPecas((prev) => {
      const row = prev.find((r) => r.id === id);
      // If it's an auto-added row, also uncheck the Trocar toggle
      if (row?.isAuto && row.sourceKey) {
        setTrocaSet((prevSet) => {
          const newSet = new Set(prevSet);
          newSet.delete(row.sourceKey!);
          return newSet;
        });
      }
      return prev.filter((r) => r.id !== id);
    });
  }, []);

  // ── Navigation ────────────────────────────────────────────────────────────

  const goStep = useCallback((n: number, currentStep?: number) => {
    const from = currentStep ?? step;
    setStepDir(n > from ? 'forward' : 'back');
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // ── Persistence ───────────────────────────────────────────────────────────

  const base64ToBlob = useCallback((base64: string, mimeType: string) => {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteNumbers    = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    return new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
  }, []);

  const buildPayload = useCallback(
    () => ({
      os_header: osHeader,
      cliente,
      veiculo,
      tecnico,
      servicos_selecionados: Array.from(selected),
      checklist: Object.fromEntries(
        Object.entries(checklist).map(([k, v]) => [k, { status: v.status, obs: v.obs }])
      ),
      itens_adicionais: itensAdicionais,
      troca_set:   Array.from(trocaSet),
      tabela_pecas: tabelaPecas,
    }),
    [osHeader, cliente, veiculo, tecnico, selected, checklist, itensAdicionais, trocaSet, tabelaPecas]
  );

  /** Salva a OS (cria ou atualiza). Devolve true se o servidor aceitou. */
  const salvarAgora = useCallback(async (opts?: OpcoesSalvar): Promise<boolean> => {
    setSaveStatus('saving');
    setSaveError(null);
    try {
      const isComplete = !!(
        osHeader.os_num  && osHeader.os_date && osHeader.os_time &&
        cliente.nome     && cliente.tel      &&
        veiculo.placa    && veiculo.modelo   &&
        tecnico?.nome
      );

      const payload = {
        ...buildPayload(),
        fotos_base64: [],
        fotos_paths:  [],
        // Checklist completo leva ao orçamento — NÃO conclui a OS (ver utils/ordem_status.ts).
        // O servidor só promove rascunho → em_orcamento com as 5 fotos obrigatórias resolvidas.
        // `manter` (salvamento automático da Entrada): não promove nem rebaixa a OS — só a ação explícita
        // "Concluir entrada" (saveOrder sem opções) leva rascunho → em_orcamento.
        status: opts?.manter ? (ordemStatus ?? 'rascunho') : (isComplete ? 'em_orcamento' : 'rascunho'),
      };

      let data;
      if (orderId) {
        data = await api.atualizarOrdem(orderId, payload);
      } else {
        data = await api.criarOrdem(payload);
        setOrderId(data.id);
      }
      if (typeof data?.status === 'string') setOrdemStatus(data.status);

      const vinculo = data?.vinculo;
      if (vinculo && (vinculo.cliente_criado || vinculo.veiculo_criado || vinculo.avisos?.length)) {
        setCadastroInfo({
          clienteCriado: !!vinculo.cliente_criado,
          veiculoCriado: !!vinculo.veiculo_criado,
          avisos: Array.isArray(vinculo.avisos) ? vinculo.avisos.filter((a: unknown) => typeof a === 'string') : [],
        });
      }

      if (newPhotos.length > 0) {
        const formData = new FormData();
        newPhotos.forEach((photo) => {
          const mimeType = photo.src.split(';')[0].split(':')[1] || 'image/jpeg';
          formData.append('files', base64ToBlob(photo.src, mimeType), photo.name);
        });
        await api.uploadFotos(data.id, formData);
        setNewPhotos([]);
      }

      setSavedAt(nowTime());
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2500);
      return true;
    } catch (err) {
      console.error('Erro ao salvar ordem:', err);
      setSaveError(mensagemDoErro(err, 'Não foi possível salvar a OS. Confira os dados e a internet.'));
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
      return false;
    }
  }, [buildPayload, orderId, ordemStatus, newPhotos, osHeader, cliente, veiculo, tecnico, base64ToBlob]);

  // Um salvamento por vez: dois ao mesmo tempo (ex.: o auto-salvar da tela de fotos junto com o do
  // "Iniciar Atendimento") criariam duas OS. Quem chega no meio recebe o resultado do que já está em curso.
  const emCurso = useRef<Promise<boolean> | null>(null);
  const saveOrder = useCallback((opts?: OpcoesSalvar): Promise<boolean> => {
    if (emCurso.current) return emCurso.current;
    const p = salvarAgora(opts).finally(() => { emCurso.current = null; });
    emCurso.current = p;
    return p;
  }, [salvarAgora]);

  // ── Load / Reset ──────────────────────────────────────────────────────────

  const loadOrder = useCallback(async (ordem: any) => {
    let payload = ordem.payload;
    if (typeof payload === 'string') {
      try { payload = JSON.parse(payload); }
      catch (e) { console.error('Erro ao parsear payload:', e); payload = ordem; }
    }

    setOrderId(ordem.id);
    setOrdemStatus(typeof ordem.status === 'string' ? ordem.status : null);
    setOsHeader(payload.os_header || INITIAL_OS_HEADER());
    setCliente(payload.cliente    || INITIAL_CLIENTE);
    setVeiculo({ ...INITIAL_VEICULO, ...(payload.veiculo || {}) });
    setTecnico(payload.tecnico    || INITIAL_TECNICO);
    setAssinaturaTecnico(null);

    setSelected(new Set(payload.servicos_selecionados || []));
    setChecklist(payload.checklist || initChecklist());
    setItensAdicionais(payload.itens_adicionais || []);
    setTrocaSet(new Set(payload.troca_set || []));
    setTabelaPecas(payload.tabela_pecas || []);

    setSavedAt(nowTime());

    setStep(1);

    if (ordem.fotos_paths?.length > 0) {
      try {
        const promises = ordem.fotos_paths.map(async (path: string) => {
          try {
            const response = await api.baixarFoto(path);
            return {
              src:  `data:image/jpeg;base64,${response.data}`,
              name: response.filename.split('/').pop() || 'foto.jpg',
              path,
            };
          } catch (error) {
            console.error(`Erro ao carregar foto ${path}:`, error);
            return null;
          }
        });
        setPhotos((await Promise.all(promises)).filter(Boolean) as Photo[]);
        setNewPhotos([]);
      } catch (error) {
        console.error('Erro geral ao carregar fotos:', error);
        setPhotos([]);
        setNewPhotos([]);
      }
    } else {
      setPhotos([]);
      setNewPhotos([]);
    }
  }, []);

  // Zera tudo sem perguntar — usado ao começar uma OS nova (o estado vive no App
  // e sobrevive à ida e volta pro painel, então precisa ser limpo explicitamente).
  const novaOrdem = useCallback(() => {
    setOsHeader(INITIAL_OS_HEADER());
    setCliente(INITIAL_CLIENTE);
    setVeiculo(INITIAL_VEICULO);
    setTecnico(INITIAL_TECNICO);
    setAssinaturaTecnico(null);
    setSelected(new Set());
    setChecklist(initChecklist());
    setItensAdicionais([]);
    setTrocaSet(new Set());
    setTabelaPecas([]);
    setPhotos([]);
    setNewPhotos([]);
    setOrderId(null);
    setOrdemStatus(null);
    setSavedAt(null);
    setSaveStatus('');

    setStep(1);
  }, []);

  const resetAll = useCallback(() => {
    if (!window.confirm('Limpar toda a OS e começar do zero?')) return;
    novaOrdem();
  }, [novaOrdem]);

  // ── Derived state ─────────────────────────────────────────────────────────

  const stats     = getChecklistStats(selected, checklist, itensAdicionais);
  const critItems = getCritItems(selected, checklist, itensAdicionais);

  // ── Return ────────────────────────────────────────────────────────────────

  return {
    // Core OS
    step, stepDir, orderId, ordemStatus, setOrdemStatus, savedAt, saveStatus,
    cadastroInfo, setCadastroInfo,
    osHeader, setOsHeader,
    cliente,  setCliente,
    veiculo,  setVeiculo,
    tecnico,  setTecnico,
    assinaturaTecnico, setAssinaturaTecnico,
    saveError,
    photos,   setPhotos,
    newPhotos, setNewPhotos,
    lightbox, setLightbox,

    // Fotos obrigatórias da entrada
    fotosObrig,

    // Photos
    handlePhotos,
    removePhoto,
    addPhotoFromCamera,

    // Navigation
    goStep,

    // Checklist
    selected,
    checklist,
    itensAdicionais,
    stats,
    critItems,
    toggleSection,
    toggleAllSections,
    setChecklistStatus,
    setChecklistObs,
    addChecklistItem,
    removeChecklistItem,

    // Partes / Trocar
    trocaSet,
    tabelaPecas,
    toggleTroca,
    updateTabelaPeca,
    addTabelaPecaManual,
    removeTabelaPeca,

    // Actions
    saveOrder,
    loadOrder,
    novaOrdem,
    resetAll,
    buildPayload,
  };
}