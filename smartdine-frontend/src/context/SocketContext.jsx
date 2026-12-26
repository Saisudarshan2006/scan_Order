import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/ws`
      : '/ws';
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
    });
    client.activate();
    clientRef.current = client;

    return () => client.deactivate();
  }, []);

  const subscribe = (topic, callback) => {
    if (!clientRef.current) return null;
    return clientRef.current.subscribe(topic, msg => {
      try { callback(JSON.parse(msg.body)); } catch { callback(msg.body); }
    });
  };

  return (
    <SocketContext.Provider value={{ connected, subscribe, client: clientRef }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
