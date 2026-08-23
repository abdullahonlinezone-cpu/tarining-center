import React, { useState } from 'react';
import { User, Assignment, Submission, Language } from '../types';
import { translations } from '../utils/translations';
import { 
  FileCheck2, 
  Calendar, 
  Download, 
  Upload, 
  Award, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  PlusCircle, 
  FileText, 
  Send, 
  Edit3,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

interface AssignmentsViewProps {
  currentUser: User;
  language: Language;
  assignments: Assignment[];
  submissions: Submission[];
  onSubmitTask: (assignmentId: string, fileName: string, notes: string) => void;
  onGradeSubmission: (submissionId: string, marks: number, feedback: string) => void;
  onOpenCreateTaskModal: () => void;
}

export const AssignmentsView: React.FC<AssignmentsViewProps> = ({
  currentUser,
  language,
  assignments,
  submissions,
  onSubmitTask,
  onGradeSubmission,
  onOpenCreateTaskModal,
}) => {
  const t = translations[language];

  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [selectedAssignmentForSubmission, setSelectedAssignmentForSubmission] = useState<Assignment | null>(null);
  const [selectedSubmissionForGrading, setSelectedSubmissionForGrading] = useState<Submission | null>(null);
  
  // Submission form state
  const [uploadFileName, setUploadFileName] = useState<string>('');
  const [submissionNotes, setSubmissionNotes] = useState<string>('');
  
  // Grading form state
  const [gradingMarks, setGradingMarks] = useState<number>(45);
  const [gradingFeedback, setGradingFeedback] = useState<string>('');

  // Download simulation toast
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const handleDownloadAttachment = (assignment: Assignment) => {
    const fileName = assignment.attachmentName || `${assignment.title}.docx`;
    setDownloadToast(`${fileName} ডাউনলোড সফল হয়েছে! (Downloaded)`);
    setTimeout(() => setDownloadToast(null), 3000);
  };

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSelectedAssignmentForSubmission(assignment);
    setUploadFileName(`${currentUser.name}_${assignment.module}_Solution.docx`);
    setSubmissionNotes('');
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentForSubmission) return;
    onSubmitTask(
      selectedAssignmentForSubmission.id,
      uploadFileName || 'Assignment_Submission.docx',
      submissionNotes || 'অ্যাসাইনমেন্ট সম্পন্ন করে জমা দেওয়া হলো।'
    );
    setSelectedAssignmentForSubmission(null);
  };

  const handleOpenGradingModal = (sub: Submission) => {
    setSelectedSubmissionForGrading(sub);
    setGradingMarks(sub.marksScored || 45);
    setGradingFeedback(sub.feedback || 'চমৎকার এবং সুশৃঙ্খল কাজ হয়েছে!');
  };

  const handleConfirmGrading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmissionForGrading) return;
    onGradeSubmission(selectedSubmissionForGrading.id, Number(gradingMarks), gradingFeedback);
    setSelectedSubmissionForGrading(null);
  };

  return (
    <div id="assignments-view-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-6xl mx-auto text-[#1E293B]">
      {/* Toast Notification */}
      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1E293B] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700 animate-slideUp">
          <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
          <span className="text-sm font-medium">{downloadToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-[#3B82F6]" />
            {t.tasksHeader}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.tasksSubheader}
          </p>
        </div>

        {currentUser.role === 'instructor' && (
          <button
            id="btn-create-new-task"
            type="button"
            onClick={onOpenCreateTaskModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            {t.newTaskBtn}
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: t.filterAll },
          { id: 'pending', label: t.filterPending },
          { id: 'submitted', label: t.filterSubmitted },
          { id: 'graded', label: t.filterGraded },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveFilter(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === tab.id
                ? 'bg-[#3B82F6] text-white shadow-xs'
                : 'bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] border border-[#E2E8F0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Assignments Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((assignment) => {
          const userSub = submissions.find(
            (s) => s.assignmentId === assignment.id && s.studentId === currentUser.id
          );

          // Apply filters
          if (activeFilter === 'pending' && userSub) return null;
          if (activeFilter === 'submitted' && !userSub) return null;
          if (activeFilter === 'graded' && userSub?.status !== 'graded') return null;

          return (
            <div
              key={assignment.id}
              id={`card-assignment-${assignment.id}`}
              className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Module & Deadline badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EFF6FF] text-[#3B82F6] border border-blue-100">
                    {language === 'en' ? assignment.moduleEn : assignment.module}
                  </span>
                  <span className="text-xs font-semibold text-[#F59E0B] flex items-center gap-1 bg-[#FFFBEB] px-2 py-0.5 rounded-md border border-amber-100">
                    <Clock className="w-3.5 h-3.5" />
                    {assignment.deadline}
                  </span>
                </div>

                {/* Assignment Title */}
                <h3 className="text-base sm:text-lg font-bold text-[#1E293B] leading-snug">
                  {language === 'en' ? assignment.titleEn : assignment.title}
                </h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[#64748B] mt-2 leading-relaxed line-clamp-3">
                  {language === 'en' ? assignment.descriptionEn : assignment.description}
                </p>

                {/* Instructions List */}
                <div className="mt-3 p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-1.5 text-xs text-[#475569]">
                  <div className="font-bold text-[11px] text-[#64748B] uppercase">
                    {language === 'bn' ? '📌 কাজের শর্তাবলী:' : '📌 Guidelines:'}
                  </div>
                  {(language === 'en' ? assignment.instructionsEn : assignment.instructions).slice(0, 2).map((ins, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="text-[#3B82F6] font-bold">•</span>
                      <span>{ins}</span>
                    </div>
                  ))}
                </div>

                {/* Total Marks & Downloadable Template */}
                <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-[#F1F5F9]">
                  <span className="font-bold text-[#1E293B]">
                    {t.totalMarks}: <span className="text-[#3B82F6] font-black">{assignment.totalMarks}</span>
                  </span>
                  {assignment.attachmentName && (
                    <button
                      type="button"
                      onClick={() => handleDownloadAttachment(assignment)}
                      className="text-[#3B82F6] hover:text-blue-700 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      📎 {t.downloadBrief}
                    </button>
                  )}
                </div>
              </div>

              {/* Status Section and Action Buttons */}
              <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
                {/* Trainee View */}
                {currentUser.role === 'student' && (
                  <div>
                    {userSub ? (
                      <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#64748B]">
                            {language === 'bn' ? 'স্ট্যাটাস:' : 'Status:'}
                          </span>
                          {userSub.status === 'graded' ? (
                            <span className="px-2 py-0.5 rounded-md font-bold text-[#10B981] bg-[#ECFDF5] border border-emerald-100 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> 🟢 {t.statusGraded} ({userSub.marksScored}/{assignment.totalMarks})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md font-bold text-[#F59E0B] bg-[#FFFBEB] border border-amber-100 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> 🟡 {t.statusPending} (অপেক্ষমান)
                            </span>
                          )}
                        </div>

                        {userSub.feedback && (
                          <div className="text-xs text-[#1E293B] bg-white p-2.5 rounded-lg border border-[#E2E8F0]">
                            <span className="font-bold text-[#1E293B] block mb-0.5">
                              💬 {t.trainerFeedback}:
                            </span>
                            <span className="italic text-[#475569]">{userSub.feedback}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        id={`btn-submit-task-${assignment.id}`}
                        type="button"
                        onClick={() => handleOpenSubmitModal(assignment)}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        📤 [ফাইল আপলোড] {t.submitTask}
                      </button>
                    )}
                  </div>
                )}

                {/* Instructor View: Grading Submissions */}
                {currentUser.role === 'instructor' && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#1E293B] flex items-center justify-between">
                      <span>প্রশিক্ষণার্থীদের জমা দেওয়া কাজ:</span>
                      <span className="text-[#3B82F6]">{submissions.filter(s => s.assignmentId === assignment.id).length} টি জমা</span>
                    </div>

                    {submissions
                      .filter((s) => s.assignmentId === assignment.id)
                      .map((sub) => (
                        <div key={sub.id} className="p-2.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-xs space-y-1.5">
                          <div className="flex items-center justify-between font-bold text-[#1E293B]">
                            <span>👩‍🎓 {sub.studentName}</span>
                            {sub.status === 'graded' ? (
                              <span className="text-[#10B981] font-bold">🟢 {sub.marksScored}/{assignment.totalMarks}</span>
                            ) : (
                              <span className="text-[#F59E0B] font-bold">🟡 মূল্যায়ন বাকি</span>
                            )}
                          </div>
                          <p className="text-[#64748B] text-[11px] truncate">
                            📁 {sub.fileName || 'Assignment.docx'} • "{sub.notes}"
                          </p>
                          <button
                            type="button"
                            onClick={() => handleOpenGradingModal(sub)}
                            className="w-full py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all"
                          >
                            <Award className="w-3.5 h-3.5 text-[#F59E0B]" />
                            {sub.status === 'graded' ? 'নম্বর পরিবর্তন / রি-গ্রেড' : 'নম্বর ও ফিডব্যাক দিন'}
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Trainee Submission Modal */}
      {selectedAssignmentForSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0]">
            <h3 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#3B82F6]" />
              {t.submissionModalTitle}: {language === 'en' ? selectedAssignmentForSubmission.titleEn : selectedAssignmentForSubmission.title}
            </h3>

            <form onSubmit={handleConfirmSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                  📎 {t.uploadFileLabel}
                </label>
                <input
                  type="text"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  placeholder="যেমন: Abdul_Kader_Resume.docx"
                  className="w-full p-2.5 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                  📝 {t.notesLabel}
                </label>
                <textarea
                  rows={3}
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="w-full p-3 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAssignmentForSubmission(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold text-xs hover:bg-[#F8FAFC] cursor-pointer transition-all"
                >
                  {t.cancelBtn}
                </button>
                <button
                  id="btn-confirm-submit-assignment"
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 cursor-pointer transition-all"
                >
                  📤 {t.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instructor Grading Modal */}
      {selectedSubmissionForGrading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0]">
            <h3 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#F59E0B]" />
              👨‍🏫 কাজের মূল্যায়ন ও নম্বর প্রদান
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              প্রশিক্ষণার্থী: <span className="font-bold text-[#1E293B]">{selectedSubmissionForGrading.studentName}</span>
            </p>

            <form onSubmit={handleConfirmGrading} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  প্রাপ্ত নম্বর (Marks Out of 50):
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={gradingMarks}
                  onChange={(e) => setGradingMarks(Number(e.target.value))}
                  className="w-full p-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC] font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  প্রশিক্ষকের ফিডব্যাক ও পরামর্শ:
                </label>
                <textarea
                  rows={3}
                  value={gradingFeedback}
                  onChange={(e) => setGradingFeedback(e.target.value)}
                  placeholder="কাজের গুণগত মান চমৎকার..."
                  className="w-full p-3 text-xs sm:text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#3B82F6] bg-[#F8FAFC]"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubmissionForGrading(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold text-xs hover:bg-[#F8FAFC] cursor-pointer transition-all"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-xs shadow-md cursor-pointer transition-all"
                >
                  💾 নম্বর ও ফিডব্যাক সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
