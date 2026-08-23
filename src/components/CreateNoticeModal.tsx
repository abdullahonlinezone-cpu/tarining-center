import React, { useState } from 'react';
import { Notice, Language } from '../types';
import { X, Bell, Pin } from 'lucide-react';

interface CreateNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNotice: (notice: Omit<Notice, 'id' | 'date'>) => void;
  language: Language;
}

export const CreateNoticeModal: React.FC<CreateNoticeModalProps> = ({
  isOpen,
  onClose,
  onAddNotice,
  language,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'general' | 'exam' | 'schedule' | 'holiday'>('general');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onAddNotice({
      title: title,
      titleEn: title,
      content: content,
      contentEn: content,
      category: category,
      author: 'মো. রহিম',
      authorRole: 'সিনিয়র প্রশিক্ষক',
      isPinned: isPinned,
    });

    setTitle('');
    setContent('');
    setIsPinned(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn text-[#1E293B]">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-[#64748B] hover:text-[#1E293B] p-1.5 rounded-full hover:bg-[#F8FAFC] cursor-pointer transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#3B82F6]" />
          {language === 'bn' ? '📢 নতুন নোটিশ প্রকাশ করুন' : 'Broadcast New Notice'}
        </h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              নোটিশের শিরোনাম:
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: আগামী রবিবার বিশেষ প্র্যাকটিক্যাল ল্যাব সেশন"
              className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              ক্যাটেগরি (Category):
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
            >
              <option value="general">সাধারণ (General)</option>
              <option value="exam">পরীক্ষা (Exam)</option>
              <option value="schedule">সময়সূচি (Schedule)</option>
              <option value="holiday">ছুটি (Holiday)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              নোটিশের বিস্তারিত বক্তব্য:
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="প্রশিক্ষণার্থীদের জন্য প্রয়োজনীয় বিস্তারিত নির্দেশনা..."
              className="w-full p-3 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              required
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="checkbox-pin-notice"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="w-4 h-4 accent-[#3B82F6] rounded"
            />
            <label htmlFor="checkbox-pin-notice" className="text-xs font-semibold text-[#1E293B] cursor-pointer">
              📌 এই নোটিশটি সবার উপরে পিন করে রাখুন (Pinned Notice)
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold text-xs hover:bg-[#F8FAFC] cursor-pointer transition-all"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 cursor-pointer transition-all"
            >
              📢 নোটিশ প্রকাশ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
