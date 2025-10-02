import { useState, useEffect } from 'react';
import { Menu, X, User, FileText, Mail, Upload, Plus, ChevronDown, ChevronRight, UserPlus, List, Eye, Trash2, Edit2, Save } from 'lucide-react';
import './App.css';
import axios from "axios";
import ChatBox from "./components/chatbox";

export default function App() {
  const [isOpen, setIsOpen] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showUserListModal, setShowUserListModal] = useState(false);
  const [showDocumentListModal, setShowDocumentListModal] = useState(false);
  const [showDocumentViewModal, setShowDocumentViewModal] = useState(false);
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [documentHeading, setDocumentHeading] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Dropdown states
  const [isUsersOpen, setIsUsersOpen] = useState(false);
  const [isDocumentsOpen, setIsDocumentsOpen] = useState(false);
  const [isChatsOpen, setIsChatsOpen] = useState(false);

  // Chat & Session Management
  const [deptId, setDeptId] = useState(1);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);

  // Document Management
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isEditingDocument, setIsEditingDocument] = useState(false);

  // User Management
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    department_id: 1
  });

  useEffect(() => {
    fetchSessions();
  }, [deptId]);

  useEffect(() => {
    fetchDocuments();
  }, [deptId]);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/sessions?dept_id=${deptId}`);
      setSessions(res.data);
      if (res.data.length > 0 && !activeSession) {
        setActiveSession(res.data[0].id);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/files?dept_id=${deptId}`);
      setDocuments(res.data);
    } catch (error) {
      console.error("Error fetching documents:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/users`);
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

    const newSession = async () => {
    try {
      const formData = new FormData();
      formData.append("dept_id", deptId);
      formData.append("title", "New Chat");
      const res = await axios.post("http://localhost:8000/sessions", formData);
      // await fetchSessions();
      setActiveSession(res.data.id);
    } catch (error) {
      console.error("Error creating new session:", error);
    }
  };


  // Document Handlers
  const handleUploadClick = (e) => {
    e.preventDefault();
    setShowUploadModal(true);
  };

  const handleViewDocumentsClick = (e) => {
    e.preventDefault();
    setShowDocumentListModal(true);
    fetchDocuments();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setFileName(file.name);
      setDocumentHeading(file.name.replace('.pdf', ''));
    }
  };

  const handleSaveDocument = async () => {
    if (!uploadedFile || !documentHeading || !startDate || !endDate) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile);
      formData.append("dept_id", deptId);
      formData.append("file_heading", documentHeading);
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);

      await axios.post("http://localhost:8000/upload", formData);
      alert("File uploaded successfully");
      
      setShowUploadModal(false);
      setUploadedFile(null);
      setFileName('');
      setDocumentHeading('');
      setStartDate('');
      setEndDate('');
      fetchDocuments();
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Error uploading file");
    }
  };

  const handleViewDocument = async (doc) => {
    try {
      const res = await axios.get(`http://localhost:8000/files/${doc.id}`);
      setSelectedDocument(res.data);
      setShowDocumentViewModal(true);
      setIsEditingDocument(false);
    } catch (error) {
      console.error("Error fetching document details:", error);
    }
  };

  const handleToggleDocumentStatus = async () => {
    if (!selectedDocument) return;
    
    try {
      const newStatus = selectedDocument.status === 'active' ? 'inactive' : 'active';
      await axios.put(`http://localhost:8000/files/${selectedDocument.id}`, 
        new URLSearchParams({ status: newStatus })
      );
      setSelectedDocument({...selectedDocument, status: newStatus});
      fetchDocuments();
    } catch (error) {
      console.error("Error updating document status:", error);
    }
  };

  const handleSaveDocumentEdit = async () => {
    try {
      const formData = new URLSearchParams();
      formData.append("file_heading", selectedDocument.file_heading);
      formData.append("start_date", selectedDocument.start_date);
      formData.append("end_date", selectedDocument.end_date);
      formData.append("status", selectedDocument.status);

      await axios.put(`http://localhost:8000/files/${selectedDocument.id}`, formData);
      alert("Document updated successfully");
      setIsEditingDocument(false);
      fetchDocuments();
    } catch (error) {
      console.error("Error updating document:", error);
      alert("Error updating document");
    }
  };

  const handleDeleteDocument = async (fileId) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      await axios.delete(`http://localhost:8000/files/${fileId}`);
      alert("Document deleted successfully");
      fetchDocuments();
      if (showDocumentViewModal && selectedDocument?.id === fileId) {
        setShowDocumentViewModal(false);
      }
    } catch (error) {
      console.error("Error deleting document:", error);
      alert("Error deleting document");
    }
  };

  const handleOpenDocumentInNewWindow = (filename) => {
    window.open(`http://localhost:8000/uploads/${encodeURIComponent(filename)}`, '_blank', 'width=800,height=600');
  };

  const handleCancelUpload = () => {
    setShowUploadModal(false);
    setUploadedFile(null);
    setFileName('');
    setDocumentHeading('');
    setStartDate('');
    setEndDate('');
  };

  // User Handlers
  const handleAddNewUser = () => {
    setShowUserModal(true);
  };

  const handleUserList = () => {
    setShowUserListModal(true);
    fetchUsers();
  };

  const handleSaveNewUser = async () => {
    if (!newUser.username || !newUser.email || !newUser.password) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("username", newUser.username);
      formData.append("email", newUser.email);
      formData.append("password", newUser.password);
      formData.append("department_id", newUser.department_id);

      await axios.post("http://localhost:8000/users", formData);
      alert("User created successfully");
      setShowUserModal(false);
      setNewUser({ username: '', email: '', password: '', department_id: 1 });
      if (showUserListModal) fetchUsers();
    } catch (error) {
      console.error("Error creating user:", error);
      if (error.response?.data?.detail) {
        alert(`Error: ${error.response.data.detail}`);
      } else {
        alert("Error creating user");
      }
    }
  };

  const handleEditUser = (userId) => {
    setEditingUserId(userId);
  };

  const handleSaveUserEdit = async (user) => {
    try {
      const formData = new URLSearchParams();
      formData.append("username", user.username);
      formData.append("email", user.email);
      formData.append("department_id", user.department_id);

      await axios.put(`http://localhost:8000/users/${user.id}`, formData);
      alert("User updated successfully");
      setEditingUserId(null);
      fetchUsers();
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Error updating user");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`http://localhost:8000/users/${userId}`);
      alert("User deleted successfully");
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Error deleting user");
    }
  };

  const handleUserFieldChange = (userId, field, value) => {
    setUsers(users.map(u => 
      u.id === userId ? {...u, [field]: value} : u
    ));
  };

  const handleCancelUserModal = () => {
    setShowUserModal(false);
    setNewUser({ username: '', email: '', password: '', department_id: 1 });
  };

  const handleChatSelect = (sessionId) => {
    setActiveSession(sessionId);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-title">RAG Chat</h1>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="sidebar-toggle-btn"
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            {/* New Chat Button */}
            <li>
              <button
                onClick={newSession}
                className="sidebar-menu-item new-chat-btn"
              >
                <Plus size={20} className="sidebar-menu-icon" />
                <span className="sidebar-menu-label">New Chat</span> {/* Need to disable this button in the beginning */}
              </button>
            </li>

            {/* Users Dropdown */}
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
                    <button
                      onClick={handleAddNewUser}
                      className="dropdown-item"
                    >
                      <UserPlus size={16} className="dropdown-item-icon" />
                      <span>Add New User</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={handleUserList}
                      className="dropdown-item"
                    >
                      <List size={16} className="dropdown-item-icon" />
                      <span>User List</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Documents Dropdown */}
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
                    <button
                      onClick={handleUploadClick}
                      className="dropdown-item"
                    >
                      <Upload size={16} className="dropdown-item-icon" />
                      <span>Upload Document</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={handleViewDocumentsClick}
                      className="dropdown-item"
                    >
                      <Eye size={16} className="dropdown-item-icon" />
                      <span>View Documents</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Chats Dropdown */}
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
                          onClick={() => handleChatSelect(session.id)}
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
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="header">
          {!isOpen && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="header-toggle-btn"
            >
              <Menu size={24} />
            </button>
          )}
          <h2 className="header-title">Welcome</h2>
        </header>

        <main className="content">
          {activeSession ? (
            <ChatBox deptId={deptId} sessionId={activeSession} />
          ) 
          : (
            <div className="empty-state">
              {/* <Mail size={48} className="empty-state-icon" />
              <p className="empty-state-text">Select a chat or create a new one to get started</p>
              <button onClick={newSession} className="empty-state-btn">
                <Plus size={20} />
                Start New Chat
              </button> */}
            </div>
          )
          }
        </main>
      </div>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Upload Document</h3>
            
            <div className="file-upload-section">
              <label className="file-upload-label">Choose PDF File</label>
              <div className="file-upload-area">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="file-upload-input"
                  id="file-upload"
                  accept=".pdf"
                />
                <label htmlFor="file-upload" className="file-upload-label-wrapper">
                  <Upload className="file-upload-icon" size={32} />
                  <span className="file-upload-text">
                    {uploadedFile ? uploadedFile.name : 'Click to upload PDF'}
                  </span>
                </label>
              </div>
            </div>

            {uploadedFile && (
              <>
                <div className="form-section">
                  <label className="form-label">Document Name</label>
                  <input
                    type="text"
                    value={documentHeading}
                    onChange={(e) => setDocumentHeading(e.target.value)}
                    className="form-input"
                    placeholder="Enter document name"
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="form-input"
                  />
                </div>
              </>
            )}

            <div className="modal-buttons">
              <button onClick={handleCancelUpload} className="btn-cancel">
                Cancel
              </button>
              <button
                onClick={handleSaveDocument}
                disabled={!uploadedFile || !documentHeading || !startDate || !endDate}
                className="btn-save"
              >
                Upload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Documents Modal */}
      {showDocumentListModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <h3 className="modal-title">Uploaded Documents</h3>
            
            <div className="document-list-container">
              {documents.length > 0 ? (
                <ul className="document-list-modal">
                  {documents.map((doc) => (
                    <li key={doc.id} className="document-list-item">
                      <FileText size={20} className="document-item-icon" />
                      <span className="document-item-name">{doc.file_heading || doc.filename}</span>
                      <div className="document-item-actions">
                        <button
                          onClick={() => handleViewDocument(doc)}
                          className="btn-icon"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          className="btn-icon btn-danger"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-list">No documents uploaded yet</p>
              )}
            </div>

            <div className="modal-buttons">
              <button onClick={() => setShowDocumentListModal(false)} className="btn-cancel">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document View/Edit Modal */}
      {showDocumentViewModal && selectedDocument && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header-with-actions">
              <h3 className="modal-title">Document Details</h3>
              <button
                onClick={() => setIsEditingDocument(!isEditingDocument)}
                className="btn-icon-header"
                title={isEditingDocument ? "Cancel Edit" : "Edit"}
              >
                <Edit2 size={20} />
              </button>
            </div>

            <div className="document-details-container">
              <div className="form-section">
                <label className="form-label">Document Name</label>
                {isEditingDocument ? (
                  <input
                    type="text"
                    value={selectedDocument.file_heading}
                    onChange={(e) => setSelectedDocument({...selectedDocument, file_heading: e.target.value})}
                    className="form-input"
                  />
                ) : (
                  <p className="form-display">{selectedDocument.file_heading}</p>
                )}
              </div>

              <div className="form-section">
                <label className="form-label">File Name</label>
                <p className="form-display">{selectedDocument.filename}</p>
              </div>

              <div className="form-section">
                <label className="form-label">Status</label>
                <div className="status-toggle-container">
                  <button
                    onClick={handleToggleDocumentStatus}
                    disabled={isEditingDocument}
                    className={`status-toggle ${selectedDocument.status === 'active' ? 'active' : 'inactive'}`}
                  >
                    {selectedDocument.status === 'active' ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>

              <div className="form-section">
                <label className="form-label">Start Date</label>
                {isEditingDocument ? (
                  <input
                    type="date"
                    value={selectedDocument.start_date || ''}
                    onChange={(e) => setSelectedDocument({...selectedDocument, start_date: e.target.value})}
                    className="form-input"
                  />
                ) : (
                  <p className="form-display">{selectedDocument.start_date || 'Not set'}</p>
                )}
              </div>

              <div className="form-section">
                <label className="form-label">End Date</label>
                {isEditingDocument ? (
                  <input
                    type="date"
                    value={selectedDocument.end_date || ''}
                    onChange={(e) => setSelectedDocument({...selectedDocument, end_date: e.target.value})}
                    className="form-input"
                  />
                ) : (
                  <p className="form-display">{selectedDocument.end_date || 'Not set'}</p>
                )}
              </div>

              <div className="form-section">
                <button
                  onClick={() => handleOpenDocumentInNewWindow(selectedDocument.filename)}
                  className="btn-view-document"
                >
                  <Eye size={16} />
                  Open Document in New Window
                </button>
              </div>
            </div>

            <div className="modal-buttons">
              <button onClick={() => setShowDocumentViewModal(false)} className="btn-cancel">
                Close
              </button>
              {isEditingDocument && (
                <button onClick={handleSaveDocumentEdit} className="btn-save">
                  <Save size={16} />
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add New User Modal */}
      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Add New User</h3>
            
            <div className="form-section">
              <label className="form-label">Username</label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                className="form-input"
                placeholder="Enter username"
              />
            </div>

            <div className="form-section">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                className="form-input"
                placeholder="Enter email"
              />
            </div>

            <div className="form-section">
              <label className="form-label">Password</label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                className="form-input"
                placeholder="Enter password"
              />
            </div>

            {/*<div className="form-section">
              <label className="form-label">Department</label>
              <select
                value={newUser.department_id}
                onChange={(e) => setNewUser({...newUser, department_id: Number(e.target.value)})}
                className="form-input"
              >
                <option value={1}>HR</option>
                <option value={2}>Engineering</option>
                <option value={3}>Compliance</option>
                <option value={4}>Risk</option>
              </select>
            </div>*/}

            <div className="modal-buttons">
              <button onClick={handleCancelUserModal} className="btn-cancel">
                Cancel
              </button>
              <button onClick={handleSaveNewUser} className="btn-save">
                Create User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User List Modal */}
      {showUserListModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <h3 className="modal-title">User List</h3>
            
            <div className="user-list-container">
              {users.length > 0 ? (
                <ul className="user-list-modal">
                  {users.map((user) => (
                    <li key={user.id} className="user-list-item">
                      <User size={20} className="user-item-icon" />
                      <div className="user-item-info-edit">
                        {editingUserId === user.id ? (
                          <>
                            <input
                              type="text"
                              value={user.username}
                              onChange={(e) => handleUserFieldChange(user.id, 'username', e.target.value)}
                              className="user-edit-input"
                              placeholder="Username"
                            />
                            <input
                              type="email"
                              value={user.email}
                              onChange={(e) => handleUserFieldChange(user.id, 'email', e.target.value)}
                              className="user-edit-input"
                              placeholder="Email"
                            />
                            <select
                              value={user.department_id}
                              onChange={(e) => handleUserFieldChange(user.id, 'department_id', Number(e.target.value))}
                              className="user-edit-input"
                            >
                              <option value={1}>HR</option>
                              <option value={2}>Engineering</option>
                              <option value={3}>Compliance</option>
                              <option value={4}>Risk</option>
                            </select>
                          </>
                        ) : (
                          <>
                            <span className="user-item-name">{user.username}</span>
                            <span className="user-item-email">{user.email}</span>
                          </>
                        )}
                      </div>
                      <div className="user-item-actions">
                        {editingUserId === user.id ? (
                          <button
                            onClick={() => handleSaveUserEdit(user)}
                            className="btn-icon btn-success"
                            title="Save"
                          >
                            <Save size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleEditUser(user.id)}
                            className="btn-icon"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="btn-icon btn-danger"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-list">No users found</p>
              )}
            </div>

            <div className="modal-buttons">
              <button onClick={() => setShowUserListModal(false)} className="btn-cancel">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}