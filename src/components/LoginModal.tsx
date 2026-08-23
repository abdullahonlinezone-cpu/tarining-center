import React, { useState } from 'react';
import { User, Language } from '../types';
import { translations } from '../utils/translations';
import { authenticateUser, getUsers } from '../utils/storage';
import { X, Lock, UserCheck, ShieldCheck, KeyRound, AlertCircle, Info, Sparkles } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSelectUser: (user: User) => void;
  language: Language;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  language,
}) => {
  const t = translations[language];
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('admin');
  const [error, setError] = useState('');
  const [showDefaultAdminHelp, setShowDefaultAdminHelp] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError(language === 'bn' ? 'স্টুডেন্ট আইডি অথবা ইমেইল লিখুন' : 'Please enter ID or Email');
      return;
    }
    if (!password.trim()) {
      setError(language === 'bn' ? 'পাসওয়ার্ড লিখুন' : 'Please enter password');
      return;
    }

    const matched = authenticateUser(identifier, password);
    if (matched) {
      onSelectUser(matched);
      onClose();
    } else {
      setError(
        language === 'bn' 
          ? 'ভুল আইডি বা পাসওয়ার্ড! শিক্ষক কর্তৃক প্রদত্ত সঠিক আইডি দিন।' 
          : 'Invalid ID or Password! Please enter credentials provided by instructor.'
      );
    }
  };

  const handleQuickFillAdmin = () => {
    setIdentifier('admin');
    setPassword('admin');
    setActiveTab('admin');
    setError('');
  };

  return (
    <div id="login-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn text-[#1E293B]">
      <div 
        id="login-modal-card" 
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] relative overflow-hidden"
      >
        {/* Header Close */}
        <button
          id="btn-close-login"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-[#64748B] hover:text-[#1E293B] p-1.5 rounded-full hover:bg-[#F8FAFC] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#1E293B]">
            {language === 'bn' ? '🔐 পোর্টাল লগইন' : '🔐 Portal Login'}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            {language === 'bn' 
              ? 'শিক্ষক (এডমিন) অথবা শিক্ষার্থী আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ করুন' 
              : 'Sign in with Instructor (Admin) or Student credentials'}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-[#F8FAFC] p-1 rounded-2xl border border-[#E2E8F0] mb-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('admin');
              setError('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-white text-[#3B82F6] shadow-xs border border-[#E2E8F0]'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            👨‍🏫 {language === 'bn' ? 'শিক্ষক / এডমিন' : 'Teacher / Admin'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('student');
              setError('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'student'
                ? 'bg-white text-[#3B82F6] shadow-xs border border-[#E2E8F0]'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            👩‍🎓 {language === 'bn' ? 'প্রশিক্ষণার্থী' : 'Student'}
          </button>
        </div>

        {/* Guidance / Quick Help Banner */}
        {activeTab === 'admin' ? (
          <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-3 mb-4 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-[#3B82F6]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>প্রধান শিক্ষক / এডমিন অ্যাকাউন্ট:</span>
              </div>
              <button
                type="button"
                onClick={handleQuickFillAdmin}
                className="text-[11px] font-bold text-[#3B82F6] underline cursor-pointer hover:text-blue-700 shrink-0"
              >
                স্বয়ংক্রিয় পূরণ
              </button>
            </div>
            <div className="mt-1 text-[#475569] text-[11px] space-y-0.5">
              <div>• ইউজারনেম / আইডি: <strong className="text-[#1E293B] font-mono">admin</strong></div>
              <div>• পাসওয়ার্ড: <strong className="text-[#1E293B] font-mono">admin</strong> (অথবা 123456)</div>
            </div>
          </div>
        ) : (
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3 mb-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-1.5 font-semibold text-[#1E293B] mb-1">
              <Info className="w-4 h-4 text-[#3B82F6] shrink-0" />
              <span>প্রশিক্ষণার্থীদের জন্য নির্দেশনা:</span>
            </div>
            <p className="text-[11px]">
              আপনার স্টুডেন্ট আইডি (যেমন: <span className="font-mono font-bold text-[#3B82F6]">CTC-2026-001</span>) ও পাসওয়ার্ড শিক্ষক প্যানেল থেকে সংগ্রহ করুন।
            </p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              {activeTab === 'admin' 
                ? (language === 'bn' ? 'এডমিন আইডি বা ইমেইল' : 'Admin ID or Email')
                : (language === 'bn' ? 'স্টুডেন্ট আইডি (Student ID)' : 'Student ID')}
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                id="input-login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={activeTab === 'admin' ? 'admin অথবা admin@training.com' : 'যেমন: CTC-2026-001'}
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              {language === 'bn' ? 'পাসওয়ার্ড (Password)' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                id="input-login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                required
              />
            </div>
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer mt-2"
          >
            {activeTab === 'admin' ? '👨‍🏫 এডমিন প্যানেলে লগইন' : '👩‍🎓 শিক্ষার্থী হিসেবে প্রবেশ'}
          </button>
        </form>

        {/* Current Active Account Indicator */}
        <div className="mt-5 pt-4 border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
          <span>বর্তমান সক্রিয় অ্যাকাউন্ট: </span>
          <strong className="text-[#1E293B] font-semibold">{currentUser.name}</strong>
          <span className="text-[11px] ml-1">({currentUser.role === 'instructor' ? 'শিক্ষক' : 'শিক্ষার্থী'})</span>
        </div>
      </div>
    </div>
  );
};
