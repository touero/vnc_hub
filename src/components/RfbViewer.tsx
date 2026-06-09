import { useEffect, useRef, useState } from 'react';
import RFB from '@novnc/novnc';
import { buildVncProxyUrl } from '../lib/url';
import type { VncDirectService } from '../types/novnc';

type RfbViewerProps = {
  service: VncDirectService;
  reloadKey: number;
};

type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error' | 'credentials';

export function RfbViewer({ service, reloadKey }: RfbViewerProps) {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const rfbRef = useRef<RFB | null>(null);
  const [state, setState] = useState<ConnectionState>('connecting');
  const [message, setMessage] = useState('Connecting to VNC...');
  const [runtimePassword, setRuntimePassword] = useState('');

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    target.innerHTML = '';
    setState('connecting');
    setMessage(`Connecting to ${service.host}:${service.port}...`);

    const credentials = service.password ? { password: service.password } : undefined;
    const rfb = new RFB(target, buildVncProxyUrl(service), {
      shared: true,
      credentials,
    });
    rfbRef.current = rfb;
    rfb.scaleViewport = true;
    rfb.resizeSession = false;
    rfb.clipViewport = false;
    rfb.focusOnClick = true;
    rfb.background = '#020617';

    const handleConnect = () => {
      setState('connected');
      setMessage('Connected');
      rfb.focus();
    };
    const handleDisconnect = (event: Event) => {
      const clean = (event as CustomEvent<{ clean?: boolean }>).detail?.clean;
      setState(clean ? 'disconnected' : 'error');
      setMessage(
        clean
          ? 'Disconnected'
          : `Unable to connect: the proxy or VNC service is unavailable. Check that the proxy is running and ${service.host}:${service.port} is reachable.`,
      );
    };
    const handleSecurityFailure = (event: Event) => {
      const detail = (event as CustomEvent<{ reason?: string }>).detail;
      setState('error');
      setMessage(detail?.reason ? `Unable to connect: ${detail.reason}` : 'Unable to connect: VNC security authentication failed. Check the password or authentication mode.');
    };
    const handleCredentialsRequired = () => {
      setState('credentials');
      setMessage('This VNC service requires a password for this connection.');
    };

    rfb.addEventListener('connect', handleConnect);
    rfb.addEventListener('disconnect', handleDisconnect);
    rfb.addEventListener('securityfailure', handleSecurityFailure);
    rfb.addEventListener('credentialsrequired', handleCredentialsRequired);

    return () => {
      rfb.removeEventListener('connect', handleConnect);
      rfb.removeEventListener('disconnect', handleDisconnect);
      rfb.removeEventListener('securityfailure', handleSecurityFailure);
      rfb.removeEventListener('credentialsrequired', handleCredentialsRequired);
      rfb.disconnect();
      rfbRef.current = null;
      target.innerHTML = '';
    };
  }, [service, reloadKey]);

  const submitPassword = () => {
    if (!rfbRef.current || !runtimePassword) return;
    rfbRef.current.sendCredentials({ password: runtimePassword });
    setState('connecting');
    setMessage('Password submitted. Continuing connection...');
  };

  return (
    <div className="rfb-wrap">
      {state !== 'connected' ? (
        <div className={`rfb-status ${state}`}>
          <strong>{message}</strong>
          {state === 'credentials' ? (
            <div className="credential-row">
              <input
                type="password"
                value={runtimePassword}
                onChange={(event) => setRuntimePassword(event.target.value)}
                placeholder="Enter VNC password"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submitPassword();
                }}
              />
              <button className="primary-button" type="button" onClick={submitPassword}>Connect</button>
            </div>
          ) : null}
        </div>
      ) : null}
      <div ref={targetRef} className="rfb-target" />
    </div>
  );
}
