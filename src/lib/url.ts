import type { NovncService } from '../types/novnc';

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidHost(value: string): boolean {
  return /^[a-zA-Z0-9._:-]+$/.test(value.trim()) && value.trim().length > 0;
}

export function isValidPort(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 65535;
}

export function compactUrl(value: string, maxLength = 44): string {
  if (value.length <= maxLength) return value;
  const head = Math.max(12, Math.floor(maxLength * 0.55));
  const tail = Math.max(8, maxLength - head - 1);
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export function serviceEndpoint(service: NovncService): string {
  if (service.type === 'novnc') return service.url;
  return `${service.host}:${service.port}`;
}

export function buildVncProxyUrl(service: Extract<NovncService, { type: 'vnc' }>): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const params = new URLSearchParams({ host: service.host, port: String(service.port) });
  return `${protocol}//${window.location.host}/api/vnc-proxy?${params.toString()}`;
}
