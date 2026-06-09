import type { NovncService } from '../types/novnc';

type ServiceListProps = {
  services: NovncService[];
  selectedServiceId: string | null;
  onSelect: (serviceId: string) => void;
};

export function ServiceList({
  services,
  selectedServiceId,
  onSelect,
}: ServiceListProps) {
  if (services.length === 0) {
    return <div className="empty-list">No services yet. Add your first noVNC or VNC service.</div>;
  }

  return (
    <ul className="service-list">
      {services.map((service) => {
        const selected = service.id === selectedServiceId;
        return (
          <li key={service.id} className={`service-card ${selected ? 'selected' : ''}`}>
            <button
              className="service-main"
              type="button"
              onClick={() => onSelect(service.id)}
            >
              <span className="service-row">
                <span className="service-name">{service.name}</span>
                <span className={`type-pill ${service.type}`}>{service.type === 'novnc' ? 'noVNC' : 'VNC'}</span>
              </span>
              {service.tags && service.tags.length > 0 ? (
                <span className="tag-row">
                  {service.tags.slice(0, 3).map((tag) => (
                    <span className="tag" key={tag}>{tag}</span>
                  ))}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
