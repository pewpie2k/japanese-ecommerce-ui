import { useContext } from "react";
import { SignalRContext } from "../contexts/SignalRContext";

/**
 * ==========================================
 * USE SIGNALR HOOK
 * ==========================================
 * Custom hook để dễ dàng sử dụng SignalR trong components
 *
 * @example
 * ```jsx
 * const { isConnected, subscribe, invoke } = useSignalR();
 *
 * useEffect(() => {
 *   const unsubscribe = subscribe("ReceiveNotification", (notification) => {
 *     console.log("New notification:", notification);
 *   });
 *
 *   return unsubscribe;
 * }, [subscribe]);
 * ```
 */

export const useSignalR = () => {
  const context = useContext(SignalRContext);

  if (!context) {
    throw new Error("useSignalR must be used within a SignalRProvider");
  }

  return context;
};

export default useSignalR;
