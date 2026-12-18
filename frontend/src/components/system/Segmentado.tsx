import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import './system.css';

export interface SegmentadoOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** Só no modo "tabs": id do botão (para o `aria-labelledby` do painel). */
  id?: string;
  /** Só no modo "tabs": id do painel que a aba controla. */
  controls?: string;
  disabled?: boolean;
}

export interface SegmentadoProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentadoOption<T>[];
  /** Nome do grupo para leitor de tela (obrigatório). */
  ariaLabel: string;
  /** radio = escolhe um valor (padrão, `radiogroup`) · tabs = troca de seção com painel (`tablist`). */
  mode?: 'radio' | 'tabs';
  /** md = 36px (desktop, padrão) · lg = 44px (celular). */
  size?: 'md' | 'lg';
  /** Ocupa a largura toda e divide por igual. */
  block?: boolean;
  className?: string;
}

/**
 * Controle segmentado: botões em grupo em que só um fica ativo (Dia | Semana | Mês, Todos | Só os meus, abas).
 * Altura 36 no desktop e 44 no celular (size="lg") · raio 6 · texto 13/16.
 * Teclado: setas e Home/End movem a seleção; só o item ativo entra na ordem do Tab.
 * Cores de cada tela por `className`, por cima.
 */
export function Segmentado<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  mode = 'radio',
  size = 'md',
  block,
  className = '',
}: SegmentadoProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = mode === 'tabs';
  const ativo = options.findIndex(o => o.value === value);

  const irPara = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    refs.current[i]?.focus();
  };

  const proximo = (de: number, passo: 1 | -1) => {
    for (let k = 1; k <= options.length; k++) {
      const i = (de + passo * k + options.length * k) % options.length;
      if (!options[i].disabled) return i;
    }
    return de;
  };

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let alvo = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') alvo = proximo(i, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') alvo = proximo(i, -1);
    else if (e.key === 'Home') alvo = proximo(-1, 1);
    else if (e.key === 'End') alvo = proximo(options.length, -1);
    if (alvo < 0) return;
    e.preventDefault();
    irPara(alvo);
  };

  const classes = ['sys-seg', size === 'lg' ? 'sys-seg--lg' : '', block ? 'sys-seg--block' : '', className].filter(Boolean).join(' ');

  return (
    <div className={classes} role={tabs ? 'tablist' : 'radiogroup'} aria-label={ariaLabel}>
      {options.map((o, i) => {
        const marcado = i === ativo;
        // Se nenhum valor bate, o primeiro habilitado recebe o foco do Tab.
        const noTab = marcado || (ativo < 0 && i === options.findIndex(x => !x.disabled));
        return (
          <button
            key={o.value}
            ref={el => {
              refs.current[i] = el;
            }}
            type="button"
            role={tabs ? 'tab' : 'radio'}
            id={tabs ? o.id : undefined}
            aria-selected={tabs ? marcado : undefined}
            aria-checked={tabs ? undefined : marcado}
            aria-controls={tabs ? o.controls : undefined}
            tabIndex={noTab ? 0 : -1}
            disabled={o.disabled}
            className={`sys-seg__item${marcado ? ' is-selected' : ''}`}
            onClick={() => onChange(o.value)}
            onKeyDown={e => aoTeclar(e, i)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
