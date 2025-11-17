import React, { useEffect, useState } from "react";
import { useAuth } from "../../src/hooks/useAuth";
import { useSignalR } from "../../src/hooks/useSignalR";

/**
 * SignalR Debug Panel - Hiển thị chi tiết trạng thái kết nối
 */
export const SignalRDebugPanel = () => {
  const auth = useAuth();
  const signalR = useSignalR();
  const [token, setToken] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [
      { timestamp, message, type },
      ...prev.slice(0, 19), // Keep last 20
    ]);
  };

  useEffect(() => {
    // Check token - 🔧 FIX: Use "accessToken" key to match userService
    const storedToken =
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("accessToken");
    setToken(storedToken);

    if (storedToken) {
      addLog(`✅ Token found: ${storedToken.substring(0, 20)}...`, "success");
    } else {
      addLog("❌ No token found in storage", "error");
    }

    // Check auth
    if (auth.isAuthenticated) {
      addLog(`✅ User authenticated: ${auth.user?.email}`, "success");
    } else {
      addLog("❌ User not authenticated", "error");
    }

    // Check SignalR
    if (signalR.isConnected) {
      addLog("✅ SignalR connected", "success");
    } else {
      addLog(`⚠️ SignalR state: ${signalR.connectionState}`, "warning");
    }

    if (signalR.error) {
      addLog(`❌ SignalR error: ${signalR.error}`, "error");
    }
  }, [
    auth.isAuthenticated,
    auth.user,
    signalR.isConnected,
    signalR.connectionState,
    signalR.error,
  ]);

  const handleTestConnection = async () => {
    addLog("🔄 Testing connection...", "info");
    try {
      if (signalR.connect) {
        await signalR.connect();
        addLog("✅ Connection attempt completed", "success");
      } else {
        addLog("❌ connect method not available", "error");
      }
    } catch (error) {
      addLog(`❌ Connection failed: ${error.message}`, "error");
    }
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-gray-900 text-white shadow-2xl rounded-lg p-4 max-h-[600px] overflow-hidden flex flex-col z-50 border border-gray-700">
      {/* Header */}
      <div className="mb-4 pb-3 border-b border-gray-700">
        <h3 className="font-bold text-lg text-yellow-400">
          🔧 SignalR Debug Panel
        </h3>
      </div>

      {/* Status Cards */}
      <div className="space-y-2 mb-4">
        {/* Auth Status */}
        <div className="bg-gray-800 rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Authentication</span>
            <span
              className={`text-xs font-bold ${
                auth.isAuthenticated ? "text-green-400" : "text-red-400"
              }`}
            >
              {auth.isAuthenticated ? "✅ LOGGED IN" : "❌ NOT LOGGED IN"}
            </span>
          </div>
          {auth.user && (
            <div className="text-xs text-gray-300">
              👤 {auth.user.email || auth.user.name || "Unknown"}
            </div>
          )}
        </div>

        {/* Token Status */}
        <div className="bg-gray-800 rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Access Token</span>
            <span
              className={`text-xs font-bold ${
                token ? "text-green-400" : "text-red-400"
              }`}
            >
              {token ? "✅ EXISTS" : "❌ MISSING"}
            </span>
          </div>
          {token && (
            <div className="text-xs text-gray-500 truncate">
              {token.substring(0, 30)}...
            </div>
          )}
        </div>

        {/* SignalR Status */}
        <div className="bg-gray-800 rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">SignalR Connection</span>
            <span
              className={`text-xs font-bold ${
                signalR.isConnected
                  ? "text-green-400"
                  : signalR.connectionState === "Connecting"
                  ? "text-yellow-400"
                  : "text-red-400"
              }`}
            >
              {signalR.connectionState.toUpperCase()}
            </span>
          </div>
          {signalR.error && (
            <div className="text-xs text-red-400 mt-1">
              Error: {signalR.error}
            </div>
          )}
        </div>
      </div>

      {/* Test Button */}
      <button
        onClick={handleTestConnection}
        className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-sm mb-4 transition-colors"
      >
        🔄 Test Connection
      </button>

      {/* Logs */}
      <div className="flex-1 overflow-y-auto">
        <h4 className="text-xs font-semibold text-gray-400 mb-2">
          📋 Logs ({logs.length})
        </h4>
        <div className="space-y-1">
          {logs.length === 0 ? (
            <p className="text-xs text-gray-500 italic">No logs yet...</p>
          ) : (
            logs.map((log, index) => (
              <div
                key={index}
                className={`text-xs p-2 rounded ${
                  log.type === "success"
                    ? "bg-green-900/30 text-green-300"
                    : log.type === "error"
                    ? "bg-red-900/30 text-red-300"
                    : log.type === "warning"
                    ? "bg-yellow-900/30 text-yellow-300"
                    : "bg-gray-800 text-gray-300"
                }`}
              >
                <span className="text-gray-500 mr-2">{log.timestamp}</span>
                {log.message}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500 text-center">
        Development Only - Remove in Production
      </div>
    </div>
  );
};

export default SignalRDebugPanel;
