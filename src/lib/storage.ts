import type { NovncService } from '../types/novnc';

export const STORAGE_KEY = 'novnc-services';

type LegacyService = {
  id: string;
  name: string;
  url: string;
  description?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  type?: never;
};

function isBaseService(value: Partial<NovncService>): boolean {
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

function isService(value: unknown): value is NovncService {
  if (!value || typeof value !== 'object') return false;
  const service = value as Partial<NovncService>;
  if (!isBaseService(service)) return false;
  if (service.type === 'novnc') return typeof service.url === 'string';
  if (service.type === 'vnc') return typeof service.host === 'string' && typeof service.port === 'number';
  return false;
}

function migrateLegacy(value: LegacyService): NovncService {
  return { ...value, type: 'novnc' };
}

export function loadServices(): NovncService[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        if (isService(item)) return item;
        const legacy = item as Partial<LegacyService>;
        if (
          typeof legacy.id === 'string' &&
          typeof legacy.name === 'string' &&
          typeof legacy.url === 'string' &&
          typeof legacy.createdAt === 'string' &&
          typeof legacy.updatedAt === 'string'
        ) {
          return migrateLegacy(legacy as LegacyService);
        }
        return null;
      })
      .filter((item): item is NovncService => item !== null);
  } catch {
    return [];
  }
}

export function saveServices(services: NovncService[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
}
