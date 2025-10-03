import { useState } from 'react';
import { usersAPI } from '../services/api';

export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.list();
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (username, email, password, departmentId, isAdmin) => {
    try {
      await usersAPI.create(username, email, password, departmentId, isAdmin);
      await fetchUsers();
      return { success: true };
    } catch (error) {
      console.error("Error creating user:", error);
      return { success: false, error };
    }
  };

  const updateUser = async (userId, data) => {
    try {
      await usersAPI.update(userId, data);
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

  return {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    setUsers,
  };
};