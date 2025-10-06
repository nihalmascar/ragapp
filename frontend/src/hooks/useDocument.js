import { useState, useEffect } from 'react';
import { documentsAPI } from '../services/api';

export const useDocuments = (deptId) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await documentsAPI.list(deptId);
      setDocuments(res.data);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoading(false);
    } 
  };

// In useDocuments.js
const uploadDocument = async (file, heading, startDate, endDate, userId) => {
  try {
    await documentsAPI.upload(file, deptId, heading, startDate, endDate, userId);
    await fetchDocuments();
    return { success: true };
  } catch (error) {
    console.error("Error uploading document:", error);
    return { success: false, error };
  }
};

  const updateDocument = async (fileId, data) => {
    try {
      await documentsAPI.update(fileId, data);
      await fetchDocuments();
      return { success: true };
    } catch (error) {
      console.error("Error updating document:", error);
      return { success: false, error };
    }
  };

  const deleteDocument = async (fileId) => {
    try {
      await documentsAPI.delete(fileId);
      await fetchDocuments();
      return { success: true };
    } catch (error) {
      console.error("Error deleting document:", error);
      return { success: false, error };
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [deptId]);

  return {
    documents,
    loading,
    fetchDocuments,
    uploadDocument,
    updateDocument,
    deleteDocument,
  };
};