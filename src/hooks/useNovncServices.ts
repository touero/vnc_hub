import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadServices, saveServices } from '../lib/storage';
import type { NovncService, NovncServiceInput } from '../types/novnc';

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeInput(input: NovncServiceInput, now: string, id = createId()): NovncService {
  const common = {
    id,
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    tags: input.tags?.map((tag) => tag.trim()).filter(Boolean) ?? [],
    createdAt: now,
    updatedAt: now,
  };

  if (input.type === 'novnc') {
    return {
      ...common,
      type: 'novnc',
      url: input.url.trim(),
    };
  }

  return {
    ...common,
    type: 'vnc',
    host: input.host.trim(),
    port: input.port,
    password: input.password?.trim() || undefined,
  };
}

export function useNovncServices() {
  const [services, setServices] = useState<NovncService[]>(() => loadServices());
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  useEffect(() => {
    saveServices(services);
  }, [services]);

  useEffect(() => {
    if (selectedServiceId && !services.some((service) => service.id === selectedServiceId)) {
      setSelectedServiceId(null);
    }
  }, [selectedServiceId, services]);

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? null,
    [selectedServiceId, services],
  );

  const addService = useCallback((input: NovncServiceInput) => {
    const service = normalizeInput(input, new Date().toISOString());
    setServices((current) => [service, ...current]);
    setSelectedServiceId(service.id);
  }, []);

  const updateService = useCallback((id: string, input: NovncServiceInput) => {
    setServices((current) =>
      current.map((service) => {
        if (service.id !== id) return service;
        return {
          ...normalizeInput(input, service.createdAt, service.id),
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  }, []);

  const deleteService = useCallback((id: string) => {
    setServices((current) => current.filter((service) => service.id !== id));
    setSelectedServiceId((current) => (current === id ? null : current));
  }, []);

  return {
    services,
    selectedService,
    selectedServiceId,
    setSelectedServiceId,
    addService,
    updateService,
    deleteService,
  };
}
