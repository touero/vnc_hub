# VNC Hub

A frontend dashboard for centrally configuring, switching between, and viewing multiple existing noVNC / VNC services.

![VNC Hub preview](.preview/preview.png)

## Supported connection types

### 1. Existing noVNC URL

Use this mode when you already have a noVNC service. VNC Hub loads the existing noVNC page on the right side through an `iframe`.

Examples:

```text
http://127.0.0.1:6080/vnc.html?host=127.0.0.1&port=5901
https://example.com/novnc/vnc.html
```

### 2. Direct VNC host/port configuration

Use this mode when you only have a traditional VNC service. Browsers cannot connect directly to a TCP VNC port, so this project includes a Node.js WebSocket-to-TCP proxy:

```text
Browser noVNC RFB client
  ↓ WebSocket /api/vnc-proxy
VNC Hub Node proxy
  ↓ TCP
VNC Server host:port
```

In the UI, you can enter:

```text
VNC Host: 192.168.1.20
VNC Port: 5901
VNC Password: optional
```

The remote desktop can then be viewed directly in the right-side panel.

## Features

- Manage a service list from the left sidebar
- Supported service types:
  - Existing noVNC URL
  - VNC host/port
- View the currently selected remote desktop on the right
- Add, edit, and delete services
- Refresh the current viewer and copy connection addresses
- Open noVNC URL services in a new window
- Copy the proxy WebSocket URL for VNC mode
- Persist service configuration in browser `localStorage`
- Remain compatible with previously saved noVNC URL data

## Development

```bash
npm install
npm run dev
```

`npm run dev` starts both:

- The Vite frontend development server
- The VNC WebSocket proxy server on port `8787` by default

Vite proxies `/api` requests to `http://127.0.0.1:8787`.

## Production build and server

```bash
npm run build
npm run server
```

Then open:

```text
http://your-server:8787
```

In production mode, the Node service:

- Serves static files from `dist/`
- Provides the `/api/vnc-proxy` WebSocket proxy
- Provides the `/api/health` health check endpoint

## Security configuration

By default, the VNC proxy can connect to any host reachable from the machine running the service. In production, it is recommended to restrict the allowed VNC hosts:

```bash
VNC_HUB_ALLOWED_HOSTS=192.168.1.20,192.168.1.21 npm run server
```

Optional environment variables:

```bash
VNC_HUB_SERVER_PORT=8787
VNC_HUB_ALLOWED_HOSTS=192.168.1.20,vnc.example.com
```

## Add a noVNC service

Click **+ Add Service** in the left sidebar, choose **Existing noVNC URL**, and fill in:

```text
Name: Desktop 01
URL: http://127.0.0.1:6080/vnc.html?host=127.0.0.1&port=5901
```

## Add a VNC service

Click **+ Add Service** in the left sidebar, choose **VNC Host/Port**, and fill in:

```text
Name: VNC Desktop 01
VNC Host: 192.168.1.20
VNC Port: 5901
VNC Password: optional
```

After saving, select the service from the left sidebar. The right-side viewer connects to VNC through this project's proxy.

## Notes

- noVNC URL mode only aggregates existing pages; it does not proxy those pages.
- VNC host/port mode requires this project's Node proxy. A purely static deployment cannot connect to traditional VNC TCP ports.
- Some noVNC pages may block iframe embedding through `X-Frame-Options` or CSP. In that case, use **Open in new window** or adjust the response headers of the corresponding noVNC service.
- Service configuration is stored locally in the browser. If a VNC password is entered, it is also saved to `localStorage`; leave it empty if this is a security concern and enter it when connecting instead.

## License
[MIT](./LICENSE)
