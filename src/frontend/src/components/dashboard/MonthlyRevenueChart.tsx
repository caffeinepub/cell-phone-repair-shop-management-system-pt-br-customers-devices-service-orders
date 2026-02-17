import { Card } from '@/components/ui/card';

interface MonthlyRevenueChartProps {
  data: Array<[bigint, bigint]>;
}

export function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        Sem dados disponíveis
      </div>
    );
  }

  const maxValue = Math.max(...data.map(([_, value]) => Number(value)));
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  return (
    <div className="h-64 flex items-end justify-between gap-2 px-4">
      {data.map(([month, value]) => {
        const height = maxValue > 0 ? (Number(value) / maxValue) * 100 : 0;
        const monthIndex = Number(month) - 1;
        
        return (
          <div key={month.toString()} className="flex-1 flex flex-col items-center gap-2">
            <div className="w-full bg-primary rounded-t" style={{ height: `${height}%`, minHeight: '4px' }} />
            <span className="text-xs text-muted-foreground">{months[monthIndex] || month.toString()}</span>
          </div>
        );
      })}
    </div>
  );
}
