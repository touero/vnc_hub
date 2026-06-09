import type { NovncService } from '../types/novnc';

type ServiceManagementDialogProps = {
  open: boolean;
  services: NovncService[];
  onClose: () => void;
  onAdd: () => void;
  onEdit: (service: NovncService) => void;
  onDelete: (service: NovncService) => void;
};

export function ServiceManagementDialog({
  open,
  services,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: ServiceManagementDialogProps) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="dialog management-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="management-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow">Management</p>
            <h2 id="management-dialog-title">Manage Services</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}>×</button>
        </div>
        <div className="management-body">
          {services.length === 0 ? (
            <div className="empty-list">No services to manage.</div>
          ) : (
            <ul className="management-list">
              {services.map((service) => (
                <li key={service.id} className="management-item">
                  <div className="management-service">
                    <span className="service-row">
                      <strong className="service-name">{service.name}</strong>
                      <span className={`type-pill ${service.type}`}>{service.type === 'novnc' ? 'noVNC' : 'VNC'}</span>
                    </span>
                    {service.description ? <p>{service.description}</p> : null}
                  </div>
                  <div className="management-actions">
                    <button className="ghost-button" type="button" onClick={() => onEdit(service)}>Edit</button>
                    <button className="danger-button" type="button" onClick={() => onDelete(service)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="dialog-actions management-footer">
          <button className="ghost-button" type="button" onClick={onClose}>Close</button>
          <button className="primary-button" type="button" onClick={onAdd}>Add Service</button>
        </div>
      </section>
    </div>
  );
}
