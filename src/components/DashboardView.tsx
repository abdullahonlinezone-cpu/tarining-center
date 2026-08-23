import React, { useState } from 'react';
import { User, Notice, Assignment, Message, Language } from '../types';
import { translations } from '../utils/translations';
import { 
  Bell, 
  MessageSquare, 
  FileCheck2, 
  Trophy, 
  ArrowRight, 
  Keyboard, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  AlertCircle,
  Clock,
  Sparkles,
  Award,
  Zap,
  PlusCircle,
  Play,
  Send,
  Users,
  UserPlus
} from 'lucide-react';
import { TabType } from './NavigationTabs';

interface DashboardViewProps {
  currentUser: User;
  language: Language;
  studentsCount: number;
  notices: Notice[];
  assignments: Assignment[];
  messages: Message[];
  onNavigateTab: (tab: TabType) => void;
  onOpenCreateTaskModal: () => void;
  onOpenCreateNoticeModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  language,
  studentsCount,
  notices,
  assignments,
  messages,
  onNavigateTab,
  onOpenCreateTaskModal,
  onOpenCreateNoticeModal,
}) => {
  const t = translations[language];
  const unreadMessages = messages.filter((m) => !m.isRead);
  const [quickInput, setQuickInput] = useState('');

  const handleQuickTypingStart = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateTab('typing');
  };

  const isInstructor = currentUser.role === 'instructor';

  return (
    <div id="dashboard-view-container" className="space-y-6 sm:space-y-8 animate-fadeIn text-[#1E293B]">
      {/* Top Welcome Banner */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#3B82F6] text-xs font-bold border border-blue-200/60">
            <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
            {isInstructor 
              ? (language === 'bn' ? '👨‍🏫 প্রধান প্রশিক্ষক ও কেন্দ্র এডমিন' : '👨‍🏫 Chief Instructor & Admin')
              : (language === 'bn' ? '👩‍🎓 স্মার্ট লার্নিং ড্যাশবোর্ড' : '👩‍🎓 Smart Trainee Dashboard')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            {t.welcomeBack} <span className="text-[#3B82F6]">{language === 'en' ? currentUser.nameEn : currentUser.name}</span>
          </h2>
          <p className="text-[#64748B] text-xs sm:text-sm max-w-2xl leading-relaxed">
            {isInstructor
              ? (language === 'bn' 
                  ? 'শিক্ষার্থী ভর্তি করুন, ইউনিক আইডি ও পাসওয়ার্ড প্রদান করুন, অ্যাসাইনমেন্ট দিন এবং টাইপিং মূল্যায়ন করুন।' 
                  : 'Enroll trainees, provide login IDs, assign tasks, and monitor typing progression.')
              : (language === 'bn' 
                  ? `আপনার স্টুডেন্ট আইডি: ${currentUser.studentId || 'N/A'} • টাইপিং টেস্ট প্র্যাকটিস করুন ও অ্যাসাইনমেন্ট জমা দিন।` 
                  : `Student ID: ${currentUser.studentId || 'N/A'} • Practice typing drills and submit assignments.`)}
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-3">
          {isInstructor ? (
            <>
              <button
                id="btn-dash-manage-students"
                type="button"
                onClick={() => onNavigateTab('students')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                {language === 'bn' ? 'শিক্ষার্থী ভর্তি ও আইডি' : 'Manage Students & IDs'}
              </button>
              <button
                id="btn-dash-create-task"
                type="button"
                onClick={onOpenCreateTaskModal}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#1E293B] font-bold text-xs sm:text-sm border border-[#E2E8F0] shadow-xs transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#3B82F6]" />
                {language === 'bn' ? 'নতুন কাজ দিন' : 'Assign Task'}
              </button>
            </>
          ) : (
            <>
              <button
                id="btn-dash-start-typing"
                type="button"
                onClick={() => onNavigateTab('typing')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <Keyboard className="w-4 h-4" />
                {t.startTypingNow}
              </button>
              <button
                id="btn-dash-submit-work"
                type="button"
                onClick={() => onNavigateTab('tasks')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#1E293B] font-bold text-xs sm:text-sm border border-[#E2E8F0] shadow-xs transition-all cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-[#64748B]" />
                {t.submitTaskNow}
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4 Clean Minimalist Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Card 1 */}
        <div 
          id="card-dash-col-1"
          onClick={() => onNavigateTab(isInstructor ? 'students' : 'leaderboard')}
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-blue-300 transition-all cursor-pointer"
        >
          <p className="text-xs text-[#64748B] font-medium mb-1">
            {isInstructor ? (language === 'bn' ? 'মোট শিক্ষার্থী' : 'Enrolled Students') : (language === 'bn' ? 'র্যাঙ্ক' : 'Current Rank')}
          </p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {isInstructor ? `${studentsCount} জন` : `#${currentUser.rank || 1}`}
            </h3>
            <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-emerald-100">
              {isInstructor ? 'Active' : 'Rank'}
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div 
          id="card-dash-col-2"
          onClick={() => onNavigateTab('tasks')}
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-blue-300 transition-all cursor-pointer"
        >
          <p className="text-xs text-[#64748B] font-medium mb-1">
            {isInstructor ? (language === 'bn' ? 'অ্যাসাইনমেন্ট সংখ্যা' : 'Assignments') : (language === 'bn' ? 'মোট পয়েন্ট' : 'Total Points')}
          </p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {isInstructor ? `${assignments.length} টি` : currentUser.points || 0}
            </h3>
            <span className="text-[10px] font-bold text-[#3B82F6] bg-[#EFF6FF] px-2 py-0.5 rounded-full border border-blue-100">
              {isInstructor ? 'Tasks' : 'Points'}
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div 
          id="card-dash-col-3"
          onClick={() => onNavigateTab('typing')}
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-blue-300 transition-all cursor-pointer"
        >
          <p className="text-xs text-[#64748B] font-medium mb-1">{language === 'bn' ? 'টাইপিং স্পিড' : 'Typing Speed'}</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {currentUser.typingSpeed || 0} <span className="text-sm font-normal text-[#94A3B8]">WPM</span>
            </h3>
            <span className="text-[10px] font-bold text-[#F59E0B] bg-[#FFFBEB] px-2 py-0.5 rounded-full border border-amber-100">
              {currentUser.typingSpeed >= 40 ? 'Fast' : 'Practice'}
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div 
          id="card-dash-col-4"
          onClick={() => onNavigateTab('messages')}
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-blue-300 transition-all cursor-pointer"
        >
          <p className="text-xs text-[#64748B] font-medium mb-1">
            {isInstructor ? (language === 'bn' ? 'মেসেজ আদান-প্রদান' : 'Messages') : (language === 'bn' ? 'একুরেসি' : 'Accuracy')}
          </p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {isInstructor ? `${messages.length} টি` : `${currentUser.typingAccuracy || 100}%`}
            </h3>
            <span className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-emerald-100">
              {isInstructor ? 'Chat' : 'Accurate'}
            </span>
          </div>
        </div>
      </div>

      {/* Clean Minimalist Layout Grid (12-Col System) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 space-y-6 sm:space-y-8">
          {/* Live Typing Practice Section */}
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <span className="px-3 py-1 bg-[#F59E0B] text-white text-[10px] font-bold rounded-full uppercase tracking-tight">
                Live Test
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2 text-[#1E293B]">
              <Keyboard className="w-5 h-5 text-[#3B82F6]" />
              {language === 'bn' ? 'টাইপিং টেস্ট শুরু করুন' : 'Start Typing Test Drill'}
            </h2>
            <div className="bg-[#F1F5F9] p-5 rounded-2xl mb-4 border border-[#E2E8F0]">
              <p className="text-[#475569] leading-relaxed font-mono text-xs sm:text-sm">
                The quick brown fox jumps over the lazy dog. A fast typist can achieve high speeds through constant practice and accuracy training. নিয়মিত কম্পিউটার টাইপিং চর্চা আপনার গতি দ্রুত বৃদ্ধি করবে।
              </p>
            </div>
            <form onSubmit={handleQuickTypingStart} className="flex items-center gap-3">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={language === 'bn' ? 'এখানে টাইপ করুন...' : 'Type here to start...'}
                className="flex-1 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:border-[#3B82F6] focus:bg-white bg-[#F8FAFC] outline-none transition-all"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-blue-200 transition-all cursor-pointer whitespace-nowrap"
              >
                {language === 'bn' ? 'স্টার্ট' : 'Start'}
              </button>
            </form>
          </section>

          {/* 2-Column Section: আজকের কাজ & নোটিশ */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* আজকের কাজ (Today's Tasks) */}
            <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#1E293B] flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-[#F59E0B]" />
                    {language === 'bn' ? 'অ্যাসাইনমেন্ট ও কাজ' : "Assignments & Tasks"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tasks')}
                    className="text-xs text-[#3B82F6] hover:underline font-semibold cursor-pointer"
                  >
                    {t.viewAll}
                  </button>
                </div>
                <div className="space-y-3">
                  {assignments.slice(0, 3).map((task, idx) => (
                    <div
                      key={task.id}
                      onClick={() => onNavigateTab('tasks')}
                      className="flex items-center justify-between p-3 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] hover:bg-white hover:border-[#E2E8F0] transition-all cursor-pointer"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#1E293B] line-clamp-1">
                          {language === 'en' ? task.titleEn : task.title}
                        </p>
                        <p className="text-[10px] text-[#94A3B8] mt-0.5">
                          {task.deadline} • {language === 'en' ? task.moduleEn : task.module}
                        </p>
                      </div>
                      <span className="text-[#3B82F6] text-sm">
                        📁
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* শর্টকাট একশন (Admin / Student Action Box) */}
            <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1E293B] flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                  {isInstructor 
                    ? (language === 'bn' ? 'এডমিন কুইক কন্ট্রোল' : 'Admin Quick Control')
                    : (language === 'bn' ? 'আপনার অগ্রগতি' : 'Your Progress')}
                </h2>

                {isInstructor ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('students')}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-[#EFF6FF] border border-blue-100 hover:bg-blue-100/70 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-[#3B82F6]" />
                        <span className="text-xs font-bold text-[#1E293B]">শিক্ষার্থী তালিকা ও আইডি কার্ড</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#3B82F6]" />
                    </button>

                    <button
                      type="button"
                      onClick={onOpenCreateTaskModal}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileCheck2 className="w-4 h-4 text-[#10B981]" />
                        <span className="text-xs font-bold text-[#1E293B]">নতুন প্র্যাকটিক্যাল কাজ পোস্ট</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B]" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-[#EFF6FF] border border-blue-100">
                      <div className="font-bold text-[#3B82F6]">স্টুডেন্ট আইডি: {currentUser.studentId}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{currentUser.batch}</div>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      প্রতিদিন টাইপিং টেস্ট সম্পন্ন করুন এবং শিক্ষকের দেওয়া অ্যাসাইনমেন্ট জমা দিয়ে পয়েন্ট অর্জন করুন।
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right 4 Cols: Notice Board & Recent Messages */}
        <div className="lg:col-span-4 space-y-6">
          {/* Dark Clean Notice Board */}
          <section className="bg-[#1E293B] text-white p-6 rounded-3xl shadow-xl min-h-[260px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#3B82F6]" />
                  {language === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board'}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('notices')}
                  className="text-xs text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                >
                  {t.viewAll}
                </button>
              </div>

              <div className="space-y-3.5">
                {notices.slice(0, 2).map((notice) => (
                  <div key={notice.id} className="border-l-2 border-[#3B82F6] pl-3.5 py-0.5">
                    <p className="text-xs font-bold leading-snug text-slate-100 line-clamp-2">
                      {language === 'en' ? notice.titleEn : notice.title}
                    </p>
                    <p className="text-[10px] text-[#94A3B8] mt-1">
                      {notice.date} • {notice.author}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Messages Quick Access */}
          <section className="bg-white border border-[#E2E8F0] p-6 rounded-3xl shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#1E293B] flex items-center justify-between">
              <span className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#3B82F6]" />
                {language === 'bn' ? 'সরাসরি মেসেজিং' : 'Direct Messages'}
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('messages')}
                className="text-xs text-[#3B82F6] font-semibold hover:underline cursor-pointer"
              >
                {t.viewAll}
              </button>
            </h2>

            <div 
              onClick={() => onNavigateTab('messages')}
              className="p-3 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] cursor-pointer hover:bg-[#EFF6FF] transition-colors"
            >
              <p className="text-xs text-[#1E293B] font-medium">
                {isInstructor ? '💬 প্রশিক্ষণার্থীদের সাথে সরাসরি মেসেজ আদান-প্রদান করুন।' : '💬 শিক্ষককে সরাসরি প্রশ্ন ও মেসেজ পাঠান।'}
              </p>
              <div className="text-[10px] text-[#3B82F6] font-bold mt-2">
                মেসেজ ইনবক্স খুলুন →
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
