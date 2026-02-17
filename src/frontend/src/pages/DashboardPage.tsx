import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  useGetOpenServiceOrdersCount,
  useGetCurrentMonthRevenue,
  useGetDevicesWaitingForPartsCount,
  useGetCompletedServiceOrdersCount,
  useGetMonthlyRevenueChart,
  useGetLowStockInventory,
} from '@/hooks/useQueries';
import { ClipboardList, DollarSign, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { MonthlyRevenueChart } from '@/components/dashboard/MonthlyRevenueChart';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { data: openOrders, isLoading: loadingOpen } = useGetOpenServiceOrdersCount();
  const { data: revenue, isLoading: loadingRevenue } = useGetCurrentMonthRevenue();
  const { data: waitingParts, isLoading: loadingWaiting } = useGetDevicesWaitingForPartsCount();
  const { data: completed, isLoading: loadingCompleted } = useGetCompletedServiceOrdersCount();
  const { data: chartData, isLoading: loadingChart } = useGetMonthlyRevenueChart();
  const { data: lowStock, isLoading: loadingStock } = useGetLowStockInventory();

  const formatCurrency = (value: bigint) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(Number(value) / 100);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral do sistema</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ordens em Aberto</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingOpen ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{openOrders?.toString() || '0'}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento do Mês</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingRevenue ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <div className="text-2xl font-bold">{formatCurrency(revenue || BigInt(0))}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aguardando Peça</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingWaiting ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{waitingParts?.toString() || '0'}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ordens Finalizadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingCompleted ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{completed?.toString() || '0'}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts and Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Faturamento Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingChart ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <MonthlyRevenueChart data={chartData || []} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Estoque Baixo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingStock ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : lowStock && lowStock.length > 0 ? (
              <div className="space-y-2">
                {lowStock.map((part) => (
                  <Alert key={part.id} variant="destructive">
                    <AlertDescription className="flex items-center justify-between">
                      <span className="font-medium">{part.name}</span>
                      <Badge variant="destructive">
                        Qtd: {part.quantity.toString()}
                      </Badge>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhum item com estoque baixo
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
