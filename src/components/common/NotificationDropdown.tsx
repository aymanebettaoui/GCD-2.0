/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import {
  Bell,
  Check,
  CheckCheck,
  Microscope,
  FileSearch,
  AlertCircle,
  Award,
  Send,
  ExternalLink,
} from 'lucide-react';

interface NotificationDropdownProps {
  onSelectCandidature: (id: string) => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  onSelectCandidature,
}) => {
  const { notifications, unreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead } =
    useApplication();
  const { currentRole, currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeRole = currentRole || 'candidat';
  const unreadCount = unreadNotificationCount(activeRole, currentUser?.id);

  // Filter notifications relevant to current user / role
  const relevantNotifications = notifications.filter((n) => {
    if (n.destinataireRole === 'all') return true;
    if (n.destinataireRole === activeRole) return true;
    if (currentUser?.id && n.destinataireId === currentUser.id) return true;
    return false;
  });

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'assignation_these':
      case 'avis_scientifique':
        return <Microscope className="w-4 h-4 text-purple-600" />;
      case 'verification_admin':
        return <FileSearch className="w-4 h-4 text-indigo-600" />;
      case 'correction':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      case 'admission_finale':
        return <Award className="w-4 h-4 text-emerald-600" />;
      default:
        return <Send className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
        aria-label="Centre de notifications"
        title="Notifications de suivi doctoral"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-4.5 h-4.5 px-1 text-[10px] font-bold text-white bg-rose-600 rounded-full border-2 border-white tabular-nums animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">Centre de Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.5 rounded-full">
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Événements du workflow doctoral
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsAsRead(activeRole, currentUser?.id)}
                className="text-[11px] font-medium text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tout marquer lu</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {relevantNotifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Bell className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">Aucune notification pour le moment.</p>
              </div>
            ) : (
              relevantNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    markNotificationAsRead(notif.id);
                    if (notif.candidatureId) {
                      onSelectCandidature(notif.candidatureId);
                      setIsOpen(false);
                    }
                  }}
                  className={`p-3.5 flex items-start gap-3 transition cursor-pointer hover:bg-slate-50 ${
                    !notif.lu ? 'bg-blue-50/40' : 'bg-white'
                  }`}
                >
                  <div className="p-2 bg-white rounded-lg border border-slate-200 shrink-0 mt-0.5 shadow-2xs">
                    {getIcon(notif.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-xs truncate ${
                          !notif.lu ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'
                        }`}
                      >
                        {notif.titre}
                      </h4>
                      {!notif.lu && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 font-mono">
                      <span>{notif.date}</span>
                      {notif.candidatureId && (
                        <span className="text-blue-700 font-semibold flex items-center gap-1 hover:underline">
                          Voir {notif.candidatureId} <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
