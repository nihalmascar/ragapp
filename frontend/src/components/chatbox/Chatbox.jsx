import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./ChatBox.css";

function ChatBox({ 
  deptId, 
  sessionId, 
  userId = 1, 
  onMessageSent,
  isTemporarySession,
  saveTemporarySession 
}) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [actualSessionId, setActualSessionId] = useState(sessionId);
  const messagesEndRef = useRef(null);
  const isSubmitting = useRef(false);

  // Fetch chat history whenever session changes
  useEffect(() => {
    // Only run when sessionId truly changes
    if (sessionId && sessionId !== actualSessionId) {
      if (!sessionId.toString().startsWith("temp_")) {
        setMessages([]);
        fetchHistory(sessionId);
      } else {
        setMessages([]);
      }
      setActualSessionId(sessionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);


  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchHistory = async (sid) => {
    setIsLoadingHistory(true);
    try {
      const res = await axios.get(`http://localhost:8000/sessions/${sid}/messages`);
      setMessages(res.data);
    } catch (error) {
      console.error("Error fetching chat history:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleAsk = async () => {
    if (!query.trim() || isSubmitting.current) return;

    isSubmitting.current = true;
    const userMessage = query;
    setQuery("");
    setIsLoading(true);

    // Optimistically add user message
    setMessages((prev) => [...prev, { role: "user", message: userMessage }]);

    try {
      let sessionToUse = actualSessionId;

      // If this is a temporary session, save it first
      if (isTemporarySession && actualSessionId.toString().startsWith('temp_')) {
        const savedSessionId = await saveTemporarySession();
        if (!savedSessionId) {
          setIsLoading(false);
          isSubmitting.current = false;
          setMessages((prev) => [
            ...prev,
            { role: "assistant", message: "Error: Could not create session. Please try again." }
          ]);
          return;
        }
        sessionToUse = savedSessionId;
        setActualSessionId(savedSessionId);
      }

      const formData = new FormData();
      formData.append("query", userMessage);
      formData.append("dept_id", deptId);
      formData.append("session_id", sessionToUse);
      formData.append("user_id", userId);

      const res = await axios.post("http://localhost:8000/chat", formData);
      
      // Add assistant response
      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: res.data.assistant_message }
      ]);

      // Call the callback to notify parent that message was sent
      if (onMessageSent) {
        onMessageSent();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      
      let errorMessage = "Sorry, there was an error processing your request.";
      
      if (error.response) {
        errorMessage = error.response.data?.detail || errorMessage;
      } else if (error.request) {
        errorMessage = "Unable to reach the server. Please check your connection.";
      }
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: errorMessage }
      ]);
    } finally {
      setIsLoading(false);
      isSubmitting.current = false;
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  if (!sessionId) {
    return (
      <div className="chat-container">
        <div className="chat-empty">
          <p>No chat session selected.</p>
          <p className="chat-empty-hint">Create a new chat or select an existing one from the sidebar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-window">
        {isLoadingHistory ? (
          <div className="chat-loading">
            <p>Loading chat history...</p>
          </div>
        ) : messages.length === 0 ? (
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