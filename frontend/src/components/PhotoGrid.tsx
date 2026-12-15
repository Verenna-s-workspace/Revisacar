import { tokens } from '../constants';
import { useResponsive } from '../hooks/useResponsive';

interface Photo { src: string; name: string; }

interface PhotoGridProps {
  photos: Photo[];
  handlePhotos: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (i: number) => void;
  onPreview: (src: string) => void;
}

export function PhotoGrid({ photos, handlePhotos, onRemove, onPreview }: PhotoGridProps) {
    const { isMobile } = useResponsive();
  // Slightly larger thumb on desktop, compact on mobile
  const thumbSize = isMobile ? 72 : 88;
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
         {/* Upload trigger */}
        <label
          style={{
            width: thumbSize, height: thumbSize,
            border: `1.5px dashed ${tokens.color.borderMd}`,
            background: tokens.color.bgAlt,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            borderRadius: tokens.radius.md,
            flexShrink: 0,
            transition: tokens.transition.base,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = tokens.color.ferrari;
            (e.currentTarget as HTMLElement).style.background  = tokens.color.ferrariMid;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = tokens.color.borderMd;
            (e.currentTarget as HTMLElement).style.background  = tokens.color.bgAlt;
          }}
        >
          <svg width={18} height={18} viewBox="0 0 18 18" fill="none" stroke={tokens.color.muted} strokeWidth={1.4} strokeLinecap="round">
            <rect x={1.5} y={4} width={15} height={11} rx={2} />
            <circle cx={9} cy={9.5} r={2.8} />
            <path d="M6 4l1.2-2h3.6L12 4" />
          </svg>
          <span style={{
            fontFamily: tokens.fontSans,
            fontSize: '0.75rem',
            fontWeight: 600,
            color: tokens.color.subtle,
          }}>
            Foto
          </span>
          <input type="file" accept="image/*" multiple onChange={handlePhotos} style={{ display: 'none' }} />
        </label>
        {/* Thumbnails */}
        {photos.map((photo, i) => (
          <div
            key={i}
            style={{
              width: thumbSize, height: thumbSize,
              overflow: 'hidden',
              position: 'relative',
              borderRadius: tokens.radius.md,
              flexShrink: 0,
              border: `1px solid ${tokens.color.border}`,
            }}
          >
            <img
              src={photo.src}
              alt={photo.name}
              onClick={() => onPreview(photo.src)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
            />
            <button
              type="button"
              className="tap-area"
              onClick={() => onRemove(i)}
              style={{
                position: 'absolute', top: 4, right: 4,
                width: 24, height: 24,
                background: 'rgba(255,255,255,0.9)',
                color: tokens.color.textSecond,
                border: `1px solid ${tokens.color.border}`,
                cursor: 'pointer',
                fontSize: 9,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '50%',
                backdropFilter: 'blur(4px)',
                boxShadow: tokens.shadow.xs,
              }}
              aria-label={`Remover foto ${photo.name}`}
            >
              <svg width={8} height={8} viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <line x1="1" y1="1" x2="7" y2="7" /><line x1="7" y1="1" x2="1" y2="7" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <p style={{ fontFamily: tokens.fontSans, fontSize: '0.75rem', color: tokens.color.subtle, marginTop: 10 }}>
        {photos.length === 0
          ? 'Nenhuma foto adicionada'
          : `${photos.length} foto${photos.length > 1 ? 's' : ''} adicionada${photos.length > 1 ? 's' : ''}`}
      </p>
    </>
  );
}
