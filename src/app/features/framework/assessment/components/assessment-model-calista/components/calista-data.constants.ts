import { environment } from '../../../../../../../environments/environment';

export function getCategoriaBadgeClass(categoria?: string | null): string {
  switch (categoria) {
    case 'Alta': return 'badge-calista-alta';
    case 'Media': return 'badge-calista-media';
    case 'Baja': return 'badge-calista-baja';
    case 'Pendiente': return 'badge-calista-pendiente';
    default: return 'bg-secondary text-white';
  }
}

export function getPercentilWidth(score?: number | null): number {
  if (score === null || score === undefined) return 0;
  return Math.round(((Math.max(1, Math.min(7, score)) - 1) / (7 - 1)) * 100);
}

export function getFullImageUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${environment.apiUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}
