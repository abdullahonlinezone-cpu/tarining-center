import React, { useState } from 'react';
import { Assignment, Language } from '../types';
import { X, PlusCircle, FileText, Calendar, Award } from 'lucide-react';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Assignment, 'id' | 'createdAt'>) => void;
  language: Language;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  language,
}) => {
  const [title, setTitle] = useState('');
  const [moduleName, setModuleName] = useState('MS Word');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('২৫ মার্চ ২০২৬');
  const [totalMarks, setTotalMarks] = useState(50);
  const [instructionsText, setInstructionsText] = useState('সঠিক মার্জিন ও ফন্ট সাইজ বজায় রাখুন।\nনির্ধারিত সময়ের মধ্যে .docx ফাইলে জমা দিন।');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const instructionsArray = instructionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddTask({
      title: title,
      titleEn: title,
      module: moduleName,
      moduleEn: moduleName,
      description: description,
      descriptionEn: description,
      deadline: deadline,
      totalMarks: totalMarks,
      attachmentName: `${moduleName.replace(/\s+/g, '_')}_Assignment_Template.docx`,
      attachmentSize: '220 KB',
      instructions: instructionsArray.length ? instructionsArray : ['নির্দেশনা অনুযায়ী কাজ সম্পন্ন করুন।'],
      instructionsEn: instructionsArray.length ? instructionsArray : ['Complete task according to guidelines.'],
    });

    setTitle('');
    setDescription('');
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
          <PlusCircle className="w-5 h-5 text-[#3B82F6]" />
          {language === 'bn' ? '👨‍🏫 নতুন ব্যবহারিক অ্যাসাইনমেন্ট দিন' : 'Assign New Practical Task'}
        </h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              কাজের শিরোনাম (Task Title):
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: এমএস পাওয়ারপয়েন্ট অ্যানিমেশন প্রজেক্ট"
              className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                মডিউল (Module):
              </label>
              <select
                value={moduleName}
                onChange={(e) => setModuleName(e.target.value)}
                className="w-full p-2 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              >
                <option value="MS Word">MS Word</option>
                <option value="MS Excel">MS Excel</option>
                <option value="MS PowerPoint">MS PowerPoint</option>
                <option value="Bangla Typing">Bangla Typing</option>
                <option value="Hardware Basics">Hardware Basics</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                মোট নম্বর (Marks):
              </label>
              <input
                type="number"
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="w-full p-2 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B] font-bold"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              ডেডলাইন (Deadline):
            </label>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="যেমন: ২৫ মার্চ ২০২৬"
              className="w-full p-2 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              কাজের বিস্তারিত বিবরণ:
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="অ্যাসাইনমেন্টে কী কী কাজ সম্পন্ন করতে হবে..."
              className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              শর্তাবলী ও নির্দেশনা (প্রতি লাইনে একটি):
            </label>
            <textarea
              rows={2}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] font-mono text-xs text-[#1E293B]"
            />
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
              ➕ কাজ প্রকাশ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
