import React, { useState } from 'react';
import { User, LeaderboardEntry, Language } from '../types';
import { translations } from '../utils/translations';
import { 
  Trophy, 
  Medal, 
  Crown, 
  Sparkles, 
  Flame, 
  Award, 
  TrendingUp, 
  Zap,
  CheckCircle2,
  Users
} from 'lucide-react';

interface LeaderboardViewProps {
  currentUser: User;
  language: Language;
  leaderboard: LeaderboardEntry[];
  students?: User[];
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  currentUser,
  language,
  leaderboard,
  students = [],
}) => {
  const t = translations[language];
  const [sortBy, setSortBy] = useState<'points' | 'wpm' | 'tasks'>('points');

  // Build ranking items either from students list or leaderboard entries
  const rankingList: LeaderboardEntry[] = students.length > 0
    ? students.map((s, idx) => ({
        id: s.id,
        rank: idx + 1,
        name: s.name,
        nameEn: s.nameEn || s.name,
        avatar: s.avatar,
        points: s.points || 0,
        avgWpm: s.typingSpeed || 0,
        accuracy: s.typingAccuracy || 100,
        tasksCompleted: s.completedTasks || s.totalSubmissions || 0,
        badge: s.typingSpeed >= 40 ? '⚡ টাইপিং প্রো' : s.points >= 200 ? '⭐ স্টার লার্নার' : '🌱 ট্রেইনি',
      }))
    : leaderboard;

  const sortedLeaderboard = [...rankingList].sort((a, b) => {
    if (sortBy === 'points') return b.points - a.points;
    if (sortBy === 'wpm') return b.avgWpm - a.avgWpm;
    return b.tasksCompleted - a.tasksCompleted;
  });

  const top1 = sortedLeaderboard[0];
  const top2 = sortedLeaderboard[1];
  const top3 = sortedLeaderboard[2];

  return (
    <div id="leaderboard-view-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl mx-auto text-[#1E293B]">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#3B82F6]" />
            {t.leaderboardHeader}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {language === 'bn' 
              ? 'টাইপিং টেস্ট স্পিড, একুরেসি এবং অ্যাসাইনমেন্ট মূল্যায়নের ভিত্তিতে প্রশিক্ষণার্থীদের সরাসরি র্যাঙ্কিং'
              : 'Live trainees ranking based on typing speed, accuracy, and evaluated assignments'}
          </p>
        </div>

        {/* Sort Filter Tabs */}
        <div className="flex bg-[#F8FAFC] p-1 rounded-2xl border border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setSortBy('points')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              sortBy === 'points'
                ? 'bg-[#3B82F6] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            🏆 {t.points}
          </button>
          <button
            type="button"
            onClick={() => setSortBy('wpm')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              sortBy === 'wpm'
                ? 'bg-[#3B82F6] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            ⌨️ {t.speed}
          </button>
          <button
            type="button"
            onClick={() => setSortBy('tasks')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              sortBy === 'tasks'
                ? 'bg-[#3B82F6] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            📝 {t.tasksDone}
          </button>
        </div>
      </div>

      {sortedLeaderboard.length > 0 ? (
        <>
          {/* Top 3 Podium Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {/* Rank 2 (Silver) */}
            {top2 && (
              <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] text-center flex flex-col justify-between items-center shadow-xs order-2 sm:order-1 sm:mt-6">
                <div className="w-10 h-10 rounded-full bg-[#F1F5F9] text-[#475569] font-black flex items-center justify-center text-base mb-2 border border-[#E2E8F0]">
                  🥈 2
                </div>
                <img
                  src={top2.avatar}
                  alt={top2.name}
                  className="w-16 h-16 rounded-full object-cover border-4 border-[#F1F5F9] shadow-xs"
                />
                <div className="mt-3">
                  <h3 className="font-bold text-[#1E293B] text-base">
                    {language === 'en' ? top2.nameEn : top2.name}
                  </h3>
                  <div className="text-xl font-black text-[#1E293B] mt-1">
                    {top2.points} <span className="text-xs font-semibold text-[#64748B]">pts</span>
                  </div>
                  <div className="text-xs text-[#64748B] mt-1">
                    ⚡ {top2.avgWpm} WPM • {top2.tasksCompleted} কাজ
                  </div>
                </div>
                <span className="mt-3 text-[11px] font-bold text-[#475569] px-3 py-1 bg-[#F8FAFC] rounded-full border border-[#E2E8F0]">
                  🥈 সিলভার মেডেল
                </span>
              </div>
            )}

            {/* Rank 1 (Gold - Champion) */}
            {top1 && (
              <div className="bg-white p-6 rounded-3xl border-2 border-blue-200 text-center flex flex-col justify-between items-center shadow-md order-1 sm:order-2 relative -translate-y-2">
                <div className="absolute -top-3.5 px-3.5 py-1 bg-[#3B82F6] text-white rounded-full text-xs font-bold flex items-center gap-1 shadow-md shadow-blue-500/20">
                  <Crown className="w-3.5 h-3.5 fill-white" /> শীর্ষস্থান (No. 1)
                </div>
                <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#3B82F6] font-black flex items-center justify-center text-lg mb-2 border border-blue-200">
                  🥇 1
                </div>
                <img
                  src={top1.avatar}
                  alt={top1.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-blue-100 shadow-md"
                />
                <div className="mt-3">
                  <h3 className="font-bold text-[#1E293B] text-lg">
                    {language === 'en' ? top1.nameEn : top1.name}
                  </h3>
                  <div className="text-2xl font-black text-[#3B82F6] mt-1">
                    {top1.points} <span className="text-xs font-semibold text-[#64748B]">pts</span>
                  </div>
                  <div className="text-xs text-[#64748B] font-medium mt-1">
                    ⚡ {top1.avgWpm} WPM • {top1.tasksCompleted} কাজ সম্পন্ন
                  </div>
                </div>
                <span className="mt-3 text-xs font-bold text-[#3B82F6] px-3.5 py-1 bg-[#EFF6FF] rounded-full border border-blue-200">
                  🥇 গোল্ড চ্যাম্পিয়ন
                </span>
              </div>
            )}

            {/* Rank 3 (Bronze) */}
            {top3 && (
              <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] text-center flex flex-col justify-between items-center shadow-xs order-3 sm:mt-8">
                <div className="w-10 h-10 rounded-full bg-[#FFFBEB] text-[#D97706] font-black flex items-center justify-center text-base mb-2 border border-amber-100">
                  🥉 3
                </div>
                <img
                  src={top3.avatar}
                  alt={top3.name}
                  className="w-16 h-16 rounded-full object-cover border-4 border-amber-50 shadow-xs"
                />
                <div className="mt-3">
                  <h3 className="font-bold text-[#1E293B] text-base">
                    {language === 'en' ? top3.nameEn : top3.name}
                  </h3>
                  <div className="text-xl font-black text-[#1E293B] mt-1">
                    {top3.points} <span className="text-xs font-semibold text-[#64748B]">pts</span>
                  </div>
                  <div className="text-xs text-[#64748B] mt-1">
                    ⚡ {top3.avgWpm} WPM • {top3.tasksCompleted} কাজ
                  </div>
                </div>
                <span className="mt-3 text-[11px] font-bold text-[#D97706] px-3 py-1 bg-[#FFFBEB] rounded-full border border-amber-100">
                  🥉 ব্রোঞ্জ মেডেল
                </span>
              </div>
            )}
          </div>

          {/* Full Leaderboard Table */}
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#1E293B] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#3B82F6]" />
              {language === 'bn' ? 'সম্পূর্ণ প্রশিক্ষণার্থী র‍্যাঙ্কিং তালিকা' : 'Complete Ranking Board'}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-[#F8FAFC] text-[#64748B] font-semibold border-b border-[#E2E8F0]">
                  <tr>
                    <th className="p-3 w-16 text-center">{t.rank}</th>
                    <th className="p-3">{t.studentName}</th>
                    <th className="p-3">{t.speed}</th>
                    <th className="p-3">{t.accuracy}</th>
                    <th className="p-3">{t.tasksDone}</th>
                    <th className="p-3 text-right">{t.points}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {sortedLeaderboard.map((item, index) => {
                    const isUser = item.id === currentUser.id;
                    return (
                      <tr
                        key={item.id}
                        className={`transition-all ${
                          isUser
                            ? 'bg-[#EFF6FF] font-bold text-[#1E293B]'
                            : 'hover:bg-[#F8FAFC] text-[#475569]'
                        }`}
                      >
                        <td className="p-3 text-center font-bold">
                          {index === 0 && '🥇 1'}
                          {index === 1 && '🥈 2'}
                          {index === 2 && '🥉 3'}
                          {index > 2 && `#${index + 1}`}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.avatar}
                              alt={item.name}
                              className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0]"
                            />
                            <div>
                              <div className="font-bold flex items-center gap-1.5 text-[#1E293B]">
                                {language === 'en' ? item.nameEn : item.name}
                                {isUser && (
                                  <span className="text-[10px] bg-[#3B82F6] text-white px-1.5 py-0.5 rounded font-semibold">
                                    আপনি
                                  </span>
                                )}
                              </div>
                              {item.badge && (
                                <div className="text-[10px] text-[#3B82F6] font-medium">
                                  {item.badge}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-3 font-semibold text-[#1E293B]">{item.avgWpm} WPM</td>
                        <td className="p-3 font-medium text-[#64748B]">{item.accuracy}%</td>
                        <td className="p-3 font-medium text-[#64748B]">{item.tasksCompleted} টি</td>
                        <td className="p-3 text-right font-bold text-[#3B82F6] text-sm">
                          {item.points} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-[#E2E8F0] text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#1E293B]">লিডারবোর্ডে এখনও কোনো শিক্ষার্থী নেই</h3>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto mt-1">
            শিক্ষার্থী ব্যবস্থাপনা প্যানেল থেকে শিক্ষার্থীদের ভর্তি করুন এবং টাইপিং টেস্ট দিলে তাদের পয়েন্ট ও র্যাঙ্ক স্বয়ংক্রিয়ভাবে এখানে প্রদর্শিত হবে।
          </p>
        </div>
      )}
    </div>
  );
};
