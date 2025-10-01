import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./ChatBox.css";

function ChatBox({ deptId, sessionId }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch chat history whenever session changes
  useEffect(() => {
    if (sessionId) {
      fetchHistory();
    }
  }, [sessionId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/sessions/${sessionId}/messages`);
      setMessages(res.data);
    } catch (error) {
      console.error("Error fetching chat history:", error);
    }
  };

  const handleAsk = async () => {
    if (!query.trim()) return;

    const userMessage = query;
    setQuery("");
    setIsLoading(true);

    // Optimistically add user message
    setMessages((prev) => [...prev, { role: "user", message: userMessage }]);

    try {
      const formData = new FormData();
      formData.append("query", userMessage);
      formData.append("dept_id", deptId);
      formData.append("session_id", sessionId);
      formData.append("user_id", 1); // TODO: Replace with actual user ID from auth

      const res = await axios.post("http://localhost:8000/chat", formData);
      
      // Add assistant response
      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: res.data.assistant_message }
      ]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: "Sorry, there was an error processing your request." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-window">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>Start a conversation by typing a message below.</p>
            <p className="chat-empty-hint">I can answer questions based on uploaded documents.</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`chat-bubble ${msg.role === "user" ? "user" : "assistant"}`}
            >
              <div className="chat-bubble-content">{msg.message}</div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="chat-bubble assistant">
            <div className="chat-bubble-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
          className="chat-input"
          rows="3"
          disabled={isLoading}
        />
        <button 
          onClick={handleAsk} 
          className="chat-send-btn"
          disabled={!query.trim() || isLoading}
        >
          {isLoading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}

export default ChatBox;