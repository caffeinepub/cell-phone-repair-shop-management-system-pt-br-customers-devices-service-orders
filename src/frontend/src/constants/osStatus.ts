export const OS_STATUSES = [
  'In analysis',
  'Waiting for parts',
  'In maintenance',
  'Ready',
  'Delivered',
  'Canceled',
] as const;

export type OSStatus = typeof OS_STATUSES[number];

export const OS_STATUS_LABELS: Record<OSStatus, string> = {
  'In analysis': 'Em análise',
  'Waiting for parts': 'Aguardando peça',
  'In maintenance': 'Em manutenção',
  'Ready': 'Pronto',
  'Delivered': 'Entregue',
  'Canceled': 'Cancelado',
};

export function isValidStatus(status: string): status is OSStatus {
  return OS_STATUSES.includes(status as OSStatus);
}

export function getStatusLabel(status: string): string {
  return OS_STATUS_LABELS[status as OSStatus] || status;
}
