import { FormEvent, useEffect, useMemo, useState } from 'react';
import { isValidHost, isValidHttpUrl, isValidPort } from '../lib/url';
import type { NovncService, NovncServiceInput } from '../types/novnc';

type ServiceFormDialogProps = {
  open: boolean;
  editingService: NovncService | null;
  services: NovncService[];
  onClose: () => void;
  onSubmit: (input: NovncServiceInput) => void;
};

type ServiceType = NovncServiceInput['type'];

export function ServiceFormDialog({
  open,
  editingService,
  services,
  onClose,
  onSubmit,
}: ServiceFormDialogProps) {
  const [type, setType] = useState<ServiceType>('novnc');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('5900');
  const [password, setPassword] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setType(editingService?.type ?? 'novnc');
    setName(editingService?.name ?? '');
    setUrl(editingService?.type === 'novnc' ? editingService.url : '');
    setHost(editingService?.type === 'vnc' ? editingService.host : '');
    setPort(editingService?.type === 'vnc' ? String(editingService.port) : '5900');
    setPassword(editingService?.type === 'vnc' ? editingService.password ?? '' : '');
    setDescription(editingService?.description ?? '');
    setTagsText(editingService?.tags?.join(', ') ?? '');
    setSubmitted(false);
  }, [editingService, open]);

  const parsedTags = useMemo(
    () => tagsText.split(',').map((tag) => tag.trim()).filter(Boolean),
    [tagsText],
  );

  const numericPort = Number(port);
  const duplicateName = services.some(
    (service) => service.name.trim() === name.trim() && service.id !== editingService?.id,
  );
  const nameError = submitted && !name.trim() ? 'Service name is required.' : '';
  const urlError = submitted && type === 'novnc' && !isValidHttpUrl(url) ? 'Enter a valid http/https noVNC URL.' : '';
  const hostError = submitted && type === 'vnc' && !isValidHost(host) ? 'Enter a valid VNC host or IP address.' : '';
  const portError = submitted && type === 'vnc' && !isValidPort(numericPort) ? 'Port must be an integer from 1 to 65535.' : '';

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (!name.trim()) return;

    if (type === 'novnc') {
      if (!isValidHttpUrl(url)) return;
      onSubmit({ type, name, url, description, tags: parsedTags });
      return;
    }

    if (!isValidHost(host) || !isValidPort(numericPort)) return;
    onSubmit({ type, name, host, port: numericPort, password, description, tags: parsedTags });
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow">{editingService ? 'Edit' : 'Add'}</p>
            <h2 id="service-dialog-title">{editingService ? 'Edit Service' : 'Add Service'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}>×</button>
        </div>
        <form className="service-form" onSubmit={handleSubmit} noValidate>
          <div className="type-toggle" role="radiogroup" aria-label="Service type">
            <button
              className={type === 'novnc' ? 'active' : ''}
              type="button"
              role="radio"
              aria-checked={type === 'novnc'}
              onClick={() => setType('novnc')}
            >
              Existing noVNC URL
            </button>
            <button
              className={type === 'vnc' ? 'active' : ''}
              type="button"
              role="radio"
              aria-checked={type === 'vnc'}
              onClick={() => setType('vnc')}
            >
              VNC Host/Port
            </button>
          </div>

          <label>
            Service Name <span>*</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Example: Lab Desktop 01"
              autoFocus
            />
            {nameError ? <em>{nameError}</em> : null}
            {duplicateName ? <small>A service with this name already exists. You can save it, but a unique name is recommended.</small> : null}
          </label>

          {type === 'novnc' ? (
            <label>
              noVNC URL <span>*</span>
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="http://127.0.0.1:6080/vnc.html?host=127.0.0.1&port=5901"
              />
              {urlError ? <em>{urlError}</em> : null}
            </label>
          ) : (
            <div className="vnc-fields">
              <label>
                VNC Host / IP <span>*</span>
                <input
                  value={host}
                  onChange={(event) => setHost(event.target.value)}
                  placeholder="Example: 192.168.1.20 or vnc.example.com"
                />
                {hostError ? <em>{hostError}</em> : null}
              </label>
              <label>
                VNC Port <span>*</span>
                <input
                  value={port}
                  inputMode="numeric"
                  onChange={(event) => setPort(event.target.value)}
                  placeholder="5900"
                />
                {portError ? <em>{portError}</em> : null}
              </label>
              <label className="full-span">
                VNC Password
                <input
                  value={password}
                  type="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Optional: used by the noVNC RFB client in this browser"
                />
                <small>The password is saved with the service in localStorage. Leave it blank if this is a concern.</small>
              </label>
            </div>
          )}

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional: purpose, owner, location, or notes"
              rows={3}
            />
          </label>
          <label>
            Tags
            <input
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="Example: production, browser, GPU"
            />
            <small>Separate multiple tags with commas.</small>
          </label>
          <p className="security-note in-dialog">Service settings are saved locally in this browser. Avoid saving public links with sensitive passwords. Direct VNC mode requires this project's Node proxy.</p>
          <div className="dialog-actions">
            <button className="ghost-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit">Save Service</button>
          </div>
        </form>
      </section>
    </div>
  );
}
