import { useEffect, useRef, useState } from "react";
import { useResponsive } from "./ui";
import { AppTopBar } from "./AppTopBar";
import type { SaveStatus } from "../types";
import "../styles/topbar.css";

interface TopbarProps {
  saveStatus: SaveStatus;
  savedAt: string | null;
  /** Sem esta função não há "Limpar tudo" (fases depois do diagnóstico: a OS não se descarta por aqui). */
  onReset?: () => void;
  /** Sem esta função o botão "Gerar PDF" não aparece (ex.: Diagnóstico). */
  onExportPDF?: () => void;
  /** Logo → visão geral (sai do checklist). */
  onBackToStart?: () => void;
  /** Botão "Voltar" da barra mobile: volta UMA etapa do checklist atual. */
  onBackStep?: () => void;
  /** Para onde o "Voltar" leva (leitor de tela) — muda na primeira etapa. */
  backAriaLabel?: string;
}

export function Topbar({
  saveStatus,
  savedAt,
  onReset,
  onExportPDF,
  onBackToStart,
  onBackStep,
  backAriaLabel,
}: TopbarProps) {
  const { isDesktop, isMobile } = useResponsive();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fecha o menu "⋯" ao tocar fora ou apertar Esc
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const saveIndicatorClass = [
    "topbar-status",
    saveStatus ? `topbar-status--${saveStatus}` : undefined,
    isDesktop ? "topbar-status--desktop" : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const logoContent = (
    <>
      <div className="topbar__logo-mark" />

      <img
        src="/Logorevisavermelha.svg"
        alt="RevisaCar"
        width="70"
        height="70"
        loading="eager"
        {...{ fetchpriority: 'high' }}
      />
      <div>
        <div className="topbar__title">
          Revisa<span>Car</span>
        </div>
        <div className="topbar__subtitle">Inspeção Veicular</div>
      </div>
    </>
  );

  const Logo = onBackToStart ? (
    <button
      type="button"
      className="topbar__logo topbar__logo--clickable"
      onClick={onBackToStart}
      title="Voltar para o painel"
      aria-label="Voltar para o painel"
    >
      {/* Seta visível: antes o único sinal de que o logo voltava ao painel era o hover. */}
      <span className="topbar__voltar" aria-hidden="true">
        <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>
      </span>
      {logoContent}
    </button>
  ) : (
    <div className="topbar__logo">{logoContent}</div>
  );

  const SaveIndicator = (
    <div className={saveIndicatorClass} role="status" aria-live="polite">
      {saveStatus === "saving" && (
        <>
          <svg width={11} height={11} viewBox="0 0 11 11" className="topbar-icon-spin">
            <circle
              cx={5.5}
              cy={5.5}
              r={4}
              fill="none"
              stroke="var(--color-ghost)"
              strokeWidth={1.5}
              strokeDasharray="6 6"
            />
          </svg>
          <span>salvando...</span>
        </>
      )}
      {saveStatus === "saved" && (
        <>
          <svg
            width={11}
            height={11}
            viewBox="0 0 11 11"
            fill="none"
            stroke="var(--color-ok)"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="1.5,5.5 4,8 9,2.5" />
          </svg>
          <span>salvo às {savedAt}</span>
        </>
      )}
      {saveStatus === "error" && (
        <>
          <svg
            width={11}
            height={11}
            viewBox="0 0 11 11"
            fill="none"
            stroke="var(--color-crit)"
            strokeWidth={1.5}
            strokeLinecap="round"
          >
            <circle cx={5.5} cy={5.5} r={4} />
            <line x1="5.5" y1="3.5" x2="5.5" y2="5.8" />
            <circle cx="5.5" cy="7.5" r="0.5" fill="var(--color-crit)" stroke="none" />
          </svg>
          <span>Não foi possível salvar. Verifique a internet e tente de novo.</span>
        </>
      )}
    </div>
  );

  const buttonClass = (accent = false, small = false) => [
    "topbar-button",
    accent ? "topbar-button--accent" : undefined,
    small ? "topbar-button--small" : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  if (isDesktop) {
    return (
      <nav className="topbar topbar--desktop topbar-glass">
        <div className="topbar__inner">
          {Logo}
          <div className="topbar__actions">
            {SaveIndicator}
            {onReset && (
              <button className={buttonClass()} onClick={onReset}>
                Limpar tudo
              </button>
            )}
            {onExportPDF && (
              <button className={buttonClass(true)} onClick={onExportPDF}>
                <svg
                  width={11}
                  height={11}
                  viewBox="0 0 11 11"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                >
                  <path d="M5.5 1v6.5M3 5l2.5 2.5L8 5M1 9.5h9" />
                </svg>
                Gerar PDF
              </button>
            )}
          </div>
        </div>
      </nav>
    );
  }

  const pdfIcon = (
    <svg
      width={14}
      height={14}
      viewBox="0 0 11 11"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5.5 1v6.5M3 5l2.5 2.5L8 5M1 9.5h9" />
    </svg>
  );

  // Compacto (celular/tablet): barra global — logo só com o símbolo, centralizada,
  // levando à visão geral; "Voltar" à esquerda volta uma etapa. A ação principal
  // (PDF) fica visível; a destrutiva (Limpar tudo) vai para o menu "⋯".
  return (
    <AppTopBar
      className="topbar topbar--mobile topbar-glass"
      onLogoClick={onBackToStart}
      onBack={onBackStep ?? onBackToStart}
      backAriaLabel={backAriaLabel}
      end={
        <>
          {onExportPDF && (
            <button
              type="button"
              className={buttonClass(true)}
              onClick={onExportPDF}
              aria-label="Gerar PDF"
            >
              {pdfIcon}
              {isMobile ? "PDF" : "Gerar PDF"}
             
            </button>
          )}
          {onReset && (
          <div className="topbar-menu" ref={menuRef}>
            
            <button
              type="button"
              className="topbar-icon-btn"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Mais ações"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <svg width={18} height={18} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                <circle cx={4} cy={9} r={1.5} /><circle cx={9} cy={9} r={1.5} /><circle cx={14} cy={9} r={1.5} />
              </svg>
            </button>
            {menuOpen && (
              <div className="topbar-menu__panel" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="topbar-menu__item topbar-menu__item--danger"
                  onClick={() => { setMenuOpen(false); onReset(); }}
                >
                  Limpar tudo
                </button>
                
              </div>
            )}
          </div>
          )}
        </>
      }
   
    />
  );
}
