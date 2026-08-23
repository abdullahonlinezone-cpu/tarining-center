import React, { useState, useEffect, useRef } from 'react';
import { User, Message, Language } from '../types';
import { translations } from '../utils/translations';
import { 
  MessageSquare, 
  Send, 
  UserCheck, 
  Sparkles, 
  CheckCheck, 
  Clock, 
  Smile, 
  Paperclip,
  Circle,
  Users
} from 'lucide-react';

interface MessagingViewProps {
  currentUser: User;
  language: Language;
  students?: User[];
  messages: Message[];
  selectedStudentChat?: User | null;
  onSendMessage: (text: string, recipientId?: string) => void;
}

export const MessagingView: React.FC<MessagingViewProps> = ({
  currentUser,
  language,
  students = [],
  messages,
  selectedStudentChat,
  onSendMessage,
}) => {
  const t = translations[language];
  const [inputText, setInputText] = useState('');
  const [activeStudentId, setActiveStudentId] = useState<string>(
    selectedStudentChat?.id || (students.length > 0 ? students[0].id : 'all')
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedStudentChat) {
      setActiveStudentId(selectedStudentChat.id);
    } else if (students.length > 0 && (!activeStudentId || activeStudentId === 'all')) {
      setActiveStudentId(students[0].id);
    }
  }, [selectedStudentChat, students]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeStudentId]);

  const isInstructor = currentUser.role === 'instructor';
  const activeStudent = students.find(s => s.id === activeStudentId) || students[0];

  // Filter messages for this conversation thread
  const threadMessages = messages.filter(m => {
    if (isInstructor) {
      if (!activeStudent) return true;
      return (m.senderId === activeStudent.id && m.receiverId === currentUser.id) ||
             (m.senderId === currentUser.id && m.receiverId === activeStudent.id) ||
             m.receiverId === 'all';
    } else {
      return (m.senderId === currentUser.id) || (m.receiverId === currentUser.id) || m.receiverId === 'all';
    }
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const messageContent = inputText;
    setInputText('');
    const recipientId = isInstructor ? (activeStudent?.id || 'all') : 'instructor-admin-1';
    onSendMessage(messageContent, recipientId);
  };

  const handleQuickPrompt = (promptText: string) => {
    setInputText(promptText);
  };

  return (
    <div id="messaging-view-container" className="max-w-5xl mx-auto space-y-4 animate-fadeIn text-[#1E293B]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* If Instructor, show Students conversation list on the left (4 cols) */}
        {isInstructor && (
          <div className="md:col-span-4 bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-4 flex flex-col h-[560px]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#3B82F6]" />
                <h3 className="font-bold text-sm text-[#1E293B]">
                  {language === 'bn' ? 'শিক্ষার্থী ইনবক্স' : 'Student Inboxes'}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#3B82F6] text-xs font-bold">
                {students.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin">
              {students.length > 0 ? (
                students.map((student) => {
                  const isSelected = student.id === activeStudentId;
                  const studentMsgs = messages.filter(
                    m => (m.senderId === student.id && m.receiverId === currentUser.id) ||
                         (m.senderId === currentUser.id && m.receiverId === student.id)
                  );
                  const lastMsg = studentMsgs[studentMsgs.length - 1];

                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setActiveStudentId(student.id)}
                      className={`w-full p-2.5 rounded-2xl flex items-center gap-3 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EFF6FF] border border-blue-200 text-[#3B82F6]'
                          : 'hover:bg-[#F8FAFC] border border-transparent text-[#1E293B]'
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0]"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#10B981] border-2 border-white rounded-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold truncate text-[#1E293B]">{student.name}</p>
                          <span className="text-[10px] text-[#64748B] font-mono">{student.studentId}</span>
                        </div>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {lastMsg ? lastMsg.text : 'মেসেজ শুরু করুন...'}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="text-center py-10 px-2 text-xs text-[#64748B]">
                  এখনও কোনো শিক্ষার্থী ভর্তি করা হয়নি।
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Chat Canvas (8 cols for instructor or 12 cols for student) */}
        <div className={`${isInstructor ? 'md:col-span-8' : 'md:col-span-12'} flex flex-col space-y-3`}>
          {/* Header */}
          <div className="bg-white p-4 rounded-3xl border border-[#E2E8F0] shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={
                    isInstructor 
                      ? (activeStudent?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80')
                      : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
                  }
                  alt="Avatar"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#3B82F6]"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#10B981] border-2 border-white rounded-full" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1E293B] flex items-center gap-2">
                  {isInstructor 
                    ? (activeStudent ? `${activeStudent.name} (${activeStudent.studentId})` : 'কোনো শিক্ষার্থী নির্বাচিত নেই')
                    : 'মো. রহিম (প্রধান প্রশিক্ষক ও এডমিন)'}
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-[#10B981] font-medium">
                  <Circle className="w-2 h-2 fill-[#10B981] text-[#10B981]" />
                  <span>{t.onlineStatus}</span>
                </div>
              </div>
            </div>

            <span className="text-xs font-semibold px-3 py-1 bg-[#EFF6FF] rounded-full text-[#3B82F6] border border-blue-100 hidden sm:inline-block">
              💬 রিয়েল-টাইম চ্যাট
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col h-[480px] overflow-hidden">
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 bg-[#F8FAFC]">
              {threadMessages.length > 0 ? (
                threadMessages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="text-[10px] text-[#64748B] mb-1 px-1 flex items-center gap-1">
                        <span className="font-semibold text-[#1E293B]">{isMe ? (language === 'bn' ? 'আপনি' : 'You') : msg.senderName}</span>
                        <span>• {msg.timestamp}</span>
                      </div>

                      <div
                        className={`max-w-[85%] sm:max-w-[70%] p-3 sm:p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                          isMe
                            ? 'bg-[#3B82F6] text-white rounded-tr-xs shadow-blue-500/10'
                            : 'bg-white text-[#1E293B] border border-[#E2E8F0] rounded-tl-xs'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-20 text-xs text-[#64748B]">
                  👋 কোনো পূর্ববর্তী মেসেজ নেই। নিচে লিখে নতুন বার্তা পাঠান!
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="p-2 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-[10px] font-bold text-[#64748B] shrink-0 ml-2">
                💡 কুইক প্রশ্ন:
              </span>
              {[t.q1, t.q2, t.q3, t.q4].map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickPrompt(q)}
                  className="text-[11px] px-3 py-1 bg-white hover:bg-[#EFF6FF] hover:text-[#3B82F6] hover:border-blue-200 text-[#475569] font-medium rounded-full border border-[#E2E8F0] whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar Form */}
            <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#E2E8F0] flex items-center gap-2 sm:gap-3">
              <input
                id="input-message-text"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.typeMessagePlaceholder}
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl focus:outline-none focus:border-[#3B82F6] focus:bg-white transition-all text-[#1E293B]"
              />
              <button
                id="btn-send-message"
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 sm:px-5 sm:py-2.5 rounded-2xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t.sendMsgBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
