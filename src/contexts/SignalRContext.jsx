import React, { createContext, useState, useEffect, useCallback } from "react";
import { signalRService } from "../services/signalrService";

const SignalRContext = createContext(null);

/**
 * ==========================================
 * SIGNALR CONTEXT PROVIDER
 * ==========================================
 * Quản lý kết nối SignalR realtime cho toàn app (Customer & Admin):
 * - Auto-connect khi user đăng nhập
 * - Auto-disconnect khi user đăng xuất
 * - Tự động reconnect khi mất kết nối
 * - Cung cấp methods để subscribe/unsubscribe events
 *
 * 🔥 IMPORTANT: Accepts userType prop to determine which token to use
 * - userType="customer" → use accessToken
 * - userType="admin" → use adminAccessToken
 */

export const SignalRProvider = ({ children, userType = "customer" }) => {
  // 🔥 Determine token keys based on userType
  const TOKEN_KEYS = React.useMemo(() => {
    if (userType === "admin") {
      return {
        localStorage: "adminAccessToken",
        sessionStorage: "adminAccessToken",
      };
    }
    return {
      localStorage: "accessToken",
      sessionStorage: "accessToken",
    };
  }, [userType]);

  // 🔥 Check authentication from token storage
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);

  // Check if user is authenticated
  React.useEffect(() => {
    const checkAuth = () => {
      const accessToken =
        localStorage.getItem(TOKEN_KEYS.localStorage) ||
        sessionStorage.getItem(TOKEN_KEYS.sessionStorage);

      setIsLoggedIn(!!accessToken);
      setIsInitialized(true);
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);
    const interval = setInterval(checkAuth, 5000);

    return () => {
      window.removeEventListener("storage", checkAuth);
      clearInterval(interval);
    };
  }, [TOKEN_KEYS]);

  // Get access token
  const getAccessToken = React.useCallback(() => {
    return (
      localStorage.getItem(TOKEN_KEYS.localStorage) ||
      sessionStorage.getItem(TOKEN_KEYS.sessionStorage)
    );
  }, [TOKEN_KEYS]);

  // State
  const [connectionState, setConnectionState] = useState("Disconnected");
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Kết nối đến NotificationHub
   */
  const connectToHub = useCallback(async () => {
    try {
      setError(null);

      const token = getAccessToken();
      if (!token) {
        return;
      }

      setConnectionState("Connecting");

      const hubPath = "/hubs/notifications";
      await signalRService.connect(hubPath, token);

      setIsConnected(true);
      setConnectionState("Connected");
    } catch (error) {
      console.error("❌ SignalR connection failed:", error);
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
      await signalRService.disconnect();
      setIsConnected(false);
      setConnectionState("Disconnected");
    } catch (error) {
      console.error("❌ SignalR disconnect error:", error);
    }
  }, []);

  /**
   * Subscribe to a SignalR event
   */
  const subscribe = useCallback((eventName, handler) => {
    signalRService.on(eventName, handler);

    return () => {
      signalRService.off(eventName, handler);
    };
  }, []);

  /**
   * Unsubscribe from a SignalR event
   */
  const unsubscribe = useCallback((eventName, handler) => {
    signalRService.off(eventName, handler);
  }, []);

  /**
   * Invoke a method on the server
   */
  const invoke = useCallback(
    async (methodName, ...args) => {
      if (!isConnected) {
        throw new Error("SignalR not connected");
      }
      return await signalRService.invoke(methodName, ...args);
    },
    [isConnected]
  );

  /**
   * Send a message to the server (no response expected)
   */
  const send = useCallback(
    async (methodName, ...args) => {
      if (!isConnected) {
        throw new Error("SignalR not connected");
      }
      return await signalRService.send(methodName, ...args);
    },
    [isConnected]
  );

  /**
   * Setup connection state listeners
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

    signalRService.on("reconnecting", onReconnecting);
    signalRService.on("reconnected", onReconnected);
    signalRService.on("closed", onClosed);

    return () => {
      signalRService.off("reconnecting", onReconnecting);
      signalRService.off("reconnected", onReconnected);
      signalRService.off("closed", onClosed);
    };
  }, []);

  /**
   * Auto-connect when authenticated
   */
  useEffect(() => {
    if (isInitialized && isLoggedIn && !isConnected) {
      connectToHub();
    }
  }, [isLoggedIn, isInitialized, isConnected, connectToHub]);

  /**
   * Disconnect on logout
   */
  useEffect(() => {
    if (isInitialized && !isLoggedIn && isConnected) {
      disconnectFromHub();
    }
  }, [isLoggedIn, isInitialized, isConnected, disconnectFromHub]);

  const value = {
    // State
    isConnected,
    connectionState,
    error,

    // Methods
    connect: connectToHub,
    disconnect: disconnectFromHub,
    subscribe,
    unsubscribe,
    invoke,
    send,
  };

  return (
    <SignalRContext.Provider value={value}>{children}</SignalRContext.Provider>
  );
};

export { SignalRContext };
