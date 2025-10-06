import { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';

export function useUsers() {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await usersAPI.list();
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const createUser = async (username, email, password, deptId, isAdmin) => {
    try {
      await usersAPI.create(username, email, password, deptId, isAdmin);
      await fetchUsers();
      return { success: true };
    } catch (error) {
      console.error("Error creating user:", error);
      return { success: false, error };
    }
  };

  const updateUser = async (userId, updates) => {
    try {
      await usersAPI.update(userId, updates);
      // Refetch users to get updated data including status changes
      await fetchUsers();
      return { success: true };
    } catch (error) {
      console.error("Error updating user:", error);
      return { success: false, error };
    }
  };

  const deleteUser = async (userId) => {
    try {
      await usersAPI.delete(userId);
      await fetchUsers();
      return { success: true };
    } catch (error) {
      console.error("Error deleting user:", error);
      return { success: false, error };
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      const res = await usersAPI.toggleStatus(userId);
      await fetchUsers();
      return { success: true, newStatus: res.data.new_status };
    } catch (error) {
      console.error("Error toggling user status:", error);
      return { success: false, error };
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    setUsers,
  };
}