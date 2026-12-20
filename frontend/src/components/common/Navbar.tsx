import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/api';
import { NotificationItem } from '../../types';
import { Plane, LogOut, Bell, Check } from 'lucide-react';
import { isDemoModeActive } from '../../services/demoFallback';

export const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }
    notificationApi
      .getMy()
      .then((res) => setNotifications(res.data))
      .catch(() => {});
  }, [isAuthenticated, user?.username]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = async (id: number) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-2 text-white shadow-lg shadow-cyan-500/20 flex items-center justify-center">
            <Plane className="w-5 h-5 transform rotate-45" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Air<span className="text-cyan-400">Trace</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {isDemoModeActive() && (
            <span
              title="Demo mode active"
              className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium"
            >
              Demo Mode
            </span>
          )}

          {isAuthenticated && user ? (
            <>
              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifs((s) => !s)}
                  className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl p-3 space-y-2 z-50">
                    <div className="flex items-center justify-between text-xs font-bold text-white border-b border-slate-800 pb-2">
                      <span>Alerts &amp; Pickup Updates</span>
                      <button
                        type="button"
                        onClick={() => setShowNotifs(false)}
                        className="text-slate-400 hover:text-white text-[11px]"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 py-3 text-center">No notifications yet.</p>
                    ) : (
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-2.5 rounded-lg border text-xs ${
                              n.isRead
                                ? 'bg-slate-950/60 border-slate-800 text-slate-400'
                                : 'bg-cyan-500/10 border-cyan-500/30 text-slate-100'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-bold">{n.title}</span>
                              {!n.isRead && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkRead(n.id)}
                                  className="text-cyan-400 hover:text-cyan-300"
                                  title="Mark as read"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-300 mt-0.5">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2.5 bg-slate-800/60 border border-slate-700/60 rounded-full py-1 px-3">
                <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-400 flex items-center justify-center text-xs font-bold">
                  {user.fullName ? user.fullName.charAt(0) : 'U'}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-100">{user.fullName}</div>
                  <div className="text-[10px] font-mono text-cyan-400 uppercase">
                    {user.role.replace('ROLE_', '')}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-lg"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
