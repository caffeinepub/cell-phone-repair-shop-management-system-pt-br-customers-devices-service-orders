import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Part, PartId } from '@/backend';

export function useGetAllParts() {
  const { actor, isFetching } = useActor();

  return useQuery<Part[]>({
    queryKey: ['parts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllParts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPart(id: PartId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Part | null>({
    queryKey: ['part', id],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getPart(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useSavePart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (part: Part) => {
      if (!actor) throw new Error('Actor not available');
      return actor.savePart(part);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['lowStockInventory'] });
    },
  });
}
