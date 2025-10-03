import { useState } from 'react';
import { User, Edit2, Save, Trash2 } from 'lucide-react';

export default function UserListModal({ 
  isOpen, 
  onClose, 
  users, 
  onUpdateUser, 
  onDeleteUser,
  onUserFieldChange 
}) {
  const [editingUserId, setEditingUserId] = useState(null);

  if (!isOpen) return null;

  const handleSaveEdit = async (user) => {
    const result = await onUpdateUser(user.id, {
      username: user.username,
      email: user.email,
      department_id: user.department_id,
      is_admin: user.is_admin,
    });

    if (result.success) {
      alert("User updated successfully");
      setEditingUserId(null);
    } else {
      alert("Error updating user");
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    const result = await onDeleteUser(userId);
    if (result.success) {
      alert("User deleted successfully");
    } else {
      alert("Error deleting user");
    }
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
                        <button
                          type="button"
                          onClick={() => onUserFieldChange(user.id, 'is_admin', !user.is_admin)}
                          className={`admin-toggle-inline ${user.is_admin ? 'admin' : 'non-admin'}`}
                        >
                          {user.is_admin ? 'Admin' : 'Regular User'}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="user-item-name">{user.username}</span>
                        <span className="user-item-email">{user.email}</span>
                        <span className={`user-role-badge ${user.is_admin ? 'admin' : 'user'}`}>
                          {user.is_admin ? 'Admin' : 'User'}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="user-item-actions">
                    {editingUserId === user.id ? (
                      <button
                        onClick={() => handleSaveEdit(user)}
                        className="btn-icon btn-success"
                        title="Save"
                      >
                        <Save size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditingUserId(user.id)}
                        className="btn-icon"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(user.id)}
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
          <button onClick={onClose} className="btn-cancel">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}