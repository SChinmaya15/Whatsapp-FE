import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";

export interface ChatMessage {
  id: string;
  body: string;
  from: string;
  to: string;
  incoming: boolean;
  receivedAt: string;
  status: string;
}

interface UseSignalROptions {
  businessNumber: string;
  onNewMessage: (message: ChatMessage) => void;
}

export function useSignalR({ businessNumber, onNewMessage }: UseSignalROptions) {
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const onNewMessageRef = useRef(onNewMessage);

  // Keep the callback ref up to date without triggering reconnection
  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  useEffect(() => {
    let cancelled = false;

    async function connect() {
      const token = localStorage.getItem("authToken");
      if (!token) {
        console.warn("SignalR: No auth token found, skipping connection");
        return;
      }

      // Stop any existing connection before creating a new one
      if (connectionRef.current) {
        try {
          await connectionRef.current.stop();
        } catch {
          // ignore stop errors
        }
        connectionRef.current = null;
      }

      const connection = new signalR.HubConnectionBuilder()
        .withUrl("/hubs/chat", {
          // Use accessTokenFactory so SignalR handles auth correctly:
          // - Bearer header for HTTP transports (LongPolling / SSE)
          // - ?access_token= query param for WebSockets (automatic)
          accessTokenFactory: () => {
            return localStorage.getItem("authToken") || "";
          },
          transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
        .configureLogging(signalR.LogLevel.Information)
        .build();

      // Use the ref so the handler always calls the latest callback
      connection.on("NewMessage", (message: ChatMessage) => {
        console.log("SignalR: NewMessage received", message);
        onNewMessageRef.current(message);
      });

      connection.onclose((error) => {
        console.log("SignalR connection closed", error || "");
      });

      connection.onreconnecting((error) => {
        console.warn("SignalR reconnecting...", error || "");
      });

      connection.onreconnected((connectionId) => {
        console.log("SignalR reconnected, connectionId:", connectionId);
        connection.invoke("JoinBusinessChannel", businessNumber).catch(console.error);
      });

      try {
        await connection.start();
        // If the effect was cleaned up while connecting, stop immediately
        if (cancelled) {
          await connection.stop();
          return;
        }
        console.log("SignalR connected successfully, connectionId:", connection.connectionId);
        await connection.invoke("JoinBusinessChannel", businessNumber);
        console.log("SignalR: Joined business channel:", businessNumber);
        connectionRef.current = connection;
      } catch (err) {
        console.error("SignalR connection error:", err);
      }
    }

    connect();

    return () => {
      cancelled = true;
      const conn = connectionRef.current;
      if (conn) {
        conn.invoke("LeaveBusinessChannel", businessNumber)
          .catch(() => {})
          .finally(() => conn.stop().catch(() => {}));
        connectionRef.current = null;
      }
    };
  }, [businessNumber]);

  return { connection: connectionRef.current };
}


