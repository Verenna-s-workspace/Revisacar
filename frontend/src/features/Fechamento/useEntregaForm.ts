import { useEffect, useState } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import type { useFechamento } from '../../hooks/useFechamento';
import { useConfirm } from '../../components/system';
import { hojeISO } from '../../utils/campos_checklist';
import { horaAgora, validarEntrega } from '../../utils/fechamento_os';

/**
 * Formulário da entrega do veículo. Os dados de saída que antes ficavam na Entrada (km, data, hora) são só um
 * pré-preenchimento; o que vale é o que o servidor guarda em POST /entrega. O parecer continua em
 * `tecnico.parecer_geral` e é salvo junto com a OS antes de registrar a entrega.
 */
export function useEntregaForm(os: ReturnType<typeof useOrdemServico>, fech: ReturnType<typeof useFechamento>) {
  const pedirConfirmacao = useConfirm();
  const { tecnico, setTecnico, osHeader } = os;
  const [km, setKm] = useState(tecnico.km_saida || '');
  const [data, setData] = useState(tecnico.data_saida || hojeISO());
  const [hora, setHora] = useState(tecnico.hora_saida || horaAgora());
  const [mostrarErros, setMostrarErros] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Se a OS ainda estava carregando quando a tela abriu, completa os campos vazios com o que chegou.
  useEffect(() => {
    setKm((v) => v || tecnico.km_saida || '');
    setData((v) => v || tecnico.data_saida || hojeISO());
    setHora((v) => v || tecnico.hora_saida || horaAgora());
  }, [tecnico.km_saida, tecnico.data_saida, tecnico.hora_saida]);

  const erros = validarEntrega({ data, hora, km }, osHeader.os_date || undefined, osHeader.os_km);
  const valido = Object.keys(erros).length === 0;
  const ocupado = salvando || fech.acao === 'entregando';

  const enviar = async (): Promise<boolean> => {
    setErro(null);
    if (!valido) { setMostrarErros(true); return false; }
    setSalvando(true);
    try {
      if (tecnico.parecer_geral.trim() && !(await os.saveOrder())) {
        setErro('Não foi possível salvar o parecer. Tente de novo.');
        return false;
      }
      let r = await fech.registrarEntrega({ data, hora, kmSaida: km, confirmarSaldoAberto: false });
      if (!r.ok && r.saldoAberto) {
        const ok = await pedirConfirmacao({
          title: 'Entregar com saldo em aberto?',
          description: 'Ainda há saldo a receber nesta OS. Confirme para registrar a entrega mesmo assim.',
          confirmLabel: 'Entregar mesmo assim',
        });
        if (!ok) return false;
        r = await fech.registrarEntrega({ data, hora, kmSaida: km, confirmarSaldoAberto: true });
      }
      if (!r.ok) { setErro(r.erro ?? 'Não foi possível registrar a entrega.'); return false; }
      return true;
    } finally {
      setSalvando(false);
    }
  };

  return {
    km, setKm, data, setData, hora, setHora, parecer: tecnico.parecer_geral,
    setParecer: (v: string) => setTecnico((p) => ({ ...p, parecer_geral: v })),
    erros: mostrarErros ? erros : {}, erro, valido, ocupado, enviar,
  };
}

export type FormularioEntrega = ReturnType<typeof useEntregaForm>;
