import React, { useState } from 'react';
import { User, Language, TypingResult, Submission } from '../types';
import { translations } from '../utils/translations';
import { 
  User as UserIcon, 
  Award, 
  Zap, 
  CheckCircle2, 
  Calendar, 
  FileText, 
  Sparkles, 
  Keyboard, 
  Download, 
  Share2,
  Medal,
  ShieldCheck,
  Check,
  LogOut
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ProfileViewProps {
  currentUser: User;
  language: Language;
  typingHistory: TypingResult[];
  submissions: Submission[];
  onLogout?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  language,
  typingHistory,
  submissions,
  onLogout,
}) => {
  const t = translations[language];
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownloadCertificate = () => {
    setDownloadSuccess(true);
    try {
      confetti({ particleCount: 70, spread: 60 });
    } catch {
      // ignore
    }
    setTimeout(() => setDownloadSuccess(false), 3500);
  };

  return (
    <div id="profile-view-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl mx-auto text-[#1E293B]">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-blue-100 shadow-xs"
            />
            <span className="absolute -bottom-2 -right-2 p-1.5 bg-[#3B82F6] text-white rounded-full shadow-md">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
                👤 {language === 'en' ? currentUser.nameEn : currentUser.name}
              </h2>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#3B82F6] border border-blue-100">
                {currentUser.role === 'instructor' ? t.trainerRole : t.studentRole}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#64748B] font-medium">
              {currentUser.role === 'instructor' 
                ? (language === 'en' ? currentUser.designationEn : currentUser.designation)
                : `${language === 'en' ? currentUser.batchEn : currentUser.batch} • ID: ${currentUser.studentId}`}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#64748B] pt-1">
              <span className="flex items-center gap-1 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                {t.joinedDate}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium text-[#10B981]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                অফিসিয়াল রেজিস্টার্ড শিক্ষার্থী
              </span>
            </div>
          </div>

          {/* Actions: Certificate Download & Logout Button */}
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <button
              id="btn-download-profile-cert"
              type="button"
              onClick={handleDownloadCertificate}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer whitespace-nowrap"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>সনদ প্রস্তুত হয়েছে!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-white" />
                  <span>অগ্রগতি সনদ (Certificate)</span>
                </>
              )}
            </button>

            {onLogout && (
              <button
                id="btn-profile-logout"
                type="button"
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-rose-50 hover:text-rose-600 text-[#64748B] font-bold text-xs border border-[#E2E8F0] hover:border-rose-200 transition-all cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>{language === 'bn' ? 'লগআউট / ভূমিকা পরিবর্তন' : 'Logout / Switch Role'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 📊 পারফরমেন্স মেট্রিক্স Specified in Prompt:
          • গড় টাইপিং স্পীড: 42 WPM
          • গড় একুরেসি: 89%
          • মোট পয়েন্ট: 380
          • জমা কাজ: 15টি
      */}
      <div>
        <h3 className="text-lg font-bold text-[#1E293B] mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#3B82F6]" />
          📊 {t.performanceOverview}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stat 1: গড় টাইপিং স্পীড */}
          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs text-center relative overflow-hidden group hover:border-[#3B82F6] transition-all">
            <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-3">
              <Keyboard className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#64748B] uppercase tracking-wide">
              {t.avgSpeed}
            </div>
            <div className="text-3xl font-black text-[#1E293B] mt-1">
              {currentUser.typingSpeed} <span className="text-xs font-semibold text-[#64748B]">WPM</span>
            </div>
            <div className="text-[11px] text-[#3B82F6] font-medium mt-1">
              ⚡ শব্দের গতি প্রতি মিনিটে
            </div>
          </div>

          {/* Stat 2: গড় একুরেসি */}
          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs text-center relative overflow-hidden group hover:border-[#3B82F6] transition-all">
            <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#64748B] uppercase tracking-wide">
              {t.accuracyRate}
            </div>
            <div className="text-3xl font-black text-[#1E293B] mt-1">
              {currentUser.typingAccuracy}%
            </div>
            <div className="text-[11px] text-[#3B82F6] font-medium mt-1">
              🎯 কিবোর্ড নির্ভুলতা হার
            </div>
          </div>

          {/* Stat 3: মোট পয়েন্ট */}
          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs text-center relative overflow-hidden group hover:border-[#3B82F6] transition-all">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center mx-auto mb-3">
              <Award className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#64748B] uppercase tracking-wide">
              {t.totalPoints}
            </div>
            <div className="text-3xl font-black text-[#1E293B] mt-1">
              {currentUser.points} <span className="text-xs font-semibold text-[#64748B]">pts</span>
            </div>
            <div className="text-[11px] text-[#D97706] font-medium mt-1">
              🏆 লিডারবোর্ড র‍্যাঙ্ক #{currentUser.rank}
            </div>
          </div>

          {/* Stat 4: জমা কাজ: 15টি */}
          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs text-center relative overflow-hidden group hover:border-[#3B82F6] transition-all">
            <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#64748B] uppercase tracking-wide">
              📁 {t.completedAssignments}
            </div>
            <div className="text-3xl font-black text-[#1E293B] mt-1">
              {currentUser.totalSubmissions} <span className="text-xs font-semibold text-[#64748B]">টি</span>
            </div>
            <div className="text-[11px] text-[#3B82F6] font-medium mt-1">
              ✅ সকল ব্যবহারিক অ্যাসাইনমেন্ট
            </div>
          </div>
        </div>
      </div>

      {/* Earned Badges & Certificates */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-4">
        <h3 className="text-base font-bold text-[#1E293B] flex items-center gap-2">
          <Medal className="w-5 h-5 text-[#3B82F6]" />
          {t.earnedCertificates}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center font-black text-xl shrink-0">
              🌟
            </div>
            <div>
              <div className="font-bold text-[#1E293B] text-sm">{t.certTypingPro}</div>
              <div className="text-xs text-[#64748B]">৪০+ WPM স্পিড অর্জন</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center font-black text-xl shrink-0">
              📄
            </div>
            <div>
              <div className="font-bold text-[#1E293B] text-sm">{t.certMsWordMaster}</div>
              <div className="text-xs text-[#64748B]">সিভি ও রিপোর্ট ডিজাইন সম্পূর্ণ</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center font-black text-xl shrink-0">
              📊
            </div>
            <div>
              <div className="font-bold text-[#1E293B] text-sm">{t.certExcelPro}</div>
              <div className="text-xs text-[#64748B]">স্যালারি শিট ও ফর্মুলা দক্ষতা</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
