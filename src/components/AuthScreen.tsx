import React, { useState } from 'react';
import { User, Language } from '../types';
import { authenticateUser, getUsers } from '../utils/storage';
import { 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  KeyRound, 
  ArrowLeft, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  Laptop, 
  GraduationCap, 
  Users, 
  FileCheck, 
  Trophy,
  HelpCircle
} from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  initialRole?: 'teacher' | 'student' | null;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLoginSuccess,
  language,
  onLanguageChange,
  initialRole = null,
}) => {
  const [selectedRole, setSelectedRole] = useState<'teacher' | 'student' | null>(initialRole);
  
  // Teacher credentials state (pre-filled with admin / admin for seamless login as requested)
  const [teacherId, setTeacherId] = useState('admin');
  const [teacherPassword, setTeacherPassword] = useState('admin');

  // Student credentials state
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  const [error, setError] = useState('');

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!teacherId.trim() || !teacherPassword.trim()) {
      setError(language === 'bn' ? 'ইউজারনেম এবং পাসওয়ার্ড দিন' : 'Please enter Username and Password');
      return;
    }

    const matched = authenticateUser(teacherId, teacherPassword);
    if (matched && matched.role === 'instructor') {
      onLoginSuccess(matched);
    } else if (matched) {
      onLoginSuccess(matched);
    } else {
      // Fallback check for admin / admin
      if (teacherId.trim() === 'admin' && (teacherPassword.trim() === 'admin' || teacherPassword.trim() === '123456')) {
        const adminUser = getUsers().find(u => u.role === 'instructor') || {
          id: 'instructor-admin-1',
          name: 'মো. রহিম (প্রধান প্রশিক্ষক)',
          nameEn: 'Md. Rahim (Chief Instructor)',
          role: 'instructor',
          email: 'admin@training.com',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
          points: 1250,
          rank: 1,
          typingSpeed: 65,
          typingAccuracy: 99,
          batch: 'Instructor & Admin',
          joinedDate: '2026-01-01',
        };
        onLoginSuccess(adminUser as User);
      } else {
        setError(
          language === 'bn'
            ? 'ভুল আইডি বা পাসওয়ার্ড! শিক্ষকের জন্য admin এবং admin ব্যবহার করুন।'
            : 'Invalid ID or Password! Use admin and admin for teacher.'
        );
      }
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!studentId.trim() || !studentPassword.trim()) {
      setError(language === 'bn' ? 'স্টুডেন্ট আইডি এবং পাসওয়ার্ড লিখুন' : 'Please enter Student ID and Password');
      return;
    }

    const matched = authenticateUser(studentId, studentPassword);
    if (matched && matched.role === 'student') {
      onLoginSuccess(matched);
    } else if (matched) {
      onLoginSuccess(matched);
    } else {
      setError(
        language === 'bn'
          ? 'ভুল স্টুডেন্ট আইডি বা পাসওয়ার্ড! শিক্ষক কর্তৃক প্রদত্ত সঠিক আইডি দিন।'
          : 'Invalid Student ID or Password! Please provide credentials given by teacher.'
      );
    }
  };

  const studentsList = getUsers().filter(u => u.role === 'student');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col justify-between font-['Hind_Siliguri',sans-serif] selection:bg-[#3B82F6] selection:text-white">
      {/* Top Header Bar */}
      <header className="w-full bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#3B82F6] rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
            <span className="text-base font-bold italic">C</span>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#1E293B] leading-none">
              {language === 'bn' ? 'কম্পিউটার প্রশিক্ষণ কেন্দ্র' : 'Computer Training Center'}
            </h1>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {language === 'bn' ? 'স্মার্ট লার্নিং ও ম্যানেজমেন্ট পোর্টাল' : 'Smart Learning & Management Portal'}
            </p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center bg-[#F1F5F9] rounded-full p-1 border border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => onLanguageChange('bn')}
            className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              language === 'bn' ? 'bg-white text-[#1E293B] shadow-xs font-bold' : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              language === 'en' ? 'bg-white text-[#1E293B] shadow-xs font-bold' : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            English
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-3xl mx-auto">
          {/* STEP 1: Two Role Options (Teacher vs Student) */}
          {selectedRole === null && (
            <div className="space-y-6 sm:space-y-8 animate-fadeIn">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EFF6FF] text-[#3B82F6] text-xs font-bold border border-blue-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  {language === 'bn' ? 'লগইন ও প্রবেশদ্বার' : 'Portal Gateway & Login'}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight">
                  {language === 'bn' ? 'আপনি কীভাবে প্রবেশ করতে চান?' : 'Select Your Role to Enter'}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  {language === 'bn'
                    ? 'নিচে থেকে আপনার ভূমিকা নির্বাচন করুন (শিক্ষক অথবা শিক্ষার্থী)'
                    : 'Choose your role below to continue to the respective dashboard'}
                </p>
              </div>

              {/* 2 Big Choice Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Option 1: Teacher / Admin */}
                <div
                  id="card-select-teacher"
                  onClick={() => {
                    setSelectedRole('teacher');
                    setError('');
                  }}
                  className="group bg-white rounded-3xl p-6 sm:p-7 border-2 border-[#E2E8F0] hover:border-[#3B82F6] hover:shadow-xl transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-28 h-28 bg-blue-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform" />
                  
                  <div className="relative z-10 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-white flex items-center justify-center transition-colors shadow-xs">
                      <ShieldCheck className="w-8 h-8" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#3B82F6] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                          {language === 'bn' ? 'এডমিন পোর্টাল' : 'Admin Portal'}
                        </span>
                        <span className="text-[11px] font-mono text-[#64748B]">
                          admin / admin
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-[#1E293B] group-hover:text-[#3B82F6] transition-colors">
                        👨‍🏫 {language === 'bn' ? 'শিক্ষক / এডমিন' : 'Teacher / Admin'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-2 leading-relaxed">
                        {language === 'bn'
                          ? 'শিক্ষার্থী ভর্তি, ইউনিক আইডি ও পাসওয়ার্ড প্রদান, প্র্যাকটিক্যাল অ্যাসাইনমেন্ট ও পরীক্ষার ফলাফল পরিচালনা করুন।'
                          : 'Manage center, enroll trainees, issue credentials, create tasks, and evaluate typing tests.'}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#F1F5F9] text-xs text-[#475569]">
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#3B82F6]" />
                        <span>{language === 'bn' ? 'শিক্ষার্থী তালিকা ও আইডি কার্ড' : 'Student Management & IDs'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-3.5 h-3.5 text-[#3B82F6]" />
                        <span>{language === 'bn' ? 'অ্যাসাইনমেন্ট পোস্টিং ও গ্রেডিং' : 'Task Assignment & Grading'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    id="btn-choose-teacher"
                    type="button"
                    className="relative z-10 mt-6 w-full py-3 rounded-xl bg-[#3B82F6] group-hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>{language === 'bn' ? 'শিক্ষক হিসেবে লগইন করুন' : 'Teacher Login'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Option 2: Student */}
                <div
                  id="card-select-student"
                  onClick={() => {
                    setSelectedRole('student');
                    setError('');
                  }}
                  className="group bg-white rounded-3xl p-6 sm:p-7 border-2 border-[#E2E8F0] hover:border-emerald-500 hover:shadow-xl transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform" />
                  
                  <div className="relative z-10 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#10B981] group-hover:bg-[#10B981] group-hover:text-white flex items-center justify-center transition-colors shadow-xs">
                      <GraduationCap className="w-8 h-8" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#10B981] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                          {language === 'bn' ? 'লার্নিং জোন' : 'Learning Zone'}
                        </span>
                        <span className="text-[11px] font-mono text-[#64748B]">
                          Student ID
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-[#1E293B] group-hover:text-[#10B981] transition-colors">
                        👩‍🎓 {language === 'bn' ? 'প্রশিক্ষণার্থী (শিক্ষার্থী)' : 'Student / Trainee'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-2 leading-relaxed">
                        {language === 'bn'
                          ? 'লাইভ টাইপিং স্পিড টেস্ট দিন, শিক্ষকের দেওয়া প্র্যাকটিক্যাল কাজ জমা দিন এবং পয়েন্ট অর্জন করে লিডারবোর্ডে এগিয়ে থাকুন।'
                          : 'Take live typing speed tests, submit practical tasks, and earn points on the leaderboard.'}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#F1F5F9] text-xs text-[#475569]">
                      <div className="flex items-center gap-2">
                        <Laptop className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>{language === 'bn' ? 'লাইভ টাইপিং ড্রিল ও স্পিড টেস্ট' : 'Live Typing Drill & WPM'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trophy className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>{language === 'bn' ? 'সরাসরি র্যাঙ্কিং ও লিডারবোর্ড' : 'Live Rankings & Leaderboard'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    id="btn-choose-student"
                    type="button"
                    className="relative z-10 mt-6 w-full py-3 rounded-xl bg-[#10B981] group-hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>{language === 'bn' ? 'শিক্ষার্থী হিসেবে প্রবেশ' : 'Student Login'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2A: Teacher / Admin Login Form */}
          {selectedRole === 'teacher' && (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-xl animate-fadeIn space-y-5">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(null);
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#3B82F6] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{language === 'bn' ? 'ভূমিকা পরিবর্তনে ফিরে যান' : 'Back to role selection'}</span>
              </button>

              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-3 shadow-xs">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B]">
                  👨‍🏫 {language === 'bn' ? 'শিক্ষক ও এডমিন লগইন' : 'Teacher & Admin Login'}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {language === 'bn' 
                    ? 'কম্পিউটার কেন্দ্র পরিচালনার জন্য এডমিন তথ্য দিয়ে প্রবেশ করুন' 
                    : 'Sign in to access student management and instructor controls'}
                </p>
              </div>

              {/* Quick credential guidance box */}
              <div className="p-3 bg-[#EFF6FF] border border-blue-100 rounded-2xl text-xs space-y-1">
                <div className="flex items-center justify-between font-bold text-[#3B82F6]">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4" />
                    {language === 'bn' ? 'এডমিন লগইন তথ্য:' : 'Admin Credentials:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherId('admin');
                      setTeacherPassword('admin');
                      setError('');
                    }}
                    className="text-[11px] underline hover:text-blue-700 cursor-pointer font-bold"
                  >
                    {language === 'bn' ? 'স্বয়ংক্রিয় পূরণ' : 'Auto Fill'}
                  </button>
                </div>
                <div className="text-[#475569] text-[11px] font-mono">
                  • আইডি / ইউজারনেম: <strong className="text-[#1E293B]">admin</strong><br />
                  • পাসওয়ার্ড: <strong className="text-[#1E293B]">admin</strong>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleTeacherSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                    {language === 'bn' ? 'ইউজারনেম বা আইডি (Username / ID)' : 'Username or ID'}
                  </label>
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                    <input
                      id="input-teacher-id"
                      type="text"
                      value={teacherId}
                      onChange={(e) => setTeacherId(e.target.value)}
                      placeholder="admin"
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:bg-white text-[#1E293B] font-mono"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                    {language === 'bn' ? 'পাসওয়ার্ড (Password)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                    <input
                      id="input-teacher-password"
                      type="password"
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:bg-white text-[#1E293B] font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  id="btn-teacher-login-submit"
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{language === 'bn' ? 'শিক্ষক হিসেবে লগইন করুন' : 'Sign in as Teacher'}</span>
                </button>
              </form>
            </div>
          )}

          {/* STEP 2B: Student Login Form */}
          {selectedRole === 'student' && (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-xl animate-fadeIn space-y-5">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(null);
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#10B981] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{language === 'bn' ? 'ভূমিকা পরিবর্তনে ফিরে যান' : 'Back to role selection'}</span>
              </button>

              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto mb-3 shadow-xs">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B]">
                  👩‍🎓 {language === 'bn' ? 'শিক্ষার্থী পোর্টাল লগইন' : 'Student Portal Login'}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {language === 'bn' 
                    ? 'আপনার স্টুডেন্ট আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ করুন' 
                    : 'Enter your assigned Student ID and password to start practicing'}
                </p>
              </div>

              {/* Student guidance box */}
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-xs space-y-1.5">
                <div className="font-semibold text-[#1E293B] flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#10B981]" />
                  <span>{language === 'bn' ? 'শিক্ষার্থীদের জন্য নির্দেশনা:' : 'Student Instructions:'}</span>
                </div>
                <p className="text-[#64748B] text-[11px]">
                  {language === 'bn'
                    ? 'শিক্ষক প্যানেল থেকে ভর্তি হওয়ার পর প্রদত্ত স্টুডেন্ট আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।'
                    : 'Collect your Student ID (e.g. CTC-2026-001) from your instructor.'}
                </p>

                {studentsList.length > 0 && (
                  <div className="pt-1.5 border-t border-[#E2E8F0] flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#64748B]">
                      {language === 'bn' ? 'ভর্তি হওয়া শিক্ষার্থী:' : 'Enrolled:'}
                    </span>
                    {studentsList.slice(0, 3).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setStudentId(st.studentId || '');
                          setStudentPassword(st.password || '123456');
                          setError('');
                        }}
                        className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md border border-emerald-200 transition-colors cursor-pointer"
                      >
                        {st.name} ({st.studentId})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleStudentSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                    {language === 'bn' ? 'স্টুডেন্ট আইডি (Student ID)' : 'Student ID'}
                  </label>
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                    <input
                      id="input-student-id"
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="যেমন: CTC-2026-001"
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#10B981] focus:bg-white text-[#1E293B] font-mono"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                    {language === 'bn' ? 'পাসওয়ার্ড (Password)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                    <input
                      id="input-student-password"
                      type="password"
                      value={studentPassword}
                      onChange={(e) => setStudentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#10B981] focus:bg-white text-[#1E293B] font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  id="btn-student-login-submit"
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'bn' ? 'শিক্ষার্থী হিসেবে প্রবেশ' : 'Sign in as Student'}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Footer info */}
      <footer className="w-full py-4 text-center text-xs text-[#64748B] border-t border-[#E2E8F0] bg-white">
        © ২০২৬ কম্পিউটার প্রশিক্ষণ কেন্দ্র • স্মার্ট লার্নিং ও টাইপিং মূল্যায়ন পোর্টাল
      </footer>
    </div>
  );
};
