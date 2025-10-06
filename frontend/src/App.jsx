import { useState } from 'react';
import './App.css';
import { useSessions } from './hooks/useSessions';
import { useDocuments } from './hooks/useDocument';
import { useUsers } from './hooks/useUsers';
import { documentsAPI } from './services/api';

// Layout Components
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';

// Modal Components
import UploadDocumentModal from './components/modals/UploadDocumentModal';
import DocumentListModal from './components/modals/DocumentListModal';
import DocumentViewModal from './components/modals/DocumentViewModal';
import AddUserModal from './components/modals/AddUserModal';
import UserListModal from './components/modals/UserListModal';

// Other Components
import ChatBox from './components/chatbox/ChatBox';
import EmptyState from './components/common/EmptyState';

export default function App() {
  // UI State
  const [isOpen, setIsOpen] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showUserListModal, setShowUserListModal] = useState(false);
  const [showDocumentListModal, setShowDocumentListModal] = useState(false);
  const [showDocumentViewModal, setShowDocumentViewModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  // Current logged-in user
  const [currentUser] = useState(() => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  });

  // Department from current user
  const deptId = currentUser?.department_id || 1;
  const userId = currentUser?.id;

  // Custom Hooks - now passing userId to useSessions
  const {
    sessions,
    activeSession,
    canCreateNewChat,
    isTemporarySession,
    createNewSession,
    saveTemporarySession,
    handleMessageSent,
    selectSession,
  } = useSessions(deptId, userId);

// In App.jsx
  const {
    documents,
    uploadDocument,
    updateDocument,
    deleteDocument,
  } = useDocuments(deptId, userId);  // Pass userId to the hook

  const {
    users,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    setUsers,
  } = useUsers();

  // Event Handlers
  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      localStorage.removeItem('user');
      window.location.href = '/login';
      localStorage.removeItem('loginTime');
    }
  };

  const handleViewDocument = async (doc) => {
    try {
      const res = await documentsAPI.get(doc.id);
      setSelectedDocument(res.data);
      setShowDocumentViewModal(true);
    } catch (error) {
      console.error("Error fetching document details:", error);
    }
  };

  const handleUserFieldChange = (userId, field, value) => {
    setUsers(users.map(u => 
      u.id === userId ? {...u, [field]: value} : u
    ));
  };

  const handleOpenUserModal = () => {
    setShowUserModal(true);
  };

  const handleOpenUserListModal = async () => {
    await fetchUsers();
    setShowUserListModal(true);
  };
  
  const handleCloseUserListModal = async () => {
    await fetchUsers();
    setShowUserListModal(false);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        isOpen={isOpen}
        onToggle={() => setIsOpen(!isOpen)}
        currentUser={currentUser}
        onLogout={handleLogout}
        canCreateNewChat={canCreateNewChat}
        onNewChat={createNewSession}
        sessions={sessions}
        activeSession={activeSession}
        onChatSelect={selectSession}
        onAddNewUser={handleOpenUserModal}
        onUserList={handleOpenUserListModal}
        onUploadDocument={() => setShowUploadModal(true)}
        onViewDocuments={() => setShowDocumentListModal(true)}
        isAdmin={currentUser?.is_admin || false}
      />

      {/* Main Content */}
      <div className="main-content">
        <Header isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} />

        <main className="content">
          {activeSession ? (
            <ChatBox 
              deptId={deptId} 
              sessionId={activeSession} 
              userId={userId}
              isTemporarySession={isTemporarySession}
              saveTemporarySession={saveTemporarySession}
              onMessageSent={handleMessageSent}
            />
          ) : (
            <EmptyState />
          )}
        </main>
      </div>

      {/* Modals */}
          <UploadDocumentModal
      isOpen={showUploadModal}
      onClose={() => setShowUploadModal(false)}
      onUpload={(file, heading, startDate, endDate) => 
        uploadDocument(file, heading, startDate, endDate, userId)
      }
    />

      <DocumentListModal
        isOpen={showDocumentListModal}
        onClose={() => setShowDocumentListModal(false)}
        documents={documents}
        onViewDocument={handleViewDocument}
        onDeleteDocument={deleteDocument}
      />

      <DocumentViewModal
        isOpen={showDocumentViewModal}
        onClose={() => {
          setShowDocumentViewModal(false);
          setSelectedDocument(null);
        }}
        document={selectedDocument}
        onUpdate={updateDocument}
      />

      <AddUserModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        onCreateUser={createUser}
      />

      <UserListModal
        isOpen={showUserListModal}
        onClose={handleCloseUserListModal}
        users={users}
        onUpdateUser={updateUser}
        onDeleteUser={deleteUser}
        onToggleUserStatus={toggleUserStatus}
        onUserFieldChange={handleUserFieldChange}
      />
    </div>
  );
}