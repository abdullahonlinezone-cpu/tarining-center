import React from 'react';
import { User, Language } from '../types';
import { translations } from '../utils/translations';
import { RefreshCw, LogOut, Bell, ShieldCheck, GraduationCap } from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSwitchRole: () => void;
  onOpenLogin: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  language,
  onLanguageChange,
  onSwitchRole,
  onOpenLogin,
  onLogout,
}) => {
  const t = translations[language];

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-[#3B82F6] rounded-xl flex items-center justify-center text-white font-bold shadow-sm shadow-blue-500/20">
              <span className="text-base font-bold italic">C</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-[#1E293B] tracking-tight">
                  {language === 'bn' ? (
                    <>কম্পিউটার <span className="text-[#3B82F6]">প্রশিক্ষণ</span></>
                  ) : (
                    <>Computer <span className="text-[#3B82F6]">Training</span></>
                  )}
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#10B981] border border-[#10B981]/20">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] hidden sm:block leading-none mt-0.5">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Language Switcher Pill */}
            <div id="language-switcher" className="flex items-center bg-[#F1F5F9] rounded-full p-1 border border-[#E2E8F0]">
              <button
                id="btn-lang-bn"
                type="button"
                onClick={() => onLanguageChange('bn')}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  language === 'bn'
                    ? 'bg-white text-[#1E293B] shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                বাংলা
              </button>
              <button
                id="btn-lang-en"
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-[#1E293B] shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                English
              </button>
            </div>

            {/* Role Switch / Logout Button */}
            <button
              id="btn-switch-role"
              type="button"
              onClick={onLogout || onSwitchRole}
              title={language === 'bn' ? 'রোল পরিবর্তন বা লগআউট' : 'Switch Role / Logout'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white text-xs font-medium text-[#1E293B] transition-all cursor-pointer shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5 text-[#64748B]" />
              <span className="hidden md:inline text-[11px] text-[#64748B]">
                {language === 'bn' ? 'রোল পরিবর্তন:' : 'Switch:'}
              </span>
              <span className={`font-bold flex items-center gap-1 ${currentUser.role === 'instructor' ? 'text-[#3B82F6]' : 'text-[#10B981]'}`}>
                {currentUser.role === 'instructor' ? (
                  <>👨‍🏫 {t.trainerRole}</>
                ) : (
                  <>👩‍🎓 {t.studentRole}</>
                )}
              </span>
            </button>

            {/* User Profile Header Badge */}
            <div className="flex items-center gap-3 border-l pl-2.5 sm:pl-4 border-[#E2E8F0]">
              <button
                id="btn-user-profile-header"
                type="button"
                onClick={onOpenLogin}
                className="flex items-center gap-2.5 hover:opacity-90 transition-all text-left cursor-pointer group"
              >
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold leading-none text-[#1E293B] group-hover:text-[#3B82F6] transition-colors">
                    {language === 'en' ? currentUser.nameEn : currentUser.name}
                  </p>
                  <p className="text-[10px] text-[#64748B] uppercase tracking-wider mt-1">
                    {currentUser.role === 'instructor' ? 'Instructor (Admin)' : `Student • ${currentUser.studentId || ''}`}
                  </p>
                </div>
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-xs"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#10B981] border-2 border-white" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
