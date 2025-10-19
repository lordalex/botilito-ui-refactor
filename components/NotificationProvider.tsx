"use client";
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
interface Notification { id: number; message: string; read: boolean; timestamp: string; }
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (message: string) => void;
  markAsRead: (id: number) => void;
  clearAll: () => void;
}
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const unreadCount = notifications.filter(n => !n.read).length;
    const addNotification = useCallback((message: string) => {
        const newNotification: Notification = { id: Date.now(), message, read: false, timestamp: new Date().toISOString() };
        setNotifications(prev => [newNotification, ...prev]);
    }, []);
    const markAsRead = useCallback((id: number) => { setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n)); }, []);
    const clearAll = useCallback(() => setNotifications([]), []);
    const value = { notifications, unreadCount, addNotification, markAsRead, clearAll };
    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
export const useNotifications = (): NotificationContextType => {
    const context = useContext(NotificationContext);
    if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
    return context;
};
