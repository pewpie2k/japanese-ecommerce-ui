import * as signalR from "@microsoft/signalr";
import { config } from "../config";

/**
 * ==========================================
 * SIGNALR SERVICE
 * ==========================================
 * Service để quản lý kết nối SignalR realtime
 * Hỗ trợ:
 * - Kết nối/ngắt kết nối với hub
 * - Tự động reconnect khi mất kết nối
 * - Gửi/nhận messages realtime
 * - Xử lý authentication token
 */

class SignalRService {
  constructor() {
    this.connection = null;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000; // 3 seconds
    this.eventHandlers = new Map(); // Store event handlers
  }

  /**
   * Khởi tạo kết nối SignalR
   * @param {string} hubUrl - URL của SignalR hub (VD: "/notificationHub")
   * @param {string} accessToken - JWT token để authenticate
   * @returns {Promise<void>}
   */
  async connect(hubUrl, accessToken) {
    if (
      this.connection &&
      this.connection.state === signalR.HubConnectionState.Connected
    ) {
      return;
    }

    if (this.isConnecting) {
      return;
    }

    try {
      this.isConnecting = true;

      const baseUrl = config.API_BASE_URL.replace("/api", "");
      const fullUrl = `${baseUrl}${hubUrl}`;

      // Debug: log connection attempt and whether token present (preview only)
      try {
        const preview = accessToken ? (typeof accessToken === 'string' ? accessToken.slice(0, 12) + '...' : 'function') : 'no-token';
        console.debug('🔌 SignalR connecting to:', fullUrl, 'tokenPreview:', preview);
      } catch (e) {
        // ignore
      }

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(fullUrl, {
          accessTokenFactory: () => accessToken,
          skipNegotiation: false,
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.ServerSentEvents |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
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

      this.isConnecting = false;
      this.reconnectAttempts = 0;

      console.debug("✅ SignalR connected to:", fullUrl, "connectionId:", this.connection.connectionId);

      this.reregisterEventHandlers();
    } catch (error) {
      this.isConnecting = false;
      console.error("❌ SignalR connection error:", error);

      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        setTimeout(
          () => this.connect(hubUrl, accessToken),
          this.reconnectDelay
        );
      }

      throw error;
    }
  }

  /**
   * Setup connection lifecycle event handlers
   */
  setupConnectionHandlers() {
    if (!this.connection) return;

    this.connection.onreconnecting((error) => {
      this.triggerCustomEvent("reconnecting", error);
    });

    this.connection.onreconnected((connectionId) => {
      this.reconnectAttempts = 0;
      this.triggerCustomEvent("reconnected", connectionId);
    });

    this.connection.onclose((error) => {
      this.triggerCustomEvent("closed", error);
    });
  }

  /**
   * Trigger custom event cho listeners
   */
  triggerCustomEvent(eventName, data) {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  /**
   * Đăng ký event handler
   * @param {string} eventName - Tên event (VD: "ReceiveNotification")
   * @param {Function} handler - Handler function
   */
  on(eventName, handler) {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, []);
    }
    this.eventHandlers.get(eventName).push(handler);

    if (this.connection) {
      this.connection.on(eventName, handler);
    }
  }

  /**
   * Hủy đăng ký event handler
   * @param {string} eventName - Tên event
   * @param {Function} handler - Handler function (optional, nếu không truyền sẽ xóa tất cả)
   */
  off(eventName, handler) {
    if (!this.connection) return;

    if (handler) {
      // Remove specific handler
      this.connection.off(eventName, handler);

      // Remove from stored handlers
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    } else {
      // Remove all handlers for this event
      this.connection.off(eventName);
      this.eventHandlers.delete(eventName);
    }

    console.log(`🗑️ Unregistered SignalR event: ${eventName}`);
  }

  /**
   * Re-register all stored event handlers (sau khi reconnect)
   */
  reregisterEventHandlers() {
    if (!this.connection) return;

    this.eventHandlers.forEach((handlers, eventName) => {
      handlers.forEach((handler) => {
        this.connection.on(eventName, handler);
      });
    });
  }

  /**
   * Gọi method trên server
   * @param {string} methodName - Tên method trên server
   * @param  {...any} args - Arguments để gửi
   * @returns {Promise<any>}
   */
  async invoke(methodName, ...args) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      throw new Error("SignalR not connected");
    }

    try {
      // Debug: log invocation details
      try {
        console.debug(`🔁 SignalR invoke: ${methodName}`, args);
        const argInfo = args.map((a) => ({ type: typeof a, valuePreview: a && a.toString ? a.toString().slice(0, 200) : a }));
        console.debug(`🔁 Arg info:`, argInfo);
      } catch (e) {
        // ignore logging errors
      }

      // Guard: ensure we don't call methods with missing args which would fail server method lookup
      if (args.some((a) => typeof a === "undefined")) {
        console.warn(`⚠️ SignalR invoke called with undefined argument(s) for method ${methodName}`, args);
      }
      const result = await this.connection.invoke(methodName, ...args);
      return result;
    } catch (error) {
      console.error(`❌ Error invoking ${methodName}:`, error);
      throw error;
    }
  }

  /**
   * Gửi message đến server (không chờ response)
   * @param {string} methodName - Tên method trên server
   * @param  {...any} args - Arguments để gửi
   * @returns {Promise<void>}
   */
  async send(methodName, ...args) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      throw new Error("SignalR not connected");
    }

    try {
      await this.connection.send(methodName, ...args);
    } catch (error) {
      console.error(`❌ Error sending ${methodName}:`, error);
      throw error;
    }
  }

  /**
   * Ngắt kết nối SignalR
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (!this.connection) {
      return;
    }

    try {
      this.eventHandlers.clear();
      await this.connection.stop();
      this.connection = null;
      this.reconnectAttempts = 0;
    } catch (error) {
      console.error("❌ Error disconnecting SignalR:", error);
      throw error;
    }
  }

  /**
   * Kiểm tra trạng thái kết nối
   * @returns {string} Connection state
   */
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

  /**
   * Check if connected
   * @returns {boolean}
   */
  isConnected() {
    return (
      this.connection &&
      this.connection.state === signalR.HubConnectionState.Connected
    );
  }
}

// Export singleton instance
export const signalRService = new SignalRService();

export default signalRService;

// Dev helper: expose to window for manual testing from browser console
try {
  if (typeof window !== "undefined" && config && config.IS_DEVELOPMENT) {
    window.signalRService = signalRService;
    console.debug("🔧 signalRService exposed on window.signalRService for debugging");
  }
} catch (e) {
  // ignore
}
