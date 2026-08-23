import React, { useState } from 'react';
import { 
  User, 
  Notice, 
  Assignment, 
  Submission, 
  Message, 
  TypingResult, 
  LeaderboardEntry, 
  Language 
} from './types';
import { 
  getInitialLanguage, 
  saveLanguage, 
  getActiveUserSession,
  saveCurrentUser, 
  getUsers,
  addUser,
  updateUser,
  deleteUser,
  getNotices, 
  saveNotices, 
  getAssignments, 
  saveAssignments, 
  getSubmissions, 
  saveSubmissions, 
  getMessages, 
  saveMessages, 
  getTypingResults, 
  saveTypingResults, 
  getLeaderboard
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { NavigationTabs, TabType } from './components/NavigationTabs';
import { DashboardView } from './components/DashboardView';
import { StudentManagementView } from './components/StudentManagementView';
import { TypingTestView } from './components/TypingTestView';
import { AssignmentsView } from './components/AssignmentsView';
import { MessagingView } from './components/MessagingView';
import { LeaderboardView } from './components/LeaderboardView';
import { NoticeBoardView } from './components/NoticeBoardView';
import { ProfileView } from './components/ProfileView';
import { LoginModal } from './components/LoginModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { CreateNoticeModal } from './components/CreateNoticeModal';
import { AuthScreen } from './components/AuthScreen';
import { Cloud } from 'lucide-react';

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  
  // Current active user session (null by default if not logged in to show the 2 options)
  const [currentUser, setCurrentUser] = useState<User | null>(() => getActiveUserSession());
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Real enrolled students list from storage
  const [students, setStudents] = useState<User[]>(() => {
    return getUsers().filter((u) => u.role === 'student');
  });

  // Selected student for direct messaging
  const [selectedStudentChat, setSelectedStudentChat] = useState<User | null>(null);

  // Core collections
  const [notices, setNotices] = useState<Notice[]>(getNotices);
  const [assignments, setAssignments] = useState<Assignment[]>(getAssignments);
  const [submissions, setSubmissions] = useState<Submission[]>(getSubmissions);
  const [messages, setMessages] = useState<Message[]>(getMessages);
  const [typingHistory, setTypingHistory] = useState<TypingResult[]>(getTypingResults);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(getLeaderboard);

  // Modals state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isCreateNoticeModalOpen, setIsCreateNoticeModalOpen] = useState(false);

  // Sync language
  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    saveLanguage(newLang);
  };

  // Student CRUD operations by Admin (Teacher)
  const handleAddStudent = (newStudent: User) => {
    addUser(newStudent);
    const updated = getUsers().filter((u) => u.role === 'student');
    setStudents(updated);
    setLeaderboard(getLeaderboard());
  };

  const handleUpdateStudent = (updatedStudent: User) => {
    updateUser(updatedStudent);
    const updated = getUsers().filter((u) => u.role === 'student');
    setStudents(updated);
    setLeaderboard(getLeaderboard());
    if (currentUser && currentUser.id === updatedStudent.id) {
      setCurrentUser(updatedStudent);
      saveCurrentUser(updatedStudent);
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    deleteUser(studentId);
    const updated = getUsers().filter((u) => u.role === 'student');
    setStudents(updated);
    setLeaderboard(getLeaderboard());
    if (currentUser && currentUser.id === studentId) {
      const admin = getUsers().find((u) => u.role === 'instructor');
      setCurrentUser(admin || null);
      saveCurrentUser(admin || null);
    }
  };

  // Switch role or logout to the 2 role choices screen
  const handleLogout = () => {
    setCurrentUser(null);
    saveCurrentUser(null);
  };

  const handleSwitchRole = () => {
    handleLogout();
  };

  const handleSelectUser = (user: User) => {
    setCurrentUser(user);
    saveCurrentUser(user);
  };

  const handleSelectStudentForChat = (student: User) => {
    setSelectedStudentChat(student);
    setActiveTab('messages');
  };

  // Save typing test score
  const handleSaveTypingResult = (result: TypingResult) => {
    if (!currentUser) return;
    const updatedHistory = [result, ...typingHistory];
    setTypingHistory(updatedHistory);
    saveTypingResults(updatedHistory);

    // Update current user points & speed
    const newPoints = (currentUser.points || 0) + result.pointsEarned;
    const newSpeed = Math.round(((currentUser.typingSpeed || 0) * 3 + result.wpm) / 4);
    const newAccuracy = Math.round(((currentUser.typingAccuracy || 100) * 3 + result.accuracy) / 4);

    const updatedUser: User = {
      ...currentUser,
      points: newPoints,
      typingSpeed: newSpeed,
      typingAccuracy: newAccuracy,
    };

    setCurrentUser(updatedUser);
    saveCurrentUser(updatedUser);
    updateUser(updatedUser);

    // Refresh students list & leaderboard
    setStudents(getUsers().filter((u) => u.role === 'student'));
    setLeaderboard(getLeaderboard());
  };

  // Submit task by student
  const handleSubmitTask = (assignmentId: string, fileName: string, notes: string) => {
    if (!currentUser) return;
    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      assignmentId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      submittedAt: new Date().toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US'),
      fileName,
      notes,
      status: 'pending',
    };

    const updatedSubmissions = [newSubmission, ...submissions];
    setSubmissions(updatedSubmissions);
    saveSubmissions(updatedSubmissions);

    const updatedUser: User = {
      ...currentUser,
      totalSubmissions: (currentUser.totalSubmissions || 0) + 1,
    };
    setCurrentUser(updatedUser);
    saveCurrentUser(updatedUser);
    updateUser(updatedUser);
  };

  // Grade submission by instructor
  const handleGradeSubmission = (submissionId: string, marks: number, feedback: string) => {
    if (!currentUser) return;
    const updatedSubmissions = submissions.map((sub) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          status: 'graded' as const,
          marksScored: marks,
          feedback: feedback,
          gradedBy: currentUser.name,
          gradedAt: new Date().toISOString().split('T')[0],
        };
      }
      return sub;
    });

    setSubmissions(updatedSubmissions);
    saveSubmissions(updatedSubmissions);

    // Award marks to student
    const targetSub = submissions.find((s) => s.id === submissionId);
    if (targetSub) {
      const studentToAward = getUsers().find((u) => u.id === targetSub.studentId);
      if (studentToAward) {
        const updatedStudent: User = {
          ...studentToAward,
          points: (studentToAward.points || 0) + marks,
          completedTasks: (studentToAward.completedTasks || 0) + 1,
        };
        updateUser(updatedStudent);
        setStudents(getUsers().filter((u) => u.role === 'student'));
        setLeaderboard(getLeaderboard());
      }
    }
  };

  // Add new assignment by instructor
  const handleAddTask = (taskData: Omit<Assignment, 'id' | 'createdAt'>) => {
    const newAssignment: Assignment = {
      ...taskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updatedAssignments = [newAssignment, ...assignments];
    setAssignments(updatedAssignments);
    saveAssignments(updatedAssignments);
  };

  // Add notice by instructor
  const handleAddNotice = (noticeData: Omit<Notice, 'id' | 'date'>) => {
    const newNotice: Notice = {
      ...noticeData,
      id: `notice-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };

    const updatedNotices = [newNotice, ...notices];
    setNotices(updatedNotices);
    saveNotices(updatedNotices);
  };

  // Send message
  const handleSendMessage = (text: string, recipientId: string = 'all') => {
    if (!currentUser) return;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverId: recipientId,
      text,
      timestamp: language === 'bn' ? 'এইমাত্র' : 'Just now',
      isRead: true,
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    saveMessages(updatedMessages);
  };

  // If no user is logged in, show the initial 2-choice screen (Teacher & Student)
  if (!currentUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleSelectUser}
        language={language}
        onLanguageChange={handleLanguageChange}
      />
    );
  }

  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;
  const pendingTasksCount = assignments.length - submissions.filter((s) => s.studentId === currentUser.id).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col font-['Hind_Siliguri',sans-serif]">
      {/* Top Main Navbar */}
      <Navbar
        currentUser={currentUser}
        language={language}
        onLanguageChange={handleLanguageChange}
        onSwitchRole={handleSwitchRole}
        onLogout={handleLogout}
        onOpenLogin={() => setIsLoginModalOpen(true)}
      />

      {/* Navigation Tabs Bar */}
      <NavigationTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        userRole={currentUser.role}
        unreadMessagesCount={unreadMessagesCount}
        pendingTasksCount={Math.max(0, pendingTasksCount)}
        studentsCount={students.length}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            language={language}
            studentsCount={students.length}
            notices={notices}
            assignments={assignments}
            messages={messages}
            onNavigateTab={setActiveTab}
            onOpenCreateTaskModal={() => setIsCreateTaskModalOpen(true)}
            onOpenCreateNoticeModal={() => setIsCreateNoticeModalOpen(true)}
          />
        )}

        {activeTab === 'students' && currentUser.role === 'instructor' && (
          <StudentManagementView
            students={students}
            language={language}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onSelectStudentForChat={handleSelectStudentForChat}
          />
        )}

        {activeTab === 'typing' && (
          <TypingTestView
            currentUser={currentUser}
            language={language}
            onSaveTypingResult={handleSaveTypingResult}
            typingHistory={typingHistory}
          />
        )}

        {activeTab === 'tasks' && (
          <AssignmentsView
            currentUser={currentUser}
            language={language}
            assignments={assignments}
            submissions={submissions}
            onSubmitTask={handleSubmitTask}
            onGradeSubmission={handleGradeSubmission}
            onOpenCreateTaskModal={() => setIsCreateTaskModalOpen(true)}
          />
        )}

        {activeTab === 'messages' && (
          <MessagingView
            currentUser={currentUser}
            language={language}
            students={students}
            messages={messages}
            selectedStudentChat={selectedStudentChat}
            onSendMessage={handleSendMessage}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            currentUser={currentUser}
            language={language}
            leaderboard={leaderboard}
            students={students}
          />
        )}

        {activeTab === 'notices' && (
          <NoticeBoardView
            currentUser={currentUser}
            language={language}
            notices={notices}
            onOpenCreateNoticeModal={() => setIsCreateNoticeModalOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            language={language}
            typingHistory={typingHistory}
            submissions={submissions}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Cloud Server & Status Footer */}
      <footer className="bg-white border-t border-[#E2E8F0] mt-12 py-6 text-xs text-[#64748B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
            <Cloud className="w-4 h-4 text-[#3B82F6]" />
            <span>
              {language === 'bn' 
                ? '☁️ কেন্দ্রীয় ডাটাবেজ: একক শিক্ষক ও অ্যাডমিন দ্বারা শিক্ষার্থী আইডি ও ফলাফল পরিচালিত • রিয়েল-টাইম অটো সেভ' 
                : '☁️ Central Database: Single Teacher/Admin ID Control & Real-time Auto Save'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[#64748B]">
              © ২০২৬ কম্পিউটার প্রশিক্ষণ কেন্দ্র • স্মার্ট ম্যানেজমেন্ট সিস্টেম
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        onSelectUser={handleSelectUser}
        language={language}
      />

      <CreateTaskModal
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        onAddTask={handleAddTask}
        language={language}
      />

      <CreateNoticeModal
        isOpen={isCreateNoticeModalOpen}
        onClose={() => setIsCreateNoticeModalOpen(false)}
        onAddNotice={handleAddNotice}
        language={language}
      />
    </div>
  );
}
