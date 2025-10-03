import { User, LogOut } from 'lucide-react';

export default function ProfileSection({ currentUser, onLogout }) {
  return (
    <div className="sidebar-profile">
      <div className="profile-info">
        <div className="profile-avatar">
          <User size={20} />
        </div>
        <div className="profile-details">
          <div className="profile-name">{currentUser.username}</div>
          <div className="profile-email">{currentUser.email}</div>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="logout-btn"
        title="Logout"
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}