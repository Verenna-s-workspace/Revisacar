import { useEffect } from 'react';
import { tokens } from '../constants';

interface LightboxProps { src: string | null; onClose: () => void; }

export function Lightbox({ src, onClose }: LightboxProps) {
   // Close on Escape key
  useEffect(() => {
    if (!src) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [src, onClose]);


  if (!src) return null;
  return (
    <div
      onClick={onClose}
      style={{
        display: 'flex',
        position: 'fixed', inset: 0,
        background: 'rgba(26,26,26,0.88)',
        zIndex: 'var(--z-modal)' as unknown as number,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,           // breathing room on small screens
        animation: 'fadeIn 0.18s ease forwards',
        backdropFilter: 'blur(6px)',
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: 'max(16px, env(safe-area-inset-top))', right: 16,
          background: 'rgba(255,255,255,0.16)',
          border: '1px solid rgba(255,255,255,0.28)',
          color: '#fff',
          width: 44, height: 44,
          cursor: 'pointer',
          fontFamily: tokens.fontSans,
          fontSize: '1.5rem',
          lineHeight: 1,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: tokens.radius.md,
        }}
        aria-label="Fechar"
      >
        ×
      </button>
      <img
        src={src}
        alt="Pré-visualização"
        style={{
          maxWidth: '100%', maxHeight: '90dvh',   // dvh: acompanha a barra de endereço do mobile
          display: 'block',
          borderRadius: tokens.radius.lg,
          boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
          animation: 'scaleIn 0.22s cubic-bezier(0.34,1.56,0.64,1) forwards',
        }}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
