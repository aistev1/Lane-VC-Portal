// NotificationsAdmin.js
import React, { useState, useEffect } from "react";
import Layout from "../../components/admin/Layout.jsx";
import { useNavigate } from "react-router-dom";
import { NotificationsSkeleton } from "../../components/Skeletons";

// Mock notification data
const mockNotifications = [
  {
    id: 1,
    type: "investment",
    title: "New Investment Opportunity",
    message: "A new startup in Electric Trucks is looking for investors",
    timestamp: "2024-01-15T10:30:00Z",
    read: false,
    actionUrl: "/admin/assets",
    icon: "💰",
    priority: "high"
  },
  {
    id: 2,
    type: "document",
    title: "Document Uploaded",
    message: "Q4 2024 financial report has been uploaded",
    timestamp: "2024-01-15T09:15:00Z",
    read: false,
    actionUrl: "/admin/documents",
    icon: "📄",
    priority: "medium"
  },
  {
    id: 3,
    type: "security",
    title: "Security Alert",
    message: "New login from unknown device detected",
    timestamp: "2024-01-14T18:45:00Z",
    read: true,
    actionUrl: "/admin/settings",
    icon: "🔒",
    priority: "high"
  },
  {
    id: 4,
    type: "meeting",
    title: "Meeting Reminder",
    message: "Quarterly investor meeting tomorrow at 2:00 PM",
    timestamp: "2024-01-14T14:20:00Z",
    read: true,
    actionUrl: "/admin/dashboard",
    icon: "📅",
    priority: "medium"
  },
  {
    id: 5,
    type: "portfolio",
    title: "Portfolio Update",
    message: "Your portfolio value increased by 5.2% today",
    timestamp: "2024-01-14T10:00:00Z",
    read: true,
    actionUrl: "/admin/assets",
    icon: "📈",
    priority: "low"
  }
];

export default function NotificationsAdmin() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filter, setFilter] = useState("all"); // all, unread, read

  useEffect(() => {
    // In real app, this would come from an API
    setNotifications(mockNotifications);
    
    // Mark all as read when user visits the page
    markAllAsRead();
  }, []);

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const handleNotificationClick = (notification) => {
    // Mark as read when clicked
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Navigate to the relevant page
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return `${Math.floor(diffInHours / 168)}w ago`;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "border-l-red-500";
      case "medium": return "border-l-yellow-500";
      case "low": return "border-l-blue-500";
      default: return "border-l-gray-500";
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === "unread") return !notif.read;
    if (filter === "read") return notif.read;
    return true;
  });

  const unreadCount = notifications.filter(notif => !notif.read).length;

  const handleLogout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("adminAuth");
    sessionStorage.removeItem("cachedUser");
    navigate("/admin-login");
  };

  return (
    <Layout handleLogout={handleLogout} notificationCount={unreadCount}>
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white pt-20 md:pt-0 md:ml-64">
        {/* Mobile Header */}
        <div className="md:hidden p-4 bg-white dark:bg-black fixed top-0 left-0 w-full z-20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="text-3xl focus:outline-none text-[#BD984D]"
            >
              ≡
            </button>
            <h2 className="text-xl text-[#BD984D] flex-1 text-center">
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </h2>
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-300 dark:border-gray-600">
              <img
                src="/dp.JPG"
                alt="Admin Profile"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Dropdown */}
        {isDropdownOpen && (
          <div className="md:hidden absolute top-16 left-0 w-48 bg-white dark:bg-black p-4 z-50 shadow-lg border border-[#BD984D] rounded-br-xl">
            <nav>
              <ul className="space-y-2">
                <li>
                  <a href="/admin/dashboard" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/home.png" alt="Dashboard" width="20" /></span> Dashboard
                  </a>
                </li>
                <li>
                  <a href="/admin/documents" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/Documents.png" alt="Documents" width="20" /></span> Documents
                  </a>
                </li>
                <li>
                  <a href="/admin/assets" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/assets.png" alt="Assets" width="20" /></span> Assets
                  </a>
                </li>
                <li>
                  <a href="/investors" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/investors.png" alt="Investors" width="20" /></span> Investors
                  </a>
                </li>
                <li>
                  <a href="/admin/notifications" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#BD984D] hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/notifications.png" alt="Notifications" width="20" /></span> Notifications
                  </a>
                </li>
                <li>
                  <a href="/admin/settings" className="flex items-center p-2 border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200">
                    <span className="mr-2"><img src="/settings.png" alt="Settings" width="20" /></span> Settings
                  </a>
                </li>
                <li className="mt-4 pt-2 border-t border-gray-300 dark:border-gray-700">
                  <button
                    onClick={handleLogout}
                    className="flex items-center p-2 w-full border border-[#BD984D] rounded-full text-[#2C2C2C] dark:text-white hover:bg-[#BD984D] hover:text-black transition-colors duration-200"
                  >
                    <span className="mr-2"><img src="/logout.png" alt="Logout" width="20" /></span> Logout
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}

        <div className="p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8 hidden md:block">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-[#BD984D] mb-2">
                    Notifications {unreadCount > 0 && `(${unreadCount})`}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">Stay updated with admin activities and alerts</p>
                </div>
                <div className="flex gap-4">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="bg-[#BD984D] text-black px-4 py-2 rounded-lg font-semibold hover:bg-[#d4b15d] transition-colors"
                    >
                      Mark All as Read
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-4 mb-6 border-b border-gray-300 dark:border-gray-700 pb-4">
              {["all", "unread", "read"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 rounded-lg font-semibold capitalize transition-colors ${
                    filter === tab
                      ? "bg-[#BD984D] text-black"
                      : "bg-[#F0F0F0] dark:bg-[#232323] text-gray-600 dark:text-gray-400 hover:text-[#2C2C2C] dark:hover:text-white"
                  }`}
                >
                  {tab} {tab === "unread" && unreadCount > 0 && `(${unreadCount})`}
                </button>
              ))}
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔔</div>
                  <h3 className="text-xl text-gray-600 dark:text-gray-400 mb-2">No notifications</h3>
                  <p className="text-gray-500 dark:text-gray-500">You're all caught up!</p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`bg-white dark:bg-[#232323] rounded-xl border border-gray-300 dark:border-gray-700 p-4 cursor-pointer transition-all hover:border-[#BD984D] hover:shadow-lg ${
                      !notification.read ? 'bg-[#F8F8F8] dark:bg-[#2a2a2a] border-l-4' : 'border-l-4'
                    } ${getPriorityColor(notification.priority)}`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-2xl flex-shrink-0">
                        {notification.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className={`font-semibold ${!notification.read ? 'text-[#2C2C2C] dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                            {notification.title}
                          </h3>
                          <span className="text-sm text-gray-500 flex-shrink-0 ml-2">
                            {getTimeAgo(notification.timestamp)}
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">{notification.message}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#BD984D] capitalize">
                            {notification.type} • {notification.priority} priority
                          </span>
                          {!notification.read && (
                            <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}