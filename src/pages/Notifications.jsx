import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { NotificationsSkeleton } from "../components/Skeletons";

// Notifications should be fetched from notifications API
const mockNotifications = [];

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // TODO: Fetch notifications from API
    // const data = await notificationsAPI.getAll();
    // setNotifications(data);
    setNotifications(mockNotifications);
    markAllAsRead();
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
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
    if (!notification.read) {
      markAsRead(notification.id);
    }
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
      case "low": return "border-l-green-500";
      default: return "border-l-gray-500";
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === "unread") return !notif.read;
    if (filter === "read") return notif.read;
    return true;
  });

  const unreadCount = notifications.filter(notif => !notif.read).length;

  if (loading) {
    return (
      <Layout>
        <NotificationsSkeleton />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="text-gray-900 dark:text-white mt-12">
        <div className="bg-gradient-to-b from-white to-[#F8F8F8] dark:from-[#121212] dark:to-black rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-sm pb-12 sm:pb-16">
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold mb-4 sm:mb-6 text-[#BD984D]">
          {unreadCount > 0 && `(${unreadCount})`}
          </h2>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Stay updated with your investment activities
            </p>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="bg-[#BD984D] text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-400 transition-colors text-sm"
              >
                Mark All as Read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="w-full mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
            <div className="flex flex-wrap gap-4">
              {["all", "unread", "read"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-6 py-3 whitespace-nowrap transition-colors duration-200 text-sm font-medium ${filter === tab
                    ? "text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2a2a2a] border-b-2 border-[#BD984D]"
                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                >
                  {tab} {tab === "unread" && unreadCount > 0 && `(${unreadCount})`}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-6 pb-8">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔔</div>
                <h3 className="text-xl font-medium text-gray-500 dark:text-gray-400 mb-2">No notifications</h3>
                <p className="text-gray-500 dark:text-gray-500">You're all caught up!</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`bg-gray-50 dark:bg-black rounded-2xl border border-gray-200 dark:border-gray-700 p-6 cursor-pointer transition-all hover:border-[#BD984D] hover:shadow-md flex items-start gap-5 ${!notification.read ? 'border-l-4' : 'border-l-4'
                    } ${getPriorityColor(notification.priority)}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="text-3xl flex-shrink-0 mt-1">
                    {notification.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className={`font-semibold text-base ${!notification.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                        {notification.title}
                      </h3>
                      <span className="text-sm text-gray-500 dark:text-gray-500 flex-shrink-0 ml-4">
                        {getTimeAgo(notification.timestamp)}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{notification.message}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#BD984D] font-medium capitalize">
                        {notification.type} • {notification.priority} priority
                      </span>
                      {!notification.read && (
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notification.id);
                    }}
                    className="text-gray-400 hover:text-red-500 transition-colors text-xl ml-4"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="text-right mt-8">
            <button className="text-[#BD984D] hover:underline text-sm font-medium">
              View all
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}