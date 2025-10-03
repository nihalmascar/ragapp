import { Menu } from 'lucide-react';

export default function Header({ isOpen, onToggle }) {
  return (
    <header className="header">
      {!isOpen && (
        <button onClick={onToggle} className="header-toggle-btn">
          <Menu size={24} />
        </button>
      )}
      <h2 className="header-title">Welcome</h2>
    </header>
  );
}