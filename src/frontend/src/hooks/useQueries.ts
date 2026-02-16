import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';

export function usePing() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['ping'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.ping();
    },
    enabled: !!actor && !isFetching,
    retry: 2,
    staleTime: 30000
  });
}
