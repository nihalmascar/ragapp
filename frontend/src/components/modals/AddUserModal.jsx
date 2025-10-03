import { useState } from 'react';

export default function AddUserModal({ isOpen, onClose, onCreateUser }) {
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    department_id: 1,
    is_admin: false
  });

  const handleSave = async () => {
    if (!newUser.username || !newUser.email || !newUser.password) {
      alert("Please fill in all fields");
      return;
    }

    const result = await onCreateUser(
      newUser.username,
      newUser.email,
      newUser.password,
      newUser.department_id,
      newUser.is_admin
    );

    if (result.success) {
      alert("User created successfully");
      handleClose();
    } else {
      const errorMsg = result.error?.response?.data?.detail || "Error creating user";
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleClose = () => {
    setNewUser({ 
      username: '', 
      email: '', 
      password: '', 
      department_id: 1, 
      is_admin: false 
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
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

        <div className="form-section">
          <label className="form-label">Admin Privileges</label>
          <div className="admin-toggle-container">
            <button
              type="button"
              onClick={() => setNewUser({...newUser, is_admin: !newUser.is_admin})}
              className={`admin-toggle ${newUser.is_admin ? 'admin' : 'non-admin'}`}
            >
              {newUser.is_admin ? 'Admin' : 'Regular User'}
            </button>
          </div>
        </div>

        <div className="modal-buttons">
          <button onClick={handleClose} className="btn-cancel">
            Cancel
          </button>
          <button onClick={handleSave} className="btn-save">
            Create User
          </button>
        </div>
      </div>
    </div>
  );
}