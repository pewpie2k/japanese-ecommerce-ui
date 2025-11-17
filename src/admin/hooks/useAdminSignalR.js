import { useContext } from "react";
import { AdminSignalRContext } from "../contexts/AdminSignalRContext";

/**
 * Hook để sử dụng Admin SignalR
 */
export const useAdminSignalR = () => {
  const context = useContext(AdminSignalRContext);

  if (!context) {
    throw new Error("useAdminSignalR must be used within AdminSignalRProvider");
  }

  return context;
};

export default useAdminSignalR;
