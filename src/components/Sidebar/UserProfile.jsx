import { Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const UserProfile = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, isAnimating } = useTheme();

  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200/50 dark:border-white/5">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={user.avatar}
          alt={user.username}
          className="w-10 h-10 rounded-full object-cover ring-2 ring-crimson-light/30 dark:ring-crimson/30"
        />
        <div className="min-w-0">
          <h3 className="font-semibold text-charcoal dark:text-white truncate">
            {user.username}
          </h3>
          <p className="text-xs text-green-500">Online</p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={toggleTheme}
          className={`btn-icon ${isAnimating ? 'animate-theme-spin' : ''}`}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-charcoal" />
          )}
        </button>
        <button onClick={logout} className="btn-icon" title="Logout">
          <LogOut className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>
    </div>
  );
};

export default UserProfile;
