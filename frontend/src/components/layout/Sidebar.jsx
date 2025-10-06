import React from 'react';
import { 
  X, User, FileText, Mail, Upload, Plus, 
  ChevronDown, ChevronRight, UserPlus, List, Eye 
} from 'lucide-react';
import ProfileSection from './ProfileSection';


export default function Sidebar({
  isOpen,
  onToggle,
  currentUser,
  onLogout,
  canCreateNewChat,
  onNewChat,
  sessions,
  activeSession,
  onChatSelect,
  onAddNewUser,
  onUserList,
  onUploadDocument,
  onViewDocuments,
  isAdmin = false,
}) {
  const [isUsersOpen, setIsUsersOpen] = React.useState(false);
  const [isDocumentsOpen, setIsDocumentsOpen] = React.useState(false);
  const [isChatsOpen, setIsChatsOpen] = React.useState(false);

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h1 className="sidebar-title">RAG Chat</h1>
        <button onClick={onToggle} className="sidebar-toggle-btn">
          <X size={24} />
        </button>
      </div>
      
      <nav className="sidebar-nav">
        <ul className="sidebar-menu">
          {/* New Chat Button */}
          <li>
            <button
              onClick={onNewChat}
              className="sidebar-menu-item new-chat-btn"
              disabled={!canCreateNewChat}
              style={{ 
                opacity: canCreateNewChat ? 1 : 0.5, 
                cursor: canCreateNewChat ? 'pointer' : 'not-allowed' 
              }}
            >
              <Plus size={20} className="sidebar-menu-icon" />
              <span className="sidebar-menu-label">New Chat</span>
            </button>
          </li>

          {/* Users Dropdown - Only show for admins */}
          {isAdmin && (
            <li>
              <button
                onClick={() => setIsUsersOpen(!isUsersOpen)}
                className="sidebar-menu-item dropdown-toggle"
              >
                <User size={20} className="sidebar-menu-icon" />
                <span className="sidebar-menu-label">Users</span>
                {isUsersOpen ? (
                  <ChevronDown size={16} className="dropdown-icon" />
                ) : (
                  <ChevronRight size={16} className="dropdown-icon" />
                )}
              </button>
              
              {isUsersOpen && (
                <ul className="dropdown-menu">
                  <li>
                    <button onClick={onAddNewUser} className="dropdown-item">
                      <UserPlus size={16} className="dropdown-item-icon" />
                      <span>Add New User</span>
                    </button>
                  </li>
                  <li>
                    <button onClick={onUserList} className="dropdown-item">
                      <List size={16} className="dropdown-item-icon" />
                      <span>User List</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          )}

          {/* Documents Dropdown - Only show for admins */}
          {isAdmin && (
            <li>
              <button
                onClick={() => setIsDocumentsOpen(!isDocumentsOpen)}
                className="sidebar-menu-item dropdown-toggle"
              >
                <FileText size={20} className="sidebar-menu-icon" />
                <span className="sidebar-menu-label">Documents</span>
                {isDocumentsOpen ? (
                  <ChevronDown size={16} className="dropdown-icon" />
                ) : (
                  <ChevronRight size={16} className="dropdown-icon" />
                )}
              </button>
              
              {isDocumentsOpen && (
                <ul className="dropdown-menu">
                  <li>
                    <button onClick={onUploadDocument} className="dropdown-item">
                      <Upload size={16} className="dropdown-item-icon" />
                      <span>Upload Document</span>
                    </button>
                  </li>
                  <li>
                    <button onClick={onViewDocuments} className="dropdown-item">
                      <Eye size={16} className="dropdown-item-icon" />
                      <span>View Documents</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          )}

          {/* Chats Dropdown - Available for all users */}
          <li>
            <button
              onClick={() => setIsChatsOpen(!isChatsOpen)}
              className="sidebar-menu-item dropdown-toggle"
            >
              <Mail size={20} className="sidebar-menu-icon" />
              <span className="sidebar-menu-label">Chats</span>
              {isChatsOpen ? (
                <ChevronDown size={16} className="dropdown-icon" />
              ) : (
                <ChevronRight size={16} className="dropdown-icon" />
              )}
            </button>
            
            {isChatsOpen && (
              <ul className="dropdown-menu dropdown-scrollable">
                {sessions.length > 0 ? (
                  sessions.map((session) => (
                    <li key={session.id}>
                      <button
                        onClick={() => onChatSelect(session.id)}
                        className={`dropdown-item ${activeSession === session.id ? 'active' : ''}`}
                      >
                        <Mail size={16} className="dropdown-item-icon" />
                        <span className="dropdown-item-text">
                          {session.title || `Chat ${session.id}`}
                        </span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="dropdown-item-empty">No previous chats</li>
                )}
              </ul>
            )}
          </li>
        </ul>
      </nav>

      <ProfileSection currentUser={currentUser} onLogout={onLogout} />
    </div>
  );
}