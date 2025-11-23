// Định dạng thời gian kiểu HH:mm, DD/MM/YYYY
function formatMsgTime(raw) {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
import React, { useEffect, useState, useRef } from "react";
import { adminApiClient } from "../services/api/AdminApiClient";
import { Card, Button, Input } from "antd";
import { adminSignalRService } from "../services/adminSignalRService";

// Giao diện quản lý tin nhắn khách hàng cho admin
const AdminChatManager = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState("");
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Lấy danh sách cuộc hội thoại
  useEffect(() => {
    const fetchConversations = async () => {
      setLoading(true);
      try {
        const resp = await adminApiClient.get("/chat/admin/conversations");
        // adminApiClient trả về response.data (đã unwrap). Hỗ trợ cả dạng { success, data } hoặc mảng trực tiếp
        const convs = resp && resp.data ? resp.data : Array.isArray(resp) ? resp : [];

        // Enrich conversations with last message preview and unread flag
        const enriched = await Promise.all(
          convs.map(async (c) => {
            const conv = { ...c };
            try {
              // fetch recent messages for the conversation and pick the last one
              const msgsResp = await adminApiClient.get(`/chat/conversation/${conv.id}/messages?page=1&pageSize=100`);
              const msgs = msgsResp && msgsResp.data ? msgsResp.data : Array.isArray(msgsResp) ? msgsResp : [];
              if (Array.isArray(msgs) && msgs.length > 0) {
                const last = msgs[msgs.length - 1];
                conv.preview = last.content || last.Content || conv.preview || "";
                const role = (last.role || last.Role || "").toString().toLowerCase();
                conv._lastMessageRole = role; // 'customer' or 'admin'/others
                conv._lastMessageIsRead = !!(last.isRead || last.IsRead);
              } else {
                conv.preview = conv.preview || "";
                conv._lastMessageRole = null;
                conv._lastMessageIsRead = true;
              }
            } catch (e) {
              // ignore per-conversation errors
              conv.preview = conv.preview || "";
              conv._lastMessageRole = null;
              conv._lastMessageIsRead = true;
            }
            return conv;
          })
        );

        setConversations(enriched);
      } catch (err) {
        setConversations([]);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  // Kết nối SignalR cho admin và đăng ký event realtime (mount once)
  useEffect(() => {
    let mounted = true;

    const setupSignalR = async () => {
      try {
        const token = adminApiClient.getAdminToken();
        if (!token) return;

        await adminSignalRService.connect(token);

        // New conversation arrives (push to admin group)
        const onNewConversation = (payload) => {
          // payload: { conversationId, customerName, preview, createdAt }
          const conv = {
            id: payload.conversationId,
            customerName: payload.customerName,
            preview: payload.preview,
            updatedAt: payload.createdAt,
            _lastMessageRole: "customer",
            _lastMessageIsRead: false,
          };
          setConversations((prev) => {
            // avoid duplicate
            if (prev.some((c) => String(c.id) === String(conv.id))) return prev;
            return [conv, ...prev];
          });
        };

        // Receive a message for a conversation
        const onReceiveMessage = (msg) => {
          // msg: { id, conversationId, senderUserId, senderName, role, content, messageType, sentAt }
          const convIdStr = String(msg.conversationId);

          // If admin currently has this conversation open, append to messages
          const curSelected = selectedConvRef.current;
          if (curSelected && String(curSelected.id) === convIdStr) {
            setMessages((prev) => {
              // avoid duplicate
              if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
              return [...prev, msg];
            });
          }

          // Update conversations list: preview, updatedAt, role and unread flag.
          setConversations((prev) => {
            const role = (msg.role || msg.Role || "").toString().toLowerCase();
            const isCustomer = role === "customer" || role === "user" || role === "khachhang";
            const isRead = !!(msg.isRead || msg.IsRead);
            const markRead = curSelected && String(curSelected.id) === convIdStr;

            // Map over existing and update matching conversation
            const updated = prev.map((c) =>
              String(c.id) === convIdStr
                ? {
                    ...c,
                    preview: msg.content || msg.Content || c.preview,
                    updatedAt: msg.sentAt || c.updatedAt,
                    _lastMessageRole: isCustomer ? "customer" : (role || c._lastMessageRole),
                    // If admin is viewing it -> read, otherwise unread for customer messages
                    _lastMessageIsRead: markRead ? true : !isCustomer ? true : isRead === true ? true : false,
                  }
                : c
            );

            // If conversation existed, move it to top
            const idx = updated.findIndex((c) => String(c.id) === convIdStr);
            if (idx > -1) {
              const item = updated.splice(idx, 1)[0];
              return [item, ...updated];
            }

            // If it doesn't exist in list, create a new entry and put it on top
            const newConv = {
              id: msg.conversationId,
              customerName: msg.senderName || msg.SenderName || "Khách hàng",
              preview: msg.content || msg.Content || "",
              updatedAt: msg.sentAt,
              _lastMessageRole: isCustomer ? "customer" : (role || null),
              _lastMessageIsRead: markRead ? true : !isCustomer ? true : isRead === true ? true : false,
            };
            return [newConv, ...prev];
          });
        };

        adminSignalRService.on("NewConversation", onNewConversation);
        adminSignalRService.on("ReceiveMessage", onReceiveMessage);

        // cleanup when unmount
        return () => {
          adminSignalRService.off("NewConversation", onNewConversation);
          adminSignalRService.off("ReceiveMessage", onReceiveMessage);
        };
      } catch (err) {
        console.error("Admin SignalR setup failed:", err);
      }
    };

    const cleanupPromise = setupSignalR();

    return () => {
      mounted = false;
      // ensure handlers removed when setup completes
      cleanupPromise.then((cleanup) => {
        if (typeof cleanup === "function") cleanup();
      });
    };
  // run once
  }, []);

  // Lấy lịch sử tin nhắn khi chọn cuộc hội thoại
  useEffect(() => {
    if (!selectedConv) return;
    const fetchMessages = async () => {
      setLoading(true);
      try {
      const resp = await adminApiClient.get(`/chat/conversation/${selectedConv.id}/messages`);
      const msgs = resp && resp.data ? resp.data : Array.isArray(resp) ? resp : [];
      setMessages(msgs);
      } catch (err) {
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [selectedConv]);

  // Auto-scroll to bottom when messages load or change
  useEffect(() => {
    try {
      const el = messagesContainerRef.current;
      if (el) {
        // Smooth scroll to bottom
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      } else if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }
    } catch (e) {
      // ignore
    }
  }, [messages, selectedConv]);

  // Join/leave conversation groups in SignalR when admin selects a conversation
  const prevConvRef = useRef(null);
  const selectedConvRef = useRef(null);
  useEffect(() => {
    let didCancel = false;

    const joinLeave = async () => {
      try {
        // Leave previous
        if (prevConvRef.current) {
          if (adminSignalRService.isConnected()) {
            await adminSignalRService.invoke("LeaveConversation", prevConvRef.current);
          }
        }

        // Join new
        if (selectedConv) {
          if (adminSignalRService.isConnected()) {
            await adminSignalRService.invoke("JoinConversation", selectedConv.id);
          }
          prevConvRef.current = selectedConv.id;
          selectedConvRef.current = selectedConv;
        } else {
          prevConvRef.current = null;
          selectedConvRef.current = null;
        }
      } catch (err) {
        console.error("SignalR join/leave error:", err);
      }
    };

    joinLeave();

    return () => {
      didCancel = true;
    };
  }, [selectedConv]);

  // Gửi tin nhắn trả lời
  const handleSendReply = async () => {
    if (!reply.trim() || !selectedConv) return;
    setLoading(true);
      try {
      // Prefer sending via SignalR so customer receives realtime. Fallback to REST.
      if (adminSignalRService.isConnected()) {
        try {
          await adminSignalRService.send("SendMessage", selectedConv.id, reply, "text");
          setReply("");
          // message will be appended via ReceiveMessage handler
        } catch (err) {
          console.warn("SignalR send failed, falling back to REST:", err);
          await adminApiClient.post(`/chat/conversation/${selectedConv.id}/messages`, {
            content: reply,
            messageType: "text",
          });
          setReply("");
          const resp = await adminApiClient.get(`/chat/conversation/${selectedConv.id}/messages`);
          const msgs = resp && resp.data ? resp.data : Array.isArray(resp) ? resp : [];
          setMessages(msgs);
        }
      } else {
        await adminApiClient.post(`/chat/conversation/${selectedConv.id}/messages`, {
          content: reply,
          messageType: "text",
        });
        setReply("");
        const resp = await adminApiClient.get(`/chat/conversation/${selectedConv.id}/messages`);
        const msgs = resp && resp.data ? resp.data : Array.isArray(resp) ? resp : [];
        setMessages(msgs);
      }
    } catch (err) {}
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ width: 350 }}>
        <h2>Danh sách hội thoại</h2>
        {conversations.map((conv) => {
          const isSelected = selectedConv?.id === conv.id;
          const previewText = conv.preview || conv.Preview || "(Không có nội dung xem trước)";
          const role = (conv._lastMessageRole || "").toString().toLowerCase();
          const isUnread = role === "customer" && conv._lastMessageIsRead === false;
          return (
            <Card
              key={conv.id}
              style={{
                marginBottom: 12,
                cursor: "pointer",
                background: isSelected ? "#e8f6ff" : "#fff",
                borderRadius: 8,
              }}
              onClick={() => {
                setConversations((prev) => prev.map((c) => (String(c.id) === String(conv.id) ? { ...c, _lastMessageIsRead: true } : c)));
                setSelectedConv(conv);
              }}
            >
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: "#f0fbff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    color: "#036",
                  }}
                >
                  {(conv.customerName || conv.CustomerName || "?").charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "#0b3a66" }}>{conv.customerName || conv.CustomerName}</div>
                  <div style={{ fontSize: 13, color: isUnread ? "#082b4a" : "#555", marginTop: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: isUnread ? 700 : 400 }}>
                    {previewText}
                  </div>
                  <div style={{ fontSize: 12, color: "#888", marginTop: 8 }}>{conv.customerEmail || conv.CustomerEmail}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div style={{ flex: 1 }}>
        <h2>Lịch sử tin nhắn</h2>

        <div ref={messagesContainerRef} style={{ minHeight: 360, maxHeight: 820, overflowY: "auto", border: "1px solid #eee", padding: 12, marginBottom: 12 }}>
          {messages.map((msg) => {
            const isOutgoing = msg.role && String(msg.role).toLowerCase() !== "customer";
            return (
              <div key={msg.id} style={{ textAlign: isOutgoing ? "right" : "left", marginBottom: 8 }}>
                <div style={{ fontWeight: 700, color: isOutgoing ? "#1976d2" : "#388e3c" }}>{msg.senderName || msg.SenderName || (isOutgoing ? "Nhân viên" : "Khách hàng")}</div>
                <div style={{ display: "inline-block", background: isOutgoing ? "#e3f2fd" : "#f1f8e9", borderRadius: 8, padding: "6px 12px", maxWidth: 400 }}>{msg.content || msg.Content}</div>
                <div style={{ fontSize: 12, color: "#888" }}>
                  {formatMsgTime(msg.sentAt || msg.SentAt)}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {selectedConv && (
          <div style={{ display: "flex", gap: 8 }}>
            <Input.TextArea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Nhập tin nhắn trả lời..."
              rows={2}
              style={{ flex: 1 }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (reply.trim() && !loading) {
                    handleSendReply();
                  }
                }
              }}
            />
            <Button type="primary" onClick={handleSendReply} loading={loading}>
              Gửi
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatManager;
