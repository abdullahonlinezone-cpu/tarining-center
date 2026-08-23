import React, { useState } from 'react';
import { User, Notice, Language } from '../types';
import { translations } from '../utils/translations';
import { 
  Bell, 
  Pin, 
  Calendar, 
  User as UserIcon, 
  PlusCircle, 
  Search, 
  AlertTriangle, 
  Info, 
  Sparkles,
  Tag
} from 'lucide-react';

interface NoticeBoardViewProps {
  currentUser: User;
  language: Language;
  notices: Notice[];
  onOpenCreateNoticeModal: () => void;
}

export const NoticeBoardView: React.FC<NoticeBoardViewProps> = ({
  currentUser,
  language,
  notices,
  onOpenCreateNoticeModal,
}) => {
  const t = translations[language];
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredNotices = notices.filter((notice) => {
    const matchesCategory = selectedCategory === 'all' || notice.category === selectedCategory;
    const titleMatch = (language === 'en' ? notice.titleEn : notice.title)
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const contentMatch = (language === 'en' ? notice.contentEn : notice.content)
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && (titleMatch || contentMatch);
  });

  return (
    <div id="notices-view-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl mx-auto text-[#1E293B]">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#3B82F6]" />
            {t.noticeBoardTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {language === 'bn' 
              ? 'কম্পিউটার প্রশিক্ষণ কেন্দ্রের সকল আনুষ্ঠানিক বিজ্ঞপ্তি ও সময়সূচি' 
              : 'Official training center announcements, exam alerts and schedules'}
          </p>
        </div>

        {currentUser.role === 'instructor' && (
          <button
            id="btn-create-new-notice"
            type="button"
            onClick={onOpenCreateNoticeModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            {language === 'bn' ? '📢 নতুন নোটিশ প্রকাশ করুন' : '📢 Post New Notice'}
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {[
            { id: 'all', label: language === 'bn' ? 'সকল নোটিশ' : 'All' },
            { id: 'exam', label: language === 'bn' ? 'পরীক্ষা (Exam)' : 'Exam' },
            { id: 'schedule', label: language === 'bn' ? 'সময়সূচি (Schedule)' : 'Schedule' },
            { id: 'general', label: language === 'bn' ? 'সাধারণ (General)' : 'General' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#3B82F6] text-white shadow-xs'
                  : 'bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] border border-[#E2E8F0]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'নোটিশ খুঁজুন...' : 'Search notices...'}
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] text-[#1E293B]"
          />
        </div>
      </div>

      {/* Notices Feed */}
      <div className="space-y-4">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            id={`card-notice-${notice.id}`}
            className={`p-6 rounded-3xl border transition-all shadow-xs ${
              notice.isPinned
                ? 'bg-white border-blue-200 ring-1 ring-blue-100'
                : 'bg-white border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {notice.isPinned && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#3B82F6] text-white shadow-2xs">
                    <Pin className="w-3 h-3 fill-white" /> পিন করা নোটিশ
                  </span>
                )}
                <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                  notice.category === 'exam' 
                    ? 'bg-[#FEF2F2] text-[#EF4444] border border-rose-100' 
                    : notice.category === 'schedule' 
                    ? 'bg-[#FFFBEB] text-[#D97706] border border-amber-100' 
                    : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]'
                }`}>
                  🏷️ {notice.category.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#64748B] font-medium">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                  {notice.date}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <UserIcon className="w-3.5 h-3.5 text-[#64748B]" />
                  {notice.author} ({notice.authorRole})
                </span>
              </div>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#1E293B] leading-snug">
              {language === 'en' ? notice.titleEn : notice.title}
            </h3>

            <p className="text-xs sm:text-sm text-[#475569] mt-2 leading-relaxed whitespace-pre-line">
              {language === 'en' ? notice.contentEn : notice.content}
            </p>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-[#E2E8F0]">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#64748B]">কোন নোটিশ পাওয়া যায়নি</p>
          </div>
        )}
      </div>
    </div>
  );
};
