// components/Common/ChatModal.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  User,
  Bot,
  Smile,
  Paperclip,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Circle,
} from "lucide-react";

import * as signalRLib from "@microsoft/signalr";
import { config } from "../../config";
import { chatService } from "../../services/chatService";
import { useAuth } from "../../contexts/AuthContext";

const ChatModal = ({ isOpen, onClose, productInfo = null }) => {
    // Track last open state to prevent duplicate requests
    const lastOpenRef = useRef(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [newMessage, setNewMessage] = useState("");
  const [showProductPopup, setShowProductPopup] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const localConnectionRef = useRef(null);
  const { user: currentUser } = useAuth();
  useEffect(() => {
    if (!localConnectionRef.current) return;
    const state = localConnectionRef.current.state;
    setIsOnline(state === signalRLib.HubConnectionState.Connected);
  }, [localConnectionRef.current]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Show product popup when modal opens with productInfo
  useEffect(() => {
    console.debug("[ChatModal] useEffect: isOpen=", isOpen, "productInfo=", productInfo);
    if (isOpen) {
      if (productInfo) {
        console.debug("[ChatModal] showProductPopup TRUE, productInfo:", productInfo);
        setShowProductPopup(true);
      } else {
        console.debug("[ChatModal] showProductPopup FALSE, no productInfo");
        setShowProductPopup(false);
      }
    } else {
      setShowProductPopup(false);
    }
  }, [isOpen, productInfo]);

  // Initialize conversation and subscribe to realtime messages when modal opens
  useEffect(() => {
    // Chỉ gọi khi trạng thái chuyển từ đóng sang mở
    if (isOpen && !lastOpenRef.current) {
      lastOpenRef.current = true;

      let unsubscribe = null;
      let activeConvId = null;

      const init = async () => {
        setLoading(true);
        try {
          // Luôn lấy hoặc tạo một đoạn chat duy nhất giữa khách hàng và nhân viên
          const convResp = await chatService.getMyConversation();
          const convData = convResp && convResp.data ? convResp.data : convResp;
          const convId = convData?.id || convData?.conversationId || convData?.ConversationId || convData?.Id;
          if (!convId) {
            console.warn("Could not determine conversation id from response", convResp);
            setLoading(false);
            return;
          }

          activeConvId = convId;
          setConversationId(convId);

          // Debug: log conversationId and API response
          console.log("[ChatModal] Loading messages for conversationId:", convId);
          // Load existing messages
          try {
            const msgsResp = await chatService.getMessages(convId);
            console.log("[ChatModal] getMessages response:", msgsResp);
            const msgsData = msgsResp && msgsResp.data ? msgsResp.data : msgsResp;
            const mapped = Array.isArray(msgsData)
              ? msgsData.map((m) => {
                  // Chỉ tin nhắn của currentUser mới là 'user', còn lại là 'bot' (nhân viên)
                  const senderId = m.senderUserId || m.SenderUserId || null;
                  const isCurrentUser = senderId != null && currentUser && String(senderId) === String(currentUser.id);
                  return {
                    id: m.id || m.Id || Date.now(),
                    type: isCurrentUser ? "user" : "bot",
                    message: m.content || m.Content || "",
                    timestamp: m.sentAt ? new Date(m.sentAt) : m.SentAt ? new Date(m.SentAt) : new Date(),
                    sender: m.senderName || m.SenderName || (m.role || "Nhân viên hỗ trợ"),
                  };
                })
              : [];

            setMessages(mapped);
          } catch (e) {
            console.debug("Failed to load messages:", e.message || e);
          }

          // Create a dedicated SignalR connection for chat and join the conversation group
          try {
            const token =
              localStorage.getItem("accessToken") ||
              sessionStorage.getItem("accessToken") ||
              localStorage.getItem("auth_token") ||
              sessionStorage.getItem("auth_token");

            const baseUrl = config.API_BASE_URL.replace("/api", "");
            const fullUrl = `${baseUrl}/hubs/chat`;

            if (!localConnectionRef.current) {
              const conn = new signalRLib.HubConnectionBuilder()
                .withUrl(fullUrl, {
                  accessTokenFactory: () => token,
                  skipNegotiation: false,
                  transport:
                    signalRLib.HttpTransportType.WebSockets |
                    signalRLib.HttpTransportType.ServerSentEvents |
                    signalRLib.HttpTransportType.LongPolling,
                })
                .withAutomaticReconnect()
                .configureLogging(
                  config.IS_DEVELOPMENT
                    ? signalRLib.LogLevel.Information
                    : signalRLib.LogLevel.Warning
                )
                .build();

              conn.onreconnecting((err) => {
                setIsOnline(false);
              });
              conn.onreconnected(async () => {
                setIsOnline(true);
                try {
                  // Ensure we re-join the conversation group after reconnect
                  if (conversationId) {
                    await conn.invoke("JoinConversation", conversationId);
                  }
                } catch (reErr) {
                  console.debug("JoinConversation on reconnected failed:", reErr);
                }
              });
              conn.onclose(() => {
                setIsOnline(false);
              });

              localConnectionRef.current = conn;
              try {
                await localConnectionRef.current.start();
              } catch (startErr) {
                console.debug("ChatHub start failed:", startErr.message || startErr);
              }
            }

            if (localConnectionRef.current.state === signalRLib.HubConnectionState.Connected) {
              try {
                await localConnectionRef.current.invoke("JoinConversation", convId);
              } catch (ie) {
                console.debug("JoinConversation invoke failed:", ie.message || ie);
              }

              const handler = (p) => {
                const payload = p && p.data ? p.data : p;
                if (!payload) return;
                if (payload.conversationId == convId || payload.conversationId === convId) {
                  const senderId = payload.senderUserId || payload.SenderUserId || null;
                  const isCurrentUser = senderId != null && currentUser && String(senderId) === String(currentUser.id);
                  // Chỉ tin nhắn của currentUser mới là 'user', còn lại là 'bot' (nhân viên)
                  const mapped = {
                    id: payload.id || payload.Id || Date.now(),
                    type: isCurrentUser ? "user" : "bot",
                    message: payload.content || payload.Content || "",
                    timestamp: payload.sentAt ? new Date(payload.sentAt) : new Date(),
                    sender: payload.senderName || payload.SenderName || "Nhân viên hỗ trợ",
                  };

                  // Reconcile with optimistic local messages: replace local placeholder if text+sender+time match
                  setMessages((prev) => {
                    try {
                      const idx = prev.findIndex((m) => {
                        if (!m || !m.__local) return false;
                        if ((m.message || "") !== (mapped.message || "")) return false;
                        const sameSender = mapped.sender && m.sender && mapped.sender === m.sender;
                        const t1 = new Date(m.timestamp).getTime();
                        const t2 = new Date(mapped.timestamp).getTime();
                        const close = Math.abs(t1 - t2) <= 15000;
                        return sameSender && close;
                      });

                      if (idx > -1) {
                        const copy = [...prev];
                        copy[idx] = mapped;
                        return copy;
                      }
                    } catch (e) {
                      console.debug("Reconcile error", e);
                    }
                    return [...prev, mapped];
                  });
                }
              };

              localConnectionRef.current.on("ReceiveMessage", handler);
              unsubscribe = () => {
                try {
                  localConnectionRef.current.off("ReceiveMessage", handler);
                } catch (e) {}
              };
              setIsOnline(true);
            }
          } catch (e) {
            console.debug("ChatHub join/subscribe error:", e.message || e);
          }
        } catch (error) {
          console.error("Error initializing chat:", error.message || error);
        } finally {
          setLoading(false);
        }
      };

      init();

      return () => {
        (async () => {
          try {
            if (localConnectionRef.current && activeConvId) {
              try {
                await localConnectionRef.current.invoke("LeaveConversation", activeConvId);
              } catch (ie) {}
              try {
                localConnectionRef.current.off();
              } catch (e) {}
              try {
                await localConnectionRef.current.stop();
              } catch (sErr) {}
              localConnectionRef.current = null;
            }
          } catch (e) {
            // ignore
          }
          if (unsubscribe) unsubscribe();
        })();
      };
    }
    if (!isOpen && lastOpenRef.current) {
      lastOpenRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      // Add welcome message about product if available
      if (productInfo && messages.length === 1) {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now(),
              type: "bot",
              message: `Tôi thấy bạn đang quan tâm đến "${productInfo.name}". Bạn có câu hỏi gì về sản phẩm này không?`,
              timestamp: new Date(),
              sender: "Nhân viên hỗ trợ",
            },
          ]);
        }, 1000);
      }
    }
  }, [isOpen, productInfo]);

  const sendMessage = async () => {
    const content = newMessage.trim();
    if (!content) return;
    // Create optimistic local message so user sees it immediately
    const tempId = `local_${Date.now()}`;
    const userMessage = {
      id: tempId,
      type: "user",
      message: content,
      timestamp: new Date(),
      sender: currentUser?.fullName || currentUser?.name || "Bạn",
      __local: true,
    };

    setMessages((prev) => [...prev, userMessage]);
    setNewMessage("");

    const conn = localConnectionRef.current;
    if (conn && conn.state === signalRLib.HubConnectionState.Connected && conversationId) {
      try {
        setIsTyping(true);
        await conn.send("SendMessage", conversationId, content, "text");
        // server should broadcast back which we'll dedupe/replace in handler
      } catch (err) {
        console.error("ChatHub send failed, falling back to REST:", err.message || err);
        try {
          const resp = await chatService.postMessage(conversationId, { content, messageType: "text" });
          const respData = resp && resp.data ? resp.data : resp;
          if (respData && respData.id) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempId
                  ? {
                      id: respData.id,
                      type: "user",
                      message: respData.content || content,
                      timestamp: respData.sentAt ? new Date(respData.sentAt) : new Date(),
                      sender: respData.senderName || userMessage.sender,
                    }
                  : m
              )
            );
          }
        } catch (e) {
          console.error("Fallback postMessage failed:", e.message || e);
          // leave optimistic message in UI (optionally mark as failed)
        }
      } finally {
        setIsTyping(false);
      }
    } else {
      // No realtime connection — persist via REST and try to reconcile response
          try {
          const resp = conversationId
          ? await chatService.postMessage(conversationId, { content, messageType: "text" })
          : null;
        const respData = resp && resp.data ? resp.data : resp;
        if (respData && respData.id) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === tempId
                ? {
                    id: respData.id,
                    // Nếu trả về role từ server, dùng role để quyết định vị trí hiển thị
                    type: respData.role && String(respData.role).toLowerCase() !== "customer" ? "user" : "bot",
                    message: respData.content || content,
                    timestamp: respData.sentAt ? new Date(respData.sentAt) : new Date(),
                    sender: respData.senderName || userMessage.sender,
                  }
                : m
            )
          );
        }
      } catch (err) {
        console.error("postMessage error:", err.message || err);
      }
    }
  };

  // Send product info as a message (compose content and reuse sendMessage logic)
  const sendProductInfo = async () => {
    if (!productInfo) return;
    const url = productInfo.url || window.location.href;
    const priceText = productInfo.price != null ? `Giá: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productInfo.price)}\n` : "";
    const imageText = productInfo.image ? `Hình: ${productInfo.image}\n` : "";
    const content = `Sản phẩm: ${productInfo.name}\n${priceText}${imageText}Link: ${url}`;
    setNewMessage(content);
    setShowProductPopup(false);
    // allow state to update then call sendMessage
    setTimeout(() => {
      sendMessage();
    }, 50);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/50 flex items-end justify-end p-4">
      <div className="bg-white rounded-t-2xl shadow-2xl w-full max-w-md h-[600px] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <User size={20} />
              </div>
              {isOnline && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div>
              <div className="font-semibold">Hỗ trợ khách hàng</div>
              <div className="text-xs text-blue-100 flex items-center gap-1">
                {isOnline ? (
                  <>
                    <Circle className="w-2 h-2 fill-green-400 text-green-400" />
                    Đang hoạt động
                  </>
                ) : (
                  <>
                    <Circle className="w-2 h-2 fill-gray-400 text-gray-400" />
                    Offline
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <Phone size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>


        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {showProductPopup && productInfo && (
            <div className="bg-white p-3 rounded-md shadow-sm border border-gray-200 mb-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {productInfo.image ? (
                    <img src={productInfo.image} alt={productInfo.name} className="w-14 h-14 object-cover rounded-md" />
                  ) : (
                    <div className="w-14 h-14 bg-gray-100 rounded-md flex items-center justify-center text-sm text-gray-500">No Image</div>
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 truncate">{productInfo.name}</div>
                    <a href={productInfo.url || window.location.href} target="_blank" rel="noreferrer" className="text-sm text-blue-600 break-words">
                      {productInfo.url || window.location.href}
                    </a>
                    {productInfo.price != null && (
                      <div className="text-sm font-medium text-green-700 mt-1">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productInfo.price)}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button onClick={() => setShowProductPopup(false)} className="px-3 py-1 rounded-md border border-gray-200 text-sm">Bỏ qua</button>
                  <button onClick={sendProductInfo} className="px-3 py-1 rounded-md bg-blue-600 text-white text-sm">Gửi</button>
                </div>
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className="flex flex-col items-start max-w-[80%]">
                {/* Staff name above message bubble for staff messages */}
                {msg.type === "bot" && (
                  <span className="text-xs font-semibold text-blue-700 mb-1 ml-2">{msg.sender || "Nhân viên hỗ trợ"}</span>
                )}
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    msg.type === "user"
                      ? "bg-blue-600 text-white rounded-br-md"
                      : "bg-white text-gray-900 rounded-bl-md shadow-sm"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.message}</p>
                  <div
                    className={`text-xs mt-1 flex items-center gap-1 ${
                      msg.type === "user" ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    <Clock size={10} />
                    {formatTime(msg.timestamp)}
                    {msg.type === "user" && (
                      <CheckCircle2 size={10} className="ml-1" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="flex items-end gap-2">
            <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
              <Paperclip size={20} />
            </button>

            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Nhập tin nhắn..."
                className="w-full px-4 py-3 bg-gray-100 rounded-2xl resize-none outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all max-h-20"
                rows="1"
                style={{
                  minHeight: "44px",
                  height:
                    Math.min(
                      44 + (newMessage.split("\n").length - 1) * 20,
                      80
                    ) + "px",
                }}
              />
            </div>

            <button
              onClick={sendMessage}
              disabled={!newMessage.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-3 rounded-full transition-colors disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </div>

          <div className="text-xs text-gray-500 mt-2 text-center">
            Thường phản hồi trong vài phút
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }

        textarea::-webkit-scrollbar {
          width: 8px;
        }
        textarea::-webkit-scrollbar-thumb {
          background: #e0e0e0;
          border-radius: 8px;
        }
        textarea::-webkit-scrollbar-track {
          background: #f7fafc;
        }
        textarea {
          scrollbar-color: #e0e0e0 #f7fafc;
          scrollbar-width: thin;
        }
      `}</style>
    </div>
  );
};

export default ChatModal;
