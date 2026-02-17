import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ServiceOrder, OrderId } from '@/backend';

export function useGetServiceOrder(id: OrderId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<ServiceOrder | null>({
    queryKey: ['serviceOrder', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getServiceOrder(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useSaveServiceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: ServiceOrder) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveServiceOrder(order);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceOrder'] });
      queryClient.invalidateQueries({ queryKey: ['openOrdersCount'] });
      queryClient.invalidateQueries({ queryKey: ['completedOrdersCount'] });
      queryClient.invalidateQueries({ queryKey: ['waitingForPartsCount'] });
      queryClient.invalidateQueries({ queryKey: ['lowStockInventory'] });
    },
  });
}
