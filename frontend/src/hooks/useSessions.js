import { useState, useEffect } from 'react';
import { sessionsAPI } from '../services/api';

export function useSessions(deptId, userId) {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [canCreateNewChat, setCanCreateNewChat] = useState(false);
  const [isTemporarySession, setIsTemporarySession] = useState(true);

  const fetchSessions = async () => {
    if (!userId) return;
    
    try {
      const res = await sessionsAPI.list(deptId, userId);
      setSessions(res.data);
    } catch (error) {
      console.error("Error fetching sessions:", error);
    }
  };

  // Create a temporary session on mount
  const createTemporarySession = () => {
    const tempId = `temp_${Date.now()}`;
    setActiveSession(tempId);
    setIsTemporarySession(true);
    setCanCreateNewChat(false);
  };

  // Save temporary session to database (called on first message)
  const saveTemporarySession = async () => {
    if (!userId) {
      alert("User ID is required to create a session");
      return null;
    }
    
    try {
      const title = `Chat ${new Date().toLocaleString()}`;
      const res = await sessionsAPI.create(deptId, userId, title);
      const newSessionId = res.data.id;
      setActiveSession(newSessionId);
      setIsTemporarySession(false);
      setCanCreateNewChat(true);
      
      // Small delay to ensure backend has processed, then refetch
      setTimeout(async () => {
        await fetchSessions();
      }, 100);
      
      return newSessionId;
    } catch (error) {
      console.error("Error saving session:", error);
      alert("Failed to save session");
      return null;
    }
  };

  const createNewSession = async () => {
    createTemporarySession();
  };

  const selectSession = (sessionId) => {
    setActiveSession(sessionId);
    setIsTemporarySession(false);
    setCanCreateNewChat(true);
  };

  const handleMessageSent = () => {
    // After first message is sent, enable new chat button
    setCanCreateNewChat(true);
    setIsTemporarySession(false);
  };

  useEffect(() => {
    if (userId) {
      fetchSessions();
      // Create a temporary session on initial load
      createTemporarySession();
    }
  }, [deptId, userId]);

  return {
    sessions,
    activeSession,
    canCreateNewChat,
    isTemporarySession,
    createNewSession,
    saveTemporarySession,
    handleMessageSent,
    selectSession,
  };
}