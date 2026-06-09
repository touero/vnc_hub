import { buildVncProxyUrl, serviceEndpoint } from '../lib/url';
import type { NovncService } from '../types/novnc';

type ViewerToolbarProps = {
  service: NovncService;
  onReload: () => void;
  onDisconnect: () => void;
};

export function ViewerToolbar({ service, onReload, onDisconnect }: ViewerToolbarProps) {
  const endpoint = serviceEndpoint(service);
  const copyEndpoint = async () => {
    await navigator.clipboard.writeText(service.type === 'novnc' ? service.url : endpoint);
  };
  const copyProxyUrl = async () => {
    if (service.type === 'vnc') await navigator.clipboard.writeText(buildVncProxyUrl(service));
  };

  return (
    <div className="viewer-toolbar">
      <div className="viewer-title">
        <strong>{service.name}</strong>
      </div>
      <div className="toolbar-actions">
        <button className="danger-button" type="button" onClick={onDisconnect}>Disconnect</button>
        <button className="ghost-button" type="button" onClick={onReload}>Refresh</button>
        <button className="ghost-button" type="button" onClick={copyEndpoint}>Copy Address</button>
        {service.type === 'vnc' ? (
          <button className="ghost-button" type="button" onClick={copyProxyUrl}>Copy Proxy WS</button>
        ) : (
          <a className="ghost-link" href={service.url} target="_blank" rel="noreferrer">Open in New Window</a>
        )}
      </div>
    </div>
  );
}
