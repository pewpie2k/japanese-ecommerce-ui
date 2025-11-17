import React, { createContext, useState, useEffect, useCallback } from "react";
import { adminSignalRService } from "../services/adminSignalRService";

const AdminSignalRContext = createContext(null);

/**
 * ==========================================
 * ADMIN SIGNALR CONTEXT PROVIDER
 * ==========================================
 * Quản lý kết nối SignalR cho Admin Dashboard
 * - Auto-connect khi admin đăng nhập
 * - Nhận thông báo đơn hàng mới realtime
 * - Nhận thông báo cập nhật đơn hàng
 */

export const AdminSignalRProvider = ({
  children,
  getAccessToken,
  isAuthenticated,
  isInitialized,
}) => {
  const [connectionState, setConnectionState] = useState("Disconnected");
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Kết nối đến Admin Hub
   */
  const connectToHub = useCallback(async () => {
    try {
      setError(null);

      const token = getAccessToken?.();
      if (!token) {
        console.warn("⚠️ No admin access token available");
        return;
      }

      console.log("🔌 Admin connecting to hub...");
      setConnectionState("Connecting");

      await adminSignalRService.connect(token);

      setIsConnected(true);
      setConnectionState("Connected");
      console.log("✅ Admin SignalR connected");
    } catch (error) {
      console.error("❌ Admin failed to connect:", error);
      setError(error.message);
      setIsConnected(false);
      setConnectionState("Disconnected");
    }
  }, [getAccessToken]);

  /**
   * Ngắt kết nối
   */
  const disconnectFromHub = useCallback(async () => {
    try {
      console.log("🔌 Admin disconnecting...");
      await adminSignalRService.disconnect();
      setIsConnected(false);
      setConnectionState("Disconnected");
      console.log("✅ Admin disconnected");
    } catch (error) {
      console.error("❌ Admin error disconnecting:", error);
    }
  }, []);

  /**
   * Subscribe to event
   */
  const subscribe = useCallback((eventName, handler) => {
    adminSignalRService.on(eventName, handler);

    return () => {
      adminSignalRService.off(eventName, handler);
    };
  }, []);

  /**
   * Unsubscribe from event
   */
  const unsubscribe = useCallback((eventName, handler) => {
    adminSignalRService.off(eventName, handler);
  }, []);

  /**
   * Invoke method
   */
  const invoke = useCallback(
    async (methodName, ...args) => {
      if (!isConnected) {
        throw new Error("Admin SignalR not connected");
      }
      return await adminSignalRService.invoke(methodName, ...args);
    },
    [isConnected]
  );

  /**
   * Send message
   */
  const send = useCallback(
    async (methodName, ...args) => {
      if (!isConnected) {
        throw new Error("Admin SignalR not connected");
      }
      return await adminSignalRService.send(methodName, ...args);
    },
    [isConnected]
  );

  /**
   * Setup connection listeners
   */
  useEffect(() => {
    const onReconnecting = () => {
      setConnectionState("Reconnecting");
      setIsConnected(false);
    };

    const onReconnected = () => {
      setConnectionState("Connected");
      setIsConnected(true);
      setError(null);
    };

    const onClosed = (error) => {
      setConnectionState("Disconnected");
      setIsConnected(false);

      if (error) {
        setError(error.message);
      }
    };

    adminSignalRService.on("reconnecting", onReconnecting);
    adminSignalRService.on("reconnected", onReconnected);
    adminSignalRService.on("closed", onClosed);

    return () => {
      adminSignalRService.off("reconnecting", onReconnecting);
      adminSignalRService.off("reconnected", onReconnected);
      adminSignalRService.off("closed", onClosed);
    };
  }, []);

  /**
   * Auto-connect when authenticated
   */
  useEffect(() => {
    if (isInitialized && isAuthenticated && !isConnected) {
      connectToHub();
    }
  }, [isAuthenticated, isInitialized, isConnected, connectToHub]);

  /**
   * Disconnect on logout
   */
  useEffect(() => {
    if (isInitialized && !isAuthenticated && isConnected) {
      disconnectFromHub();
    }
  }, [isAuthenticated, isInitialized, isConnected, disconnectFromHub]);

  const value = {
    isConnected,
    connectionState,
    error,
    connect: connectToHub,
    disconnect: disconnectFromHub,
    subscribe,
    unsubscribe,
    invoke,
    send,
  };

  return (
    <AdminSignalRContext.Provider value={value}>
      {children}
    </AdminSignalRContext.Provider>
  );
};

export { AdminSignalRContext };
