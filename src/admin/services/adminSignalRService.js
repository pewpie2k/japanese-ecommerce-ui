import * as signalR from "@microsoft/signalr";
import { config } from "../../config";

/**
 * ==========================================
 * ADMIN SIGNALR SERVICE
 * ==========================================
 * Service để quản lý kết nối SignalR cho Admin Dashboard
 * Hỗ trợ:
 * - Nhận thông báo đơn hàng mới
 * - Nhận thông báo cập nhật trạng thái
 * - Realtime dashboard updates
 */

class AdminSignalRService {
  constructor() {
    this.connection = null;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.eventHandlers = new Map();
  }

  /**
   * Kết nối đến Admin Hub
   * @param {string} accessToken - JWT admin token
   * @returns {Promise<void>}
   */
  async connect(accessToken, hubPath = "/hubs/chat") {
    if (
      this.connection &&
      this.connection.state === signalR.HubConnectionState.Connected
    ) {
      console.log("✅ Admin SignalR already connected");
      return;
    }

    if (this.isConnecting) {
      console.log("⏳ Admin SignalR connection in progress...");
      return;
    }

    try {
      this.isConnecting = true;

      const baseUrl = config.API_BASE_URL.replace("/api", "");
      // Default to chat hub so admins receive chat events (NewConversation, ReceiveMessage)
      const fullUrl = `${baseUrl}${hubPath}`; // e.g. /hubs/chat

      console.log("🔌 Admin connecting to SignalR hub:", fullUrl);

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(fullUrl, {
          accessTokenFactory: () => accessToken,
          skipNegotiation: false,
          // 🧪 Enable multiple transports
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.ServerSentEvents |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              console.error("❌ Admin max reconnection attempts reached");
              return null;
            }
            return Math.min(
              this.reconnectDelay *
                Math.pow(2, retryContext.previousRetryCount),
              60000
            );
          },
        })
        .configureLogging(
          config.IS_DEVELOPMENT
            ? signalR.LogLevel.Information
            : signalR.LogLevel.Warning
        )
        .build();

      this.setupConnectionHandlers();

      await this.connection.start();

      console.log("✅ Admin SignalR connected successfully");
      this.isConnecting = false;
      this.reconnectAttempts = 0;

      this.reregisterEventHandlers();
    } catch (error) {
      this.isConnecting = false;
      console.error("❌ Admin SignalR connection error:", error);

      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        console.log(
          `🔄 Admin retrying connection (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
        );
        setTimeout(() => this.connect(accessToken), this.reconnectDelay);
      }

      throw error;
    }
  }

  setupConnectionHandlers() {
    if (!this.connection) return;

    this.connection.onreconnecting((error) => {
      console.warn("⚠️ Admin SignalR reconnecting...", error);
      this.triggerCustomEvent("reconnecting", error);
    });

    this.connection.onreconnected((connectionId) => {
      console.log("✅ Admin SignalR reconnected:", connectionId);
      this.reconnectAttempts = 0;
      this.triggerCustomEvent("reconnected", connectionId);
    });

    this.connection.onclose((error) => {
      console.warn("⚠️ Admin SignalR connection closed", error);
      this.triggerCustomEvent("closed", error);
    });
  }

  triggerCustomEvent(eventName, data) {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  on(eventName, handler) {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, []);
    }
    this.eventHandlers.get(eventName).push(handler);

    if (this.connection) {
      this.connection.on(eventName, handler);
      console.log(`✅ Admin registered SignalR event: ${eventName}`);
    }
  }

  off(eventName, handler) {
    if (!this.connection) return;

    if (handler) {
      this.connection.off(eventName, handler);
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    } else {
      this.connection.off(eventName);
      this.eventHandlers.delete(eventName);
    }

    console.log(`🗑️ Admin unregistered SignalR event: ${eventName}`);
  }

  reregisterEventHandlers() {
    if (!this.connection) return;

    console.log("🔄 Admin re-registering event handlers...");

    this.eventHandlers.forEach((handlers, eventName) => {
      handlers.forEach((handler) => {
        this.connection.on(eventName, handler);
      });
      console.log(`✅ Admin re-registered: ${eventName}`);
    });
  }

  async invoke(methodName, ...args) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      throw new Error("Admin SignalR not connected");
    }

    try {
      console.log(`📤 Admin invoking: ${methodName}`, args);
      const result = await this.connection.invoke(methodName, ...args);
      console.log(`✅ Admin method ${methodName} completed:`, result);
      return result;
    } catch (error) {
      console.error(`❌ Admin error invoking ${methodName}:`, error);
      throw error;
    }
  }

  async send(methodName, ...args) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      throw new Error("Admin SignalR not connected");
    }

    try {
      console.log(`📤 Admin sending: ${methodName}`, args);
      await this.connection.send(methodName, ...args);
      console.log(`✅ Admin message ${methodName} sent`);
    } catch (error) {
      console.error(`❌ Admin error sending ${methodName}:`, error);
      throw error;
    }
  }

  async disconnect() {
    if (!this.connection) {
      console.log("⚠️ Admin SignalR not connected");
      return;
    }

    try {
      console.log("🔌 Admin disconnecting SignalR...");
      this.eventHandlers.clear();
      await this.connection.stop();
      this.connection = null;
      this.reconnectAttempts = 0;
      console.log("✅ Admin SignalR disconnected");
    } catch (error) {
      console.error("❌ Admin error disconnecting:", error);
      throw error;
    }
  }

  getConnectionState() {
    if (!this.connection) return "Disconnected";

    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return "Connected";
      case signalR.HubConnectionState.Connecting:
        return "Connecting";
      case signalR.HubConnectionState.Reconnecting:
        return "Reconnecting";
      case signalR.HubConnectionState.Disconnected:
        return "Disconnected";
      default:
        return "Unknown";
    }
  }

  isConnected() {
    return (
      this.connection &&
      this.connection.state === signalR.HubConnectionState.Connected
    );
  }
}

// Export singleton instance
export const adminSignalRService = new AdminSignalRService();

export default adminSignalRService;
