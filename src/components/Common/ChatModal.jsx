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
  Package,
} from "lucide-react";

import * as signalRLib from "@microsoft/signalr";
import { config } from "../../config";
import { chatService } from "../../services/chatService";
import { useAuth } from "../../contexts/AuthContext";

// Component để render product card
const ProductCard = ({ productData, isUserMessage }) => {
  if (!productData) return null;

  return (
    <div
      className={`mt-2 rounded-xl border shadow-lg ${
        isUserMessage
          ? "bg-white/10 border-white/20"
          : "bg-white border-blue-100"
      } overflow-hidden max-w-xs flex flex-col items-center p-0`}
    >
      {productData.image && (
        <div className="w-full flex justify-center items-center bg-gradient-to-b from-blue-50 to-white">
          <img
            src={productData.image}
            alt={productData.name}
            className="w-24 h-24 object-cover rounded-lg shadow-md mt-4 mb-2"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>
      )}
      <div className="px-4 pb-4 pt-2 w-full flex flex-col items-center gap-2 bg-gradient-to-b from-white to-blue-50">
        <div className="flex items-center gap-2 text-black">
          <Package size={18} className="flex-shrink-0 text-blue-500" />
          <h4 className="font-bold text-[15px] leading-tight line-clamp-2 text-center">
            {productData.name}
          </h4>
        </div>

        {productData.price != null && (
          <div className="text-lg font-extrabold text-emerald-700 text-center bg-emerald-100 px-3 py-1.5 rounded-lg">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(productData.price)}
          </div>
        )}

        {productData.url && (
          <a
            href={productData.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span>Xem chi tiết</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </a>
        )}
      </div>
    </div>
  );
};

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
    console.debug(
      "[ChatModal] useEffect: isOpen=",
      isOpen,
      "productInfo=",
      productInfo
    );
    if (isOpen) {
      if (productInfo) {
        console.debug(
          "[ChatModal] showProductPopup TRUE, productInfo:",
          productInfo
        );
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
          const convId =
            convData?.id ||
            convData?.conversationId ||
            convData?.ConversationId ||
            convData?.Id;
          if (!convId) {
            console.warn(
              "Could not determine conversation id from response",
              convResp
            );
            setLoading(false);
            return;
          }

          activeConvId = convId;
          setConversationId(convId);

          // Debug: log conversationId and API response
          console.log(
            "[ChatModal] Loading messages for conversationId:",
            convId
          );
          // Load existing messages
          try {
            const msgsResp = await chatService.getMessages(convId);
            console.log("[ChatModal] getMessages response:", msgsResp);
            const msgsData =
              msgsResp && msgsResp.data ? msgsResp.data : msgsResp;
            const mapped = Array.isArray(msgsData)
              ? msgsData.map((m) => {
                  // Chỉ tin nhắn của currentUser mới là 'user', còn lại là 'bot' (nhân viên)
                  const senderId = m.senderUserId || m.SenderUserId || null;
                  const isCurrentUser =
                    senderId != null &&
                    currentUser &&
                    String(senderId) === String(currentUser.id);

                  // Parse productData nếu có
                  let productData = null;
                  if (
                    m.messageType === "product" ||
                    m.MessageType === "product"
                  ) {
                    try {
                      const content = m.content || m.Content || "";
                      const parsed = JSON.parse(content);
                      productData = parsed.product || null;
                    } catch (e) {
                      console.debug("Failed to parse product data:", e);
                    }
                  }

                  return {
                    id: m.id || m.Id || Date.now(),
                    type: isCurrentUser ? "user" : "bot",
                    message: m.content || m.Content || "",
                    timestamp: m.sentAt
                      ? new Date(m.sentAt)
                      : m.SentAt
                      ? new Date(m.SentAt)
                      : new Date(),
                    sender:
                      m.senderName ||
                      m.SenderName ||
                      m.role ||
                      "Nhân viên hỗ trợ",
                    productData: productData,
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
                  console.debug(
                    "JoinConversation on reconnected failed:",
                    reErr
                  );
                }
              });
              conn.onclose(() => {
                setIsOnline(false);
              });

              localConnectionRef.current = conn;
              try {
                await localConnectionRef.current.start();
              } catch (startErr) {
                console.debug(
                  "ChatHub start failed:",
                  startErr.message || startErr
                );
              }
            }

            if (
              localConnectionRef.current.state ===
              signalRLib.HubConnectionState.Connected
            ) {
              try {
                await localConnectionRef.current.invoke(
                  "JoinConversation",
                  convId
                );
              } catch (ie) {
                console.debug(
                  "JoinConversation invoke failed:",
                  ie.message || ie
                );
              }

              const handler = (p) => {
                const payload = p && p.data ? p.data : p;
                if (!payload) return;
                if (
                  payload.conversationId == convId ||
                  payload.conversationId === convId
                ) {
                  const senderId =
                    payload.senderUserId || payload.SenderUserId || null;
                  const isCurrentUser =
                    senderId != null &&
                    currentUser &&
                    String(senderId) === String(currentUser.id);

                  // Parse productData nếu có
                  let productData = null;
                  if (
                    payload.messageType === "product" ||
                    payload.MessageType === "product"
                  ) {
                    try {
                      const content = payload.content || payload.Content || "";
                      const parsed = JSON.parse(content);
                      productData = parsed.product || null;
                    } catch (e) {
                      console.debug("Failed to parse product data:", e);
                    }
                  }

                  // Chỉ tin nhắn của currentUser mới là 'user', còn lại là 'bot' (nhân viên)
                  const mapped = {
                    id: payload.id || payload.Id || Date.now(),
                    type: isCurrentUser ? "user" : "bot",
                    message: payload.content || payload.Content || "",
                    timestamp: payload.sentAt
                      ? new Date(payload.sentAt)
                      : new Date(),
                    sender:
                      payload.senderName ||
                      payload.SenderName ||
                      "Nhân viên hỗ trợ",
                    productData: productData,
                  };

                  // Reconcile with optimistic local messages: replace local placeholder if text+sender+time match
                  setMessages((prev) => {
                    try {
                      const idx = prev.findIndex((m) => {
                        if (!m || !m.__local) return false;
                        if ((m.message || "") !== (mapped.message || ""))
                          return false;
                        const sameSender =
                          mapped.sender &&
                          m.sender &&
                          mapped.sender === m.sender;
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
                await localConnectionRef.current.invoke(
                  "LeaveConversation",
                  activeConvId
                );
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
        // Nếu muốn gửi tự động, hãy bỏ comment đoạn dưới
        // if (productInfo && messages.length === 1) {
        //   setTimeout(() => {
        //     setMessages((prev) => [
        //       ...prev,
        //       {
        //         id: Date.now(),
        //         type: "bot",
        //         message: `Tôi thấy bạn đang quan tâm đến \"${productInfo.name}\". Bạn có câu hỏi gì về sản phẩm này không?`,
        //         timestamp: new Date(),
        //         sender: "Nhân viên hỗ trợ",
        //       },
        //     ]);
        //   }, 1000);
        // }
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
    if (
      conn &&
      conn.state === signalRLib.HubConnectionState.Connected &&
      conversationId
    ) {
      try {
        setIsTyping(true);
        await conn.send("SendMessage", conversationId, content, "text");
        // server should broadcast back which we'll dedupe/replace in handler
      } catch (err) {
        console.error(
          "ChatHub send failed, falling back to REST:",
          err.message || err
        );
        try {
          const resp = await chatService.postMessage(conversationId, {
            content,
            messageType: "text",
          });
          const respData = resp && resp.data ? resp.data : resp;
          if (respData && respData.id) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempId
                  ? {
                      id: respData.id,
                      type: "user",
                      message: respData.content || content,
                      timestamp: respData.sentAt
                        ? new Date(respData.sentAt)
                        : new Date(),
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
          ? await chatService.postMessage(conversationId, {
              content,
              messageType: "text",
            })
          : null;
        const respData = resp && resp.data ? resp.data : resp;
        if (respData && respData.id) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === tempId
                ? {
                    id: respData.id,
                    // Nếu trả về role từ server, dùng role để quyết định vị trí hiển thị
                    type:
                      respData.role &&
                      String(respData.role).toLowerCase() !== "customer"
                        ? "user"
                        : "bot",
                    message: respData.content || content,
                    timestamp: respData.sentAt
                      ? new Date(respData.sentAt)
                      : new Date(),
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

  // Send product info as a message with structured data
  const sendProductInfo = async () => {
    if (!productInfo) {
      console.warn("[sendProductInfo] No productInfo available");
      return;
    }

    const tempId = `local_${Date.now()}`;
    const productData = {
      name: productInfo.name,
      price: productInfo.price,
      image: productInfo.image,
      url: productInfo.url || window.location.href,
    };
    const content = JSON.stringify({
      text: "Tôi muốn hỏi về sản phẩm này",
      product: productData,
    });
    const productMessage = {
      id: tempId,
      type: "user",
      message: content, // local message content is JSON string
      timestamp: new Date(),
      sender: currentUser?.fullName || currentUser?.name || "Bạn",
      __local: true,
      productData,
    };
    setMessages((prev) => [...prev, productMessage]);
    setShowProductPopup(false);

    // Send to server
    const conn = localConnectionRef.current;
    if (
      conn &&
      conn.state === signalRLib.HubConnectionState.Connected &&
      conversationId
    ) {
      try {
        await conn.send("SendMessage", conversationId, content, "product");
      } catch (err) {
        console.error(
          "ChatHub send failed, falling back to REST:",
          err.message || err
        );
        try {
          await chatService.postMessage(conversationId, {
            content,
            messageType: "product",
          });
        } catch (e) {
          console.error("Fallback postMessage failed:", e.message || e);
        }
      }
    } else {
      try {
        if (conversationId) {
          await chatService.postMessage(conversationId, {
            content,
            messageType: "product",
          });
        }
      } catch (err) {
        console.error("postMessage error:", err.message || err);
      }
    }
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
    <div className="fixed inset-0 z-[200] bg-black/40 flex items-end justify-end p-4">
      <div className="bg-white rounded-t-3xl shadow-xl w-full max-w-md h-[700px] flex flex-col animate-slide-up relative overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <User size={22} />
              </div>
              {isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-blue-600"></div>
              )}
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">
                Hỗ trợ khách hàng
              </span>
              <span className="text-xs text-blue-100">
                {isOnline ? "Đang hoạt động" : "Ngoại tuyến"}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full hover:bg-white/10 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3 bg-gradient-to-b from-gray-50 to-white relative">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div className="flex flex-col items-start max-w-[80%]">
                {/* Staff name above message bubble for staff messages */}
                {msg.type === "bot" && (
                  <span className="text-xs font-medium text-blue-600 mb-1.5 ml-2">
                    {msg.sender || "Nhân viên hỗ trợ"}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-4 py-2.5 ${
                    msg.type === "user"
                      ? "bg-blue-500 text-white rounded-br-sm shadow-sm"
                      : "bg-white text-gray-800 rounded-bl-sm shadow-md border border-gray-100"
                  }`}
                >
                  {/* Render product card nếu có, hoặc nếu message là JSON có product, ngược lại render text */}
                  {msg.productData ? (
                    <ProductCard
                      productData={msg.productData}
                      isUserMessage={msg.type === "user"}
                    />
                  ) : (() => {
                    let parsed = null;
                    try {
                      parsed = typeof msg.message === "string" ? JSON.parse(msg.message) : null;
                    } catch {}
                    if (parsed && parsed.product) {
                      return (
                        <ProductCard
                          productData={parsed.product}
                          isUserMessage={msg.type === "user"}
                        />
                      );
                    }
                    return <p className="text-sm leading-relaxed">{msg.message}</p>;
                  })()}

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

        {/* Product popup - sticky ở cuối messages, trước input */}
        {showProductPopup && productInfo && (
          <div className="bg-gradient-to-b from-white to-gray-50 border-t border-gray-200 p-3">
            <div className="bg-white rounded-2xl border border-blue-100 w-full max-w-[420px] h-[100px] flex items-center relative animate-slide-down-modal mx-auto shadow-sm hover:shadow-md transition-shadow">
              {/* Close button - góc trên bên phải */}
              <button
                onClick={() => setShowProductPopup(false)}
                className="absolute top-2 right-2 p-1.5 hover:bg-red-50 rounded-full transition-all hover:scale-110"
              >
                <X size={16} className="text-gray-500 hover:text-red-500" />
              </button>

              {/* Image - bên trái */}
              {productInfo.image ? (
                <img
                  src={productInfo.image}
                  alt={productInfo.name}
                  className="w-[100px] h-full object-cover rounded-l-2xl"
                />
              ) : (
                <div className="w-[100px] h-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-l-2xl flex items-center justify-center text-xs text-gray-400">
                  <Package size={24} className="text-gray-300" />
                </div>
              )}

              {/* Content - bên phải */}
              <div className="flex-1 px-4 py-2.5 flex flex-col justify-between h-full">
                <div className="flex-1">
                  <div className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1.5 leading-tight">
                    {productInfo.name}
                  </div>
                  {productInfo.price != null && (
                    <div className="text-sm font-bold text-emerald-600">
                      {new Intl.NumberFormat("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      }).format(productInfo.price)}
                    </div>
                  )}
                </div>

                {/* Send button - góc dưới bên trái */}
                <button
                  onClick={sendProductInfo}
                  className="self-start px-4 py-1.5 rounded-lg bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-all hover:shadow-md active:scale-95"
                >
                  Gửi ngay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-4 py-3 bg-white border-t border-gray-200">
          <div className="flex items-end gap-2">
            <button className="p-2.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all">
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
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white p-3 rounded-full transition-all hover:shadow-lg disabled:cursor-not-allowed active:scale-95 hover:scale-105"
            >
              <Send size={18} />
            </button>
          </div>

          <div className="text-[11px] text-gray-500 mt-2 text-center">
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
          width: 5px;
        }
        textarea::-webkit-scrollbar-thumb {
          background: #e0e0e0;
          border-radius: 5px;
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