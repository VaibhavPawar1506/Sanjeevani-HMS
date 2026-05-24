import { API_BASE_URL } from './api';

const buildSocketUrl = () => {
  const baseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${baseUrl.replace(/^http/, 'ws')}/ws/websocket`;
};

const encodeFrame = (command, headers = {}, body = '') => {
  const headerLines = Object.entries(headers).map(([key, value]) => `${key}:${value}`);
  return `${command}\n${headerLines.join('\n')}\n\n${body}\0`;
};

const parseFrames = (data) => String(data)
  .split('\0')
  .map((frame) => frame.trim())
  .filter(Boolean)
  .map((frame) => {
    const [head, body = ''] = frame.split('\n\n');
    const [command, ...headerLines] = head.split('\n');
    const headers = Object.fromEntries(headerLines.map((line) => {
      const index = line.indexOf(':');
      return index === -1 ? [line, ''] : [line.slice(0, index), line.slice(index + 1)];
    }));
    return { command, headers, body };
  });

export const connectRealtime = ({ token, userId, onMessage }) => {
  if (!userId || typeof WebSocket === 'undefined') return () => {};

  let socket;
  let reconnectTimer;
  let closed = false;
  let subscriptionId = 0;
  const subscriptions = [
    `/topic/notifications/${userId}`,
    `/topic/appointments/${userId}`,
    `/topic/lab-reports/${userId}`,
    '/topic/emergency',
    '/topic/reminders',
  ];

  const connect = () => {
    socket = new WebSocket(buildSocketUrl());

    socket.onopen = () => {
      socket.send(encodeFrame('CONNECT', {
        accept_version: '1.2',
        host: 'curaflow-mobile',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      }));
    };

    socket.onmessage = (event) => {
      parseFrames(event.data).forEach((frame) => {
        if (frame.command === 'CONNECTED') {
          subscriptions.forEach((destination) => {
            socket.send(encodeFrame('SUBSCRIBE', {
              id: `sub-${subscriptionId++}`,
              destination,
            }));
          });
          return;
        }

        if (frame.command === 'MESSAGE') {
          try {
            onMessage?.(JSON.parse(frame.body), frame.headers.destination);
          } catch {
            onMessage?.(frame.body, frame.headers.destination);
          }
        }
      });
    };

    socket.onclose = () => {
      if (!closed) {
        reconnectTimer = setTimeout(connect, 3000);
      }
    };
  };

  connect();

  return () => {
    closed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(encodeFrame('DISCONNECT'));
    }
    socket?.close();
  };
};
