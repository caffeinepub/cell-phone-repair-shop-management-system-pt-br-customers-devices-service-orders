import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Device, DeviceId } from '@/backend';

export function useGetAllDevices() {
  const { actor, isFetching } = useActor();

  return useQuery<Device[]>({
    queryKey: ['devices'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDevices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDevice(id: DeviceId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Device | null>({
    queryKey: ['device', id],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getDevice(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useSaveDevice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ deviceId, device }: { deviceId: DeviceId; device: Device }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveDevice(deviceId, device);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });
}
