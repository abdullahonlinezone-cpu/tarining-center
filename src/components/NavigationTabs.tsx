import React from 'react';
import { Language, UserRole } from '../types';
import { translations } from '../utils/translations';
import { 
  LayoutDashboard, 
  Keyboard, 
  FileCheck2, 
  MessageSquare, 
  Trophy, 
  Bell, 
  User as UserIcon,
  Users
} from 'lucide-react';

export type TabType = 'dashboard' | 'students' | 'typing' | 'tasks' | 'messages' | 'leaderboard' | 'notices' | 'profile';

interface NavigationTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  language: Language;
  userRole: UserRole;
  unreadMessagesCount: number;
  pendingTasksCount: number;
  studentsCount?: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onTabChange,
  language,
  userRole,
  unreadMessagesCount,
  pendingTasksCount,
  studentsCount = 0,
}) => {
  const t = translations[language];

  const allTabs: { id: TabType; label: string; icon: React.ReactNode; badge?: number; instructorOnly?: boolean }[] = [
    {
      id: 'dashboard',
      label: t.navDashboard,
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'students',
      label: language === 'bn' ? '👥 শিক্ষার্থী ব্যবস্থাপনা' : '👥 Student Management',
      icon: <Users className="w-4 h-4" />,
      badge: studentsCount > 0 ? studentsCount : undefined,
      instructorOnly: true,
    },
    {
      id: 'typing',
      label: t.navTyping,
      icon: <Keyboard className="w-4 h-4" />,
    },
    {
      id: 'tasks',
      label: t.navTasks,
      icon: <FileCheck2 className="w-4 h-4" />,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
    },
    {
      id: 'messages',
      label: t.navMessages,
      icon: <MessageSquare className="w-4 h-4" />,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    {
      id: 'leaderboard',
      label: t.navLeaderboard,
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      id: 'notices',
      label: t.navNotices,
      icon: <Bell className="w-4 h-4" />,
    },
    {
      id: 'profile',
      label: t.navProfile,
      icon: <UserIcon className="w-4 h-4" />,
    },
  ];

  const visibleTabs = allTabs.filter(tab => !tab.instructorOnly || userRole === 'instructor');

  return (
    <nav id="primary-navigation" className="bg-white border-b border-[#E2E8F0] sticky top-16 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
          {visibleTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#3B82F6] font-bold border border-blue-200/60 shadow-xs'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive
                        ? 'bg-[#3B82F6] text-white'
                        : tab.id === 'students' ? 'bg-[#3B82F6] text-white' : 'bg-[#EF4444] text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
