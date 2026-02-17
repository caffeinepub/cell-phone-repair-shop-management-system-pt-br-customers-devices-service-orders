import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { FinanceEntry, DailyFinanceReport } from '@/backend';

export function useGetAllFinances() {
  const { actor, isFetching } = useActor();

  return useQuery<FinanceEntry[]>({
    queryKey: ['finances'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFinances();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveFinanceEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: FinanceEntry) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveFinanceEntry(entry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finances'] });
      queryClient.invalidateQueries({ queryKey: ['currentMonthRevenue'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyRevenueChart'] });
    },
  });
}

export function useGetDailyFinanceReport(day: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<DailyFinanceReport>({
    queryKey: ['dailyFinanceReport', day?.toString()],
    queryFn: async () => {
      if (!actor || day === null) {
        return {
          totalIncomes: BigInt(0),
          totalExpenses: BigInt(0),
          totalPix: BigInt(0),
          totalCard: BigInt(0),
          totalCash: BigInt(0),
          totalTransfer: BigInt(0),
        };
      }
      return actor.getDailyFinanceReport(day);
    },
    enabled: !!actor && !isFetching && day !== null,
  });
}
