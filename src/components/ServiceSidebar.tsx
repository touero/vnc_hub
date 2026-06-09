import type { NovncService } from '../types/novnc';
import { ServiceList } from './ServiceList';

type ServiceSidebarProps = {
  services: NovncService[];
  selectedServiceId: string | null;
  onAdd: () => void;
  onSelect: (serviceId: string) => void;
  onManage: () => void;
};

export function ServiceSidebar(props: ServiceSidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <h2>Services</h2>
          <p>{props.services.length} {props.services.length === 1 ? 'service' : 'services'}</p>
        </div>
        <button className="primary-button" type="button" onClick={props.onAdd}>+ Add</button>
      </div>
      <ServiceList
        services={props.services}
        selectedServiceId={props.selectedServiceId}
        onSelect={props.onSelect}
      />
      <div className="sidebar-footer">
        <div className="manage-row">
          <button className="ghost-button manage-button" type="button" onClick={props.onManage}>Manage</button>
        </div>
        <p>Service settings are saved locally in this browser.</p>
      </div>
    </aside>
  );
}
