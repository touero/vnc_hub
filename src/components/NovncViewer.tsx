import { useEffect, useState } from 'react';
import type { NovncService } from '../types/novnc';
import { RfbViewer } from './RfbViewer';
import { ViewerToolbar } from './ViewerToolbar';

type NovncViewerProps = {
  service: NovncService | null;
};

export function NovncViewer({ service }: NovncViewerProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [showFrameHint, setShowFrameHint] = useState(false);
  const [viewerConnected, setViewerConnected] = useState(true);

  useEffect(() => {
    setShowFrameHint(false);
    setViewerConnected(true);
    setReloadKey((key) => key + 1);
  }, [service?.id, service?.type]);

  if (!service) {
    return (
      <section className="viewer-panel empty-viewer">
        <div className="empty-state">
          <h2>Select a noVNC or VNC service</h2>
          <p>Add or select a service from the left panel to view the remote desktop here.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="viewer-panel">
      <ViewerToolbar
        service={service}
        onReload={() => {
          setShowFrameHint(false);
          setViewerConnected(true);
          setReloadKey((key) => key + 1);
        }}
        onDisconnect={() => setViewerConnected(false)}
      />
      {!viewerConnected ? (
        <div className="empty-state disconnected-state">
          <h2>Disconnected</h2>
          <p>Click “Refresh” in the top-right toolbar to reconnect this service.</p>
        </div>
      ) : service.type === 'novnc' ? (
        <>
          {showFrameHint ? (
            <div className="frame-hint">
              Unable to connect: the noVNC page failed to load. The service may be unavailable, unreachable, or blocked from iframe embedding.
            </div>
          ) : null}
          <iframe
            key={`${service.id}-${service.url}-${reloadKey}`}
            src={service.url}
            title={service.name}
            className="novnc-frame"
            onError={() => setShowFrameHint(true)}
          />
        </>
      ) : (
        <RfbViewer key={`${service.id}-${reloadKey}`} service={service} reloadKey={reloadKey} />
      )}
    </section>
  );
}
