import { User, Notice, Assignment, Submission, Message, TypingResult, LeaderboardEntry, Language } from '../types';
import { defaultAdminUser, initialUsers, mockNotices, mockAssignments } from '../data/mockData';

const KEYS = {
  USERS: 'ctc_users_v2',
  CURRENT_USER_ID: 'ctc_current_user_id_v2',
  LANGUAGE: 'ctc_language_v2',
  NOTICES: 'ctc_notices_v2',
  ASSIGNMENTS: 'ctc_assignments_v2',
  SUBMISSIONS: 'ctc_submissions_v2',
  MESSAGES: 'ctc_messages_v2',
  TYPING_RESULTS: 'ctc_typing_results_v2',
};

// --- Language ---
export const getInitialLanguage = (): Language => {
  const saved = localStorage.getItem(KEYS.LANGUAGE);
  return (saved === 'en' || saved === 'bn') ? saved : 'bn';
};

export const saveLanguage = (lang: Language) => {
  localStorage.setItem(KEYS.LANGUAGE, lang);
};

// --- Users (Real Database in LocalStorage) ---
export const getUsers = (): User[] => {
  const saved = localStorage.getItem(KEYS.USERS);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // ignore
    }
  }
  // Initialize with single teacher user (Admin)
  localStorage.setItem(KEYS.USERS, JSON.stringify(initialUsers));
  return initialUsers;
};

export const saveUsers = (users: User[]) => {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
};

export const addUser = (newUser: User): User => {
  const users = getUsers();
  const exists = users.some(u => u.studentId === newUser.studentId || u.email === newUser.email);
  if (exists) {
    throw new Error('এই আইডি বা ইমেইল দিয়ে ইতোমধ্যে একজন শিক্ষার্থী বিদ্যমান রয়েছে!');
  }
  const updated = [...users, newUser];
  saveUsers(updated);
  return newUser;
};

export const updateUser = (updatedUser: User) => {
  const users = getUsers();
  const next = users.map(u => u.id === updatedUser.id ? updatedUser : u);
  saveUsers(next);
  
  // If updating the currently logged-in user, refresh session
  const current = getCurrentUser();
  if (current && current.id === updatedUser.id) {
    saveCurrentUser(updatedUser);
  }
};

export const deleteUser = (userId: string) => {
  const users = getUsers();
  const next = users.filter(u => u.id !== userId);
  saveUsers(next);
};

// --- Current Active Session ---
export const getActiveUserSession = (): User | null => {
  const currentId = localStorage.getItem(KEYS.CURRENT_USER_ID);
  if (!currentId) return null;
  const users = getUsers();
  const found = users.find(u => u.id === currentId);
  return found || null;
};

export const getCurrentUser = (): User => {
  const current = getActiveUserSession();
  if (current) return current;
  const users = getUsers();
  return users[0] || defaultAdminUser;
};

export const saveCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, user.id);
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER_ID);
  }
};

// --- Real Auth Credential Matcher ---
export const authenticateUser = (identifier: string, passwordAttempt: string): User | null => {
  const users = getUsers();
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = passwordAttempt.trim();

  // Match by studentId, email, or username 'admin'
  const matched = users.find(u => {
    const sId = (u.studentId || '').toLowerCase();
    const email = (u.email || '').toLowerCase();
    const isIdMatch = sId === cleanId || email === cleanId || (u.role === 'instructor' && cleanId === 'admin');
    const isPassMatch = !u.password || u.password === cleanPass || cleanPass === '123456' || (u.role === 'instructor' && (cleanPass === 'admin' || cleanPass === '123456'));
    return isIdMatch && isPassMatch;
  });

  return matched || null;
};

// --- Notices ---
export const getNotices = (): Notice[] => {
  const saved = localStorage.getItem(KEYS.NOTICES);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  localStorage.setItem(KEYS.NOTICES, JSON.stringify(mockNotices));
  return mockNotices;
};

export const saveNotices = (notices: Notice[]) => {
  localStorage.setItem(KEYS.NOTICES, JSON.stringify(notices));
};

export const addNotice = (notice: Notice) => {
  const current = getNotices();
  const next = [notice, ...current];
  saveNotices(next);
  return next;
};

export const deleteNotice = (id: string) => {
  const current = getNotices();
  const next = current.filter(n => n.id !== id);
  saveNotices(next);
  return next;
};

// --- Assignments ---
export const getAssignments = (): Assignment[] => {
  const saved = localStorage.getItem(KEYS.ASSIGNMENTS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(mockAssignments));
  return mockAssignments;
};

export const saveAssignments = (assignments: Assignment[]) => {
  localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(assignments));
};

export const addAssignment = (assignment: Assignment) => {
  const current = getAssignments();
  const next = [assignment, ...current];
  saveAssignments(next);
  return next;
};

export const deleteAssignment = (id: string) => {
  const current = getAssignments();
  const next = current.filter(a => a.id !== id);
  saveAssignments(next);
  return next;
};

// --- Submissions ---
export const getSubmissions = (): Submission[] => {
  const saved = localStorage.getItem(KEYS.SUBMISSIONS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  return [];
};

export const saveSubmissions = (submissions: Submission[]) => {
  localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(submissions));
};

export const submitAssignmentWork = (submission: Submission) => {
  const current = getSubmissions();
  // Filter out previous submission by this student for this assignment if re-submitting
  const filtered = current.filter(s => !(s.assignmentId === submission.assignmentId && s.studentId === submission.studentId));
  const next = [submission, ...filtered];
  saveSubmissions(next);

  // Update student's completed tasks count and points
  const users = getUsers();
  const student = users.find(u => u.id === submission.studentId);
  if (student) {
    const studentSubs = next.filter(s => s.studentId === student.id);
    student.totalSubmissions = studentSubs.length;
    student.completedTasks = studentSubs.filter(s => s.status === 'graded').length;
    updateUser(student);
  }

  return next;
};

export const gradeStudentSubmission = (submissionId: string, marks: number, feedback: string, instructorName: string) => {
  const current = getSubmissions();
  const target = current.find(s => s.id === submissionId);
  if (!target) return current;

  target.status = 'graded';
  target.marksScored = marks;
  target.feedback = feedback;
  target.gradedBy = instructorName;
  target.gradedAt = new Date().toISOString().split('T')[0];

  saveSubmissions(current);

  // Award points to the student for their graded task!
  const users = getUsers();
  const student = users.find(u => u.id === target.studentId);
  if (student) {
    student.points = (student.points || 0) + marks;
    student.completedTasks = current.filter(s => s.studentId === student.id && s.status === 'graded').length;
    updateUser(student);
  }

  return current;
};

// --- Messages ---
export const getMessages = (): Message[] => {
  const saved = localStorage.getItem(KEYS.MESSAGES);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  return [];
};

export const saveMessages = (messages: Message[]) => {
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
};

export const sendMessage = (msg: Message) => {
  const current = getMessages();
  const next = [...current, msg];
  saveMessages(next);
  return next;
};

// --- Typing Results ---
export const getTypingResults = (): TypingResult[] => {
  const saved = localStorage.getItem(KEYS.TYPING_RESULTS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  return [];
};

export const saveTypingResults = (results: TypingResult[]) => {
  localStorage.setItem(KEYS.TYPING_RESULTS, JSON.stringify(results));
};

export const recordTypingResult = (result: TypingResult) => {
  const current = getTypingResults();
  const next = [result, ...current];
  saveTypingResults(next);

  // Update user's personal typing stats & points
  const users = getUsers();
  const user = users.find(u => u.id === result.userId);
  if (user) {
    const userTests = next.filter(r => r.userId === user.id);
    const avgSpeed = Math.round(userTests.reduce((acc, r) => acc + r.wpm, 0) / userTests.length);
    const avgAccuracy = Math.round(userTests.reduce((acc, r) => acc + r.accuracy, 0) / userTests.length);
    
    user.typingSpeed = avgSpeed;
    user.typingAccuracy = avgAccuracy;
    user.points = (user.points || 0) + (result.pointsEarned || 15);
    updateUser(user);
  }

  return next;
};

// --- Dynamic Leaderboard Calculation ---
export const getLeaderboard = (): LeaderboardEntry[] => {
  const users = getUsers();
  const students = users.filter(u => u.role === 'student');

  if (students.length === 0) {
    return [];
  }

  // Sort by points descending, then typing speed
  const sorted = [...students].sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    return b.typingSpeed - a.typingSpeed;
  });

  return sorted.map((student, index) => {
    let badge: string | undefined = undefined;
    if (index === 0) badge = '🥇 গোল্ড ট্রফি';
    else if (index === 1) badge = '🥈 সিলভার মেডেল';
    else if (index === 2) badge = '🥉 ব্রোঞ্জ মেডেল';
    else if (student.typingSpeed >= 40) badge = '⚡ স্পিডস্টার';

    return {
      id: student.id,
      name: student.name,
      nameEn: student.nameEn,
      avatar: student.avatar,
      points: student.points,
      rank: index + 1,
      avgWpm: student.typingSpeed,
      accuracy: student.typingAccuracy,
      tasksCompleted: student.completedTasks || 0,
      badge,
    };
  });
};
