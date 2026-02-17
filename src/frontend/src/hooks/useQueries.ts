import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile } from '@/backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Dashboard queries
export function useGetOpenServiceOrdersCount() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['openOrdersCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getOpenServiceOrdersCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCurrentMonthRevenue() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['currentMonthRevenue'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCurrentMonthRevenue();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDevicesWaitingForPartsCount() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['waitingForPartsCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getDevicesWaitingForPartsCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCompletedServiceOrdersCount() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['completedOrdersCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCompletedServiceOrdersCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMonthlyRevenueChart() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[bigint, bigint]>>({
    queryKey: ['monthlyRevenueChart'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMonthlyRevenueChart();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLowStockInventory() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['lowStockInventory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLowStockInventory();
    },
    enabled: !!actor && !isFetching,
  });
}
