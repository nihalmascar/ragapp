import { useState } from 'react';
import { User, Edit2, Save, Trash2, X } from 'lucide-react';

export default function UserListModal({ 
  isOpen, 
  onClose, 
  users, 
  onUpdateUser, 
  onDeleteUser,
  onUserFieldChange,
}) {
  const [editingUserId, setEditingUserId] = useState(null);

  if (!isOpen) return null;

  const handleSaveEdit = async (user) => {
    const result = await onUpdateUser(user.id, {
      username: user.username,
      email: user.email,
      department_id: user.department_id,
      is_admin: user.is_admin,
      status: user.status,
    });

    if (result.success) {
      alert("User updated successfully");
      setEditingUserId(null);
    } else {
      alert("Error updating user");
    }
  };

  const handleDelete = async (userId) => {
    const user = users.find(u => u.id === userId);
    
    if (!confirm(`⚠️ PERMANENTLY DELETE "${user.username}"?\n\nThis action CANNOT be undone!`)) {
      return;
    }

    // Double confirmation for safety
    if (!confirm(`Are you ABSOLUTELY SURE you want to permanently delete "${user.username}"?`)) {
      return;
    }

    const result = await onDeleteUser(userId);
    if (result.success) {
      alert("User permanently deleted");
    } else {
      const errorMsg = result.error?.response?.data?.detail || "Error deleting user";
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
  };

  const handleClose = () => {
    setEditingUserId(null); // Reset editing state when closing modal
    onClose();
  };

  return (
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
                          onChange={(e) => onUserFieldChange(user.id, 'username', e.target.value)}
                          className="user-edit-input"
                          placeholder="Username"
                        />
                        <input
                          type="email"
                          value={user.email}
                          onChange={(e) => onUserFieldChange(user.id, 'email', e.target.value)}
                          className="user-edit-input"
                          placeholder="Email"
                        />
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => onUserFieldChange(user.id, 'is_admin', !user.is_admin)}
                            className={`admin-toggle-inline ${user.is_admin ? 'admin' : 'non-admin'}`}
                            style={{ minWidth: '120px' }}
                          >
                            {user.is_admin ? 'Admin' : 'User'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUserFieldChange(user.id, 'status', user.status === 'active' ? 'inactive' : 'active')}
                            className={`status-toggle ${user.status === 'active' ? 'active' : 'inactive'}`}
                            style={{ minWidth: '120px', cursor: 'pointer' }}
                          >
                            {user.status === 'active' ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="user-item-name">{user.username}</span>
                        <span className="user-item-email">{user.email}</span>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span 
                            className={`user-role-badge ${user.is_admin ? 'admin' : 'user'}`}
                            style={{ minWidth: '120px', textAlign: 'center' }}
                          >
                            {user.is_admin ? 'Admin' : 'User'}
                          </span>
                          <span 
                            className={`status-label ${user.status === 'active' ? 'active' : 'inactive'}`}
                            style={{ minWidth: '120px', textAlign: 'center' }}
                          >
                            {user.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="user-item-actions">
                    {editingUserId === user.id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(user)}
                          className="btn-icon btn-success"
                          title="Save"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn-icon"
                          title="Cancel"
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setEditingUserId(user.id)}
                          className="btn-icon"
                          title="Edit"
                          disabled={user.id === 1}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="btn-icon btn-danger"
                          title="Permanently Delete User"
                          disabled={user.id === 1}
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-list">No users found</p>
          )}
        </div>

        <div className="modal-buttons">
          <button onClick={handleClose} className="btn-cancel">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}