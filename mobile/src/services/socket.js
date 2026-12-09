import { io } from 'socket.io-client';
import { getApiOrigin } from '../store/api';
import { getToken } from '../utils/storage';

let socketInstance = null;

export async function connectSocket() {
  if (socketInstance?.connected) return socketInstance;
  const token = await getToken();
  socketInstance = io(getApiOrigin(), {
    auth: token ? { token } : undefined,
    transports: ['websocket', 'polling'],
  });
  return socketInstance;
}

export function getSocket() {
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
