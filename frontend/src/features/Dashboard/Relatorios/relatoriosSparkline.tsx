import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

/** Mini gráfico de área dos KPIs; `classe` é a classe CSS da tela (rel-kpi__spark ou relm-kpi__spark). */
export function Sparkline({ dados, oculto, classe }: { dados: number[]; oculto: boolean; classe: string }) {
  const serie = dados.map((valor, indice) => ({ indice, valor }));
  const maximo = Math.max(...dados, 1);

  return (
    <div className={`${classe}${oculto ? ' privacidade-blur' : ''}`} aria-hidden={oculto || undefined}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={serie} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="indice" hide />
          <YAxis hide domain={[0, maximo]} />
          <Area
            type="monotone"
            dataKey="valor"
            stroke="var(--rel-serie-atual)"
            strokeWidth={1.75}
            fill="var(--rel-serie-atual)"
            fillOpacity={0.12}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
