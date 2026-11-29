import { useState } from 'react';
import { Button } from '../../components/system';
import { AvisoOS } from '../../components/os';
import { api } from '../../utils/api';
import { mensagemDoErro } from '../../utils/api_erro';
import { scriptDeAvisadoAusente } from '../../utils/cliente_avisado';
import { linkWhatsApp } from '../../utils/orcamento_link_utils';
import { mensagemCarroPronto } from '../../utils/fechamento_os';

interface Props {
  ordemId: string;
  clienteNome?: string;
  clienteTel?: string;
  veiculo?: string;
  /** ordens.editar ou ordens.criar: sem isso não dá para marcar. */
  podeMarcar: boolean;
}

/** "Avisar cliente: carro pronto" — abre o WhatsApp com a mensagem e marca o cliente como avisado (api.marcarClienteAvisado). */
export function AvisarCliente({ ordemId, clienteNome, clienteTel, veiculo, podeMarcar }: Props) {
  const [avisado, setAvisado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const avisar = async () => {
    // Abre antes de qualquer chamada assíncrona para o navegador não bloquear a janela.
    window.open(linkWhatsApp(clienteTel, mensagemCarroPronto({ cliente: clienteNome, veiculo })), '_blank', 'noopener,noreferrer');
    setOcupado(true);
    setErro(null);
    try {
      await api.marcarClienteAvisado(ordemId, true);
      setAvisado(true);
    } catch (e) {
      setErro(scriptDeAvisadoAusente(e)
        ? 'A mensagem foi aberta, mas o sistema ainda não consegue guardar que o cliente foi avisado.'
        : mensagemDoErro(e, 'Não foi possível marcar o cliente como avisado.'));
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <Button variant="secondary" disabled={!podeMarcar || ocupado || avisado} loading={ocupado} onClick={() => void avisar()}>
        {avisado ? 'Cliente avisado' : 'Avisar cliente: carro pronto'}
      </Button>
      {erro && <AvisoOS tom="warn">{erro}</AvisoOS>}
    </>
  );
}
