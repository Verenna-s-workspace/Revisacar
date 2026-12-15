interface SkelProps { w?: string | number; h?: number; r?: number; }
export function Skeleton({ w = '100%', h = 16, r = 6 }: SkelProps) {
  return (
    <div
      className="skeleton"
      style={{ width: w, height: h, borderRadius: r, flexShrink: 0 }}
    />
  );
}
