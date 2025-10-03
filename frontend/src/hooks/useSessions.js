import { useState, useEffect } from 'react';
import { sessionsAPI } from '../services/api';

export const useSessions = (deptId) => {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [canCreateNewChat, setCanCreateNewChat] = useState(true);
  const [loading, setLoading] = useState(false);

  const checkAndLoadSession = async () => {
    setLoading(true);
    try {
      const emptyCheckRes = await sessionsAPI.checkEmpty(deptId);
      
      if (emptyCheckRes.data.has_empty_session) {
        setActiveSession(emptyCheckRes.data.session_id);
        setCanCreateNewChat(false);
        await fetchSessions();
      } else {
        await fetchSessions();
      }
    } catch (error) {
      console.error("Error checking session:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await sessionsAPI.list(deptId);
      setSessions(res.data);
      
      if (res.data.length > 0 && !activeSession) {
        setActiveSession(res.data[0].id);
        setCanCreateNewChat(true);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    }
  };

  const createNewSession = async () => {
    try {
      const res = await sessionsAPI.create(deptId, "New Chat");
      setActiveSession(res.data.id);
      setCanCreateNewChat(false);
    } catch (error) {
      console.error("Error creating new session:", error);
    }
  };

  const handleMessageSent = () => {
    setCanCreateNewChat(true);
    fetchSessions();
  };

  const selectSession = (sessionId) => {
    setActiveSession(sessionId);
    setCanCreateNewChat(true);
  };

  useEffect(() => {
    checkAndLoadSession();
  }, [deptId]);

  return {
    sessions,
    activeSession,
    canCreateNewChat,
    loading,
    createNewSession,
    handleMessageSent,
    selectSession,
    fetchSessions,
  };
};