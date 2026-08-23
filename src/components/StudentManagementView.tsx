import React, { useState } from 'react';
import { 
  UserPlus, 
  Search, 
  Filter, 
  KeyRound, 
  Copy, 
  Check, 
  Printer, 
  Trash2, 
  Edit3, 
  MessageSquare, 
  Keyboard, 
  Award, 
  Phone, 
  Mail, 
  ShieldCheck, 
  X, 
  RefreshCw,
  FileText,
  UserCheck
} from 'lucide-react';
import { User, Language } from '../types';
import { translations } from '../utils/translations';

interface StudentManagementViewProps {
  students: User[];
  language: Language;
  onAddStudent: (student: User) => void;
  onUpdateStudent: (student: User) => void;
  onDeleteStudent: (studentId: string) => void;
  onSelectStudentForChat?: (student: User) => void;
}

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

const BATCH_OPTIONS = [
  'ব্যাচ-১ (অফিস অ্যাপ্লিকেশন ও টাইপিং)',
  'ব্যাচ-২ (অ্যাডভান্সড এক্সেল ও ডেটা)',
  'ব্যাচ-৩ (গ্রাফিক্স ডিজাইন ও মাল্টিমিডিয়া)',
  'ব্যাচ-৪ (প্রফেশনাল আইটি ও ফ্রিল্যান্সিং)',
];

export const StudentManagementView: React.FC<StudentManagementViewProps> = ({
  students,
  language,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onSelectStudentForChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [slipStudent, setSlipStudent] = useState<User | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<{ [key: string]: boolean }>({});

  // Form State
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [batch, setBatch] = useState(BATCH_OPTIONS[0]);
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [formError, setFormError] = useState('');

  const generateAutoStudentId = () => {
    const year = new Date().getFullYear();
    const count = students.length + 1;
    const pad = String(count).padStart(3, '0');
    return `CTC-${year}-${pad}`;
  };

  const generateRandomPassword = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setNameBn('');
    setNameEn('');
    setStudentId(generateAutoStudentId());
    setPassword(generateRandomPassword());
    setPhone('');
    setEmail('');
    setBatch(BATCH_OPTIONS[0]);
    setSelectedAvatar(AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)]);
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (student: User) => {
    setEditingStudent(student);
    setNameBn(student.name);
    setNameEn(student.nameEn || '');
    setStudentId(student.studentId || '');
    setPassword(student.password || '123456');
    setPhone(student.phone || '');
    setEmail(student.email || '');
    setBatch(student.batch || BATCH_OPTIONS[0]);
    setSelectedAvatar(student.avatar || AVATAR_OPTIONS[0]);
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBn.trim()) {
      setFormError('শিক্ষার্থীর বাংলা নাম প্রদান করুন');
      return;
    }
    if (!studentId.trim()) {
      setFormError('স্টুডেন্ট আইডি প্রদান করুন');
      return;
    }
    if (!password.trim()) {
      setFormError('লগইন পাসওয়ার্ড প্রদান করুন');
      return;
    }

    if (editingStudent) {
      // Update
      const updated: User = {
        ...editingStudent,
        name: nameBn.trim(),
        nameEn: nameEn.trim() || nameBn.trim(),
        studentId: studentId.trim(),
        password: password.trim(),
        phone: phone.trim(),
        email: email.trim() || `${studentId.toLowerCase()}@ctc.edu.bd`,
        batch,
        batchEn: batch,
        avatar: selectedAvatar,
      };
      onUpdateStudent(updated);
      setIsAddModalOpen(false);
    } else {
      // Create new
      const newUser: User = {
        id: `student-${Date.now()}`,
        name: nameBn.trim(),
        nameEn: nameEn.trim() || nameBn.trim(),
        studentId: studentId.trim(),
        password: password.trim(),
        phone: phone.trim(),
        email: email.trim() || `${studentId.toLowerCase()}@ctc.edu.bd`,
        role: 'student',
        avatar: selectedAvatar,
        batch,
        batchEn: batch,
        typingSpeed: 0,
        typingAccuracy: 100,
        points: 50, // Welcome points
        rank: students.length + 1,
        completedTasks: 0,
        totalSubmissions: 0,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
      };

      try {
        onAddStudent(newUser);
        setIsAddModalOpen(false);
        // Automatically open the printable Slip modal for immediate printing/handover!
        setSlipStudent(newUser);
      } catch (err: any) {
        setFormError(err.message || 'শিক্ষার্থী যোগ করতে সমস্যা হয়েছে');
      }
    }
  };

  const handleCopyCredentials = (student: User) => {
    const text = `🏢 কম্পিউটার প্রশিক্ষণ কেন্দ্র (Computer Training Center)\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n👤 শিক্ষার্থী: ${student.name} (${student.nameEn})\n🆔 স্টুডেন্ট আইডি: ${student.studentId}\n🔑 পাসওয়ার্ড: ${student.password || '123456'}\n📚 ব্যাচ: ${student.batch}\n🌐 লগইন লিঙ্ক: কম্পিউটার ল্যাব পোর্টাল\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n(এই তথ্য গোপন রাখুন এবং নিরাপদে সংরক্ষণ করুন)`;
    navigator.clipboard.writeText(text);
    setCopiedId(student.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.nameEn && s.nameEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.studentId && s.studentId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.phone && s.phone.includes(searchQuery));

    const matchesBatch = selectedBatch === 'all' || s.batch === selectedBatch;
    return matchesSearch && matchesBatch;
  });

  return (
    <div id="student-management-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-6xl mx-auto text-[#1E293B]">
      {/* Top Banner & Metric Summary */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#EFF6FF] text-[#3B82F6] rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B]">
              👥 {language === 'bn' ? 'শিক্ষার্থী ব্যবস্থাপনা ও আইডি কন্ট্রোল' : 'Student Management & ID Control'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {language === 'bn' 
              ? 'নতুন শিক্ষার্থীদের ভর্তি করুন, ইউনিক আইডি ও পাসওয়ার্ড তৈরি করুন এবং পারফরম্যান্স ট্র্যাক করুন'
              : 'Enroll students, generate login credentials slips, and monitor center performance'}
          </p>
        </div>

        <button
          id="btn-add-new-student"
          type="button"
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer shrink-0"
        >
          <UserPlus className="w-5 h-5" />
          {language === 'bn' ? '➕ নতুন শিক্ষার্থী ভর্তি করুন' : '➕ Enroll New Student'}
        </button>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs font-bold text-[#64748B] uppercase">মোট শিক্ষার্থী</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1E293B] mt-1">{students.length} জন</div>
          <div className="text-[11px] text-[#3B82F6] font-medium mt-1">🎓 সক্রিয় লার্নার</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs font-bold text-[#64748B] uppercase">সক্রিয় ব্যাচ সংখ্যা</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1E293B] mt-1">
            {new Set(students.map(s => s.batch)).size || 1} টি
          </div>
          <div className="text-[11px] text-[#10B981] font-medium mt-1">📚 চলমান প্রশিক্ষণ</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs font-bold text-[#64748B] uppercase">গড় টাইপিং গতি</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1E293B] mt-1">
            {students.length > 0 ? Math.round(students.reduce((a, b) => a + (b.typingSpeed || 0), 0) / students.length) : 0} <span className="text-xs text-[#64748B]">WPM</span>
          </div>
          <div className="text-[11px] text-[#3B82F6] font-medium mt-1">⚡ ল্যাব অ্যাভারেজ</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs font-bold text-[#64748B] uppercase">অ্যাসাইনমেন্ট জমা</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1E293B] mt-1">
            {students.reduce((a, b) => a + (b.totalSubmissions || 0), 0)} টি
          </div>
          <div className="text-[11px] text-[#D97706] font-medium mt-1">📁 ব্যবহারিক কাজ</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'নাম, আইডি বা ফোন নম্বর দিয়ে খুঁজুন...' : 'Search by name, ID or phone...'}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] text-[#1E293B]"
          />
        </div>

        {/* Batch Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#64748B] shrink-0" />
          <select
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
            className="w-full sm:w-auto text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2 text-[#1E293B] focus:outline-none focus:border-[#3B82F6]"
          >
            <option value="all">সবগুলো ব্যাচ ({students.length})</option>
            {BATCH_OPTIONS.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Students Table / List */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F8FAFC] text-[#64748B] font-bold border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3.5 px-4">শিক্ষার্থীর বিবরণ</th>
                  <th className="py-3.5 px-4">স্টুডেন্ট আইডি</th>
                  <th className="py-3.5 px-4">পাসওয়ার্ড</th>
                  <th className="py-3.5 px-4">ব্যাচ ও কোর্স</th>
                  <th className="py-3.5 px-4 text-center">টাইপিং স্পিড</th>
                  <th className="py-3.5 px-4 text-center">পয়েন্ট</th>
                  <th className="py-3.5 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredStudents.map((student) => {
                  const isCopied = copiedId === student.id;
                  const isPassVisible = visiblePasswords[student.id];

                  return (
                    <tr key={student.id} className="hover:bg-[#F8FAFC] transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={student.avatar}
                            alt={student.name}
                            className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0]"
                          />
                          <div>
                            <div className="font-bold text-[#1E293B]">{student.name}</div>
                            <div className="text-[11px] text-[#64748B]">{student.nameEn || student.email}</div>
                            {student.phone && (
                              <div className="text-[10px] text-[#3B82F6] flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3" /> {student.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Student ID */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-blue-100 text-[#3B82F6] font-mono font-bold text-xs">
                          <span>{student.studentId}</span>
                        </div>
                      </td>

                      {/* Password */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#1E293B]">
                          <span>{isPassVisible ? student.password : '••••••'}</span>
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(student.id)}
                            className="text-[#64748B] hover:text-[#3B82F6] text-[10px] underline ml-1 cursor-pointer"
                          >
                            {isPassVisible ? 'লুকান' : 'দেখুন'}
                          </button>
                        </div>
                      </td>

                      {/* Batch */}
                      <td className="py-3.5 px-4">
                        <span className="text-xs text-[#475569] font-medium line-clamp-1">
                          {student.batch}
                        </span>
                      </td>

                      {/* Typing Speed */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="font-bold text-[#1E293B]">
                          {student.typingSpeed || 0} <span className="text-[10px] text-[#64748B]">WPM</span>
                        </div>
                        <div className="text-[10px] text-[#64748B]">
                          {student.typingAccuracy || 100}% একুরেসি
                        </div>
                      </td>

                      {/* Points */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-[#FFFBEB] text-[#D97706] font-bold text-xs border border-amber-100">
                          {student.points || 0} pts
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Copy Info Slip */}
                          <button
                            type="button"
                            title="লগইন তথ্য কপি করুন"
                            onClick={() => handleCopyCredentials(student)}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#3B82F6] text-[#64748B] transition-colors cursor-pointer"
                          >
                            {isCopied ? <Check className="w-4 h-4 text-[#10B981]" /> : <Copy className="w-4 h-4" />}
                          </button>

                          {/* Print Slip */}
                          <button
                            type="button"
                            title="আইডি কার্ড / লগইন স্লিপ প্রিন্ট"
                            onClick={() => setSlipStudent(student)}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#3B82F6] text-[#64748B] transition-colors cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Chat */}
                          {onSelectStudentForChat && (
                            <button
                              type="button"
                              title="শিক্ষার্থীকে মেসেজ পাঠান"
                              onClick={() => onSelectStudentForChat(student)}
                              className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#3B82F6] text-[#64748B] transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                          )}

                          {/* Edit */}
                          <button
                            type="button"
                            title="তথ্য এডিট করুন"
                            onClick={() => handleOpenEditModal(student)}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-100 text-[#64748B] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            title="শিক্ষার্থী মুছে ফেলুন"
                            onClick={() => {
                              if (window.confirm(`আপনি কি সত্যিই '${student.name}' এর অ্যাকাউন্ট মুছে ফেলতে চান?`)) {
                                onDeleteStudent(student.id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-3xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[#1E293B]">কোন শিক্ষার্থী পাওয়া যায়নি</h3>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto mt-1 mb-6">
              {students.length === 0 
                ? 'এখনও কোনো শিক্ষার্থী ভর্তি করা হয়নি। উপরে "নতুন শিক্ষার্থী ভর্তি করুন" বাটনে ক্লিক করে প্রথম শিক্ষার্থীর আইডি ও পাসওয়ার্ড তৈরি করুন।'
                : 'আপনার সার্চ বা ফিল্টারের সাথে কোনো শিক্ষার্থীর তথ্য মেলেনি।'}
            </p>
            {students.length === 0 && (
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="px-6 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 cursor-pointer"
              >
                ➕ প্রথম শিক্ষার্থী ভর্তি করুন
              </button>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: Add/Edit Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-[#64748B] hover:text-[#1E293B] p-1.5 rounded-full hover:bg-[#F8FAFC] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1E293B]">
                  {editingStudent ? '✏️ শিক্ষার্থীর তথ্য সংশোধন' : '👨‍🎓 নতুন শিক্ষার্থী ভর্তি ও আইডি তৈরি'}
                </h3>
                <p className="text-xs text-[#64748B]">শিক্ষার্থীর নাম, ব্যাচ এবং ইউনিক লগইন ক্রেডেনশিয়াল দিন</p>
              </div>
            </div>

            {formError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSaveStudent} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    শিক্ষার্থীর পূর্ণ নাম (বাংলা): *
                  </label>
                  <input
                    type="text"
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    placeholder="যেমন: আব্দুল কাদের"
                    className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Full Name (English):
                  </label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Abdul Kader"
                    className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                  />
                </div>
              </div>

              {/* Generated ID & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EFF6FF]/60 p-3.5 rounded-2xl border border-blue-100">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#1E293B]">
                      স্টুডেন্ট আইডি (Login ID): *
                    </label>
                    <button
                      type="button"
                      onClick={() => setStudentId(generateAutoStudentId())}
                      className="text-[10px] text-[#3B82F6] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> অটো
                    </button>
                  </div>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="CTC-2026-001"
                    className="w-full p-2 text-xs sm:text-sm font-mono font-bold bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] text-[#1E293B]"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#1E293B]">
                      পাসওয়ার্ড (Password): *
                    </label>
                    <button
                      type="button"
                      onClick={() => setPassword(generateRandomPassword())}
                      className="text-[10px] text-[#3B82F6] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> জেনারেট
                    </button>
                  </div>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="123456"
                    className="w-full p-2 text-xs sm:text-sm font-mono font-bold bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] text-[#1E293B]"
                    required
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    মোবাইল নম্বর (Mobile Phone):
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01711-XXXXXX"
                    className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    ইমেইল (ঐচ্ছিক):
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kader@gmail.com"
                    className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                  />
                </div>
              </div>

              {/* Batch Selector */}
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  ব্যাচ ও কোর্স নির্ধারণ:
                </label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] text-[#1E293B]"
                >
                  {BATCH_OPTIONS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Avatar Selector */}
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-2">
                  প্রোফাইল ছবি নির্বাচন:
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {AVATAR_OPTIONS.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt={`Avatar ${idx}`}
                      onClick={() => setSelectedAvatar(av)}
                      className={`w-10 h-10 rounded-full object-cover cursor-pointer border-2 transition-all ${
                        selectedAvatar === av ? 'border-[#3B82F6] scale-110 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold text-xs hover:bg-[#F8FAFC] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  {editingStudent ? '💾 পরিবর্তন সংরক্ষণ করুন' : '✅ শিক্ষার্থী যুক্ত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Official Printable Student ID & Login Slip */}
      {slipStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] relative">
            <button
              type="button"
              onClick={() => setSlipStudent(null)}
              className="absolute top-4 right-4 text-[#64748B] hover:text-[#1E293B] p-1.5 rounded-full hover:bg-[#F8FAFC] cursor-pointer print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Slip Printable Area */}
            <div id="printable-student-slip" className="border-2 border-dashed border-[#3B82F6]/40 p-5 rounded-2xl bg-[#F8FAFC]">
              {/* Slip Header */}
              <div className="text-center pb-3 border-b border-[#E2E8F0]">
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-2">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1E293B]">কম্পিউটার প্রশিক্ষণ কেন্দ্র</h3>
                <p className="text-[11px] text-[#64748B]">শিক্ষার্থী ভর্তি ও পোর্টাল লগইন স্লিপ</p>
              </div>

              {/* Student Details */}
              <div className="py-4 space-y-2.5 text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={slipStudent.avatar}
                    alt={slipStudent.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
                  />
                  <div>
                    <div className="font-bold text-sm text-[#1E293B]">{slipStudent.name}</div>
                    <div className="text-[#64748B]">{slipStudent.nameEn}</div>
                    <div className="text-[11px] text-[#3B82F6] font-medium">{slipStudent.batch}</div>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-[#E2E8F0] space-y-1.5 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B] font-semibold">স্টুডেন্ট আইডি (Login ID):</span>
                    <span className="font-mono font-bold text-[#3B82F6] text-sm">{slipStudent.studentId}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B] font-semibold">পাসওয়ার্ড (Password):</span>
                    <span className="font-mono font-bold text-[#1E293B] text-sm">{slipStudent.password || '123456'}</span>
                  </div>
                  {slipStudent.phone && (
                    <div className="flex justify-between items-center">
                      <span className="text-[#64748B] font-semibold">ফোন নম্বর:</span>
                      <span className="text-[#1E293B]">{slipStudent.phone}</span>
                    </div>
                  )}
                </div>

                <p className="text-[10px] text-[#64748B] text-center italic mt-2">
                  * এই আইডি ও পাসওয়ার্ড ব্যবহার করে প্রশিক্ষণ কেন্দ্রের কম্পিউটার ল্যাব পোর্টালে লগইন করে টাইপিং টেস্ট ও অ্যাসাইনমেন্ট জমা দিন।
                </p>
              </div>
            </div>

            {/* Slip Action Buttons */}
            <div className="flex items-center gap-2 mt-4 print:hidden">
              <button
                type="button"
                onClick={() => handleCopyCredentials(slipStudent)}
                className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-[#1E293B] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#F8FAFC] cursor-pointer"
              >
                {copiedId === slipStudent.id ? (
                  <>
                    <Check className="w-4 h-4 text-[#10B981]" />
                    <span>কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#3B82F6]" />
                    <span>📋 তথ্য কপি করুন</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>🖨️ স্লিপ প্রিন্ট</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
