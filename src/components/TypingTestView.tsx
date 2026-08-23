import React, { useState, useEffect, useRef } from 'react';
import { User, Language, TypingResult, TypingLesson } from '../types';
import { mockTypingLessons } from '../data/mockData';
import { translations } from '../utils/translations';
import confetti from 'canvas-confetti';
import { 
  Keyboard, 
  Play, 
  Square, 
  RotateCcw, 
  Trophy, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Award,
  Sparkles,
  Gauge
} from 'lucide-react';

interface TypingTestViewProps {
  currentUser: User;
  language: Language;
  onSaveTypingResult: (result: TypingResult) => void;
  typingHistory: TypingResult[];
}

export const TypingTestView: React.FC<TypingTestViewProps> = ({
  currentUser,
  language,
  onSaveTypingResult,
  typingHistory,
}) => {
  const t = translations[language];

  // Config state
  const [testLang, setTestLang] = useState<'bn' | 'en'>('en');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [timeLimit, setTimeLimit] = useState<number>(60); // 60s default
  
  // Test runtime state
  const [isTestActive, setIsTestActive] = useState<boolean>(false);
  const [isTestFinished, setIsTestFinished] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [startTime, setStartTime] = useState<number | null>(null);
  
  const [userInput, setUserInput] = useState<string>('');
  const [activeLesson, setActiveLesson] = useState<TypingLesson>(() => {
    return mockTypingLessons.find(l => l.language === 'en' && l.difficulty === 'easy') || mockTypingLessons[0];
  });

  // Final calculated result
  const [finalResult, setFinalResult] = useState<TypingResult | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync lesson when testLang or difficulty changes (only if not active)
  useEffect(() => {
    if (!isTestActive && !isTestFinished) {
      const match = mockTypingLessons.find(
        (l) => l.language === testLang && l.difficulty === selectedDifficulty
      );
      if (match) {
        setActiveLesson(match);
      }
    }
  }, [testLang, selectedDifficulty, isTestActive, isTestFinished]);

  // Timer logic
  useEffect(() => {
    if (isTestActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isTestActive && timeLeft === 0) {
      finishTest();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isTestActive, timeLeft]);

  // Real-time calculation helpers
  const targetText = activeLesson.text;
  const typedLength = userInput.length;

  let correctChars = 0;
  let errorsCount = 0;

  for (let i = 0; i < typedLength; i++) {
    if (userInput[i] === targetText[i]) {
      correctChars++;
    } else {
      errorsCount++;
    }
  }

  // Calculate live WPM and Accuracy
  const timeElapsedSec = isTestActive && startTime ? Math.max(1, Math.floor((Date.now() - startTime) / 1000)) : 1;
  const wordsTyped = correctChars / 5;
  const liveWpm = Math.max(0, Math.round((wordsTyped / (timeElapsedSec / 60))));
  const liveCpm = Math.max(0, Math.round((correctChars / (timeElapsedSec / 60))));
  const liveAccuracy = typedLength > 0 ? Math.max(0, Math.round((correctChars / typedLength) * 100)) : 100;

  const startTest = () => {
    setIsTestActive(true);
    setIsTestFinished(false);
    setUserInput('');
    setTimeLeft(timeLimit);
    setStartTime(Date.now());
    setFinalResult(null);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const finishTest = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTestActive(false);
    setIsTestFinished(true);

    const durationSec = timeLimit - timeLeft;
    const finalElapsedSec = Math.max(1, durationSec);
    const finalWords = correctChars / 5;
    const computedWpm = Math.max(0, Math.round((finalWords / (finalElapsedSec / 60))));
    const computedAccuracy = typedLength > 0 ? Math.max(0, Math.round((correctChars / typedLength) * 100)) : 100;
    const computedCpm = Math.max(0, Math.round((correctChars / (finalElapsedSec / 60))));
    const points = Math.round(computedWpm * 0.8 + (computedAccuracy >= 90 ? 15 : 5));

    const resultObj: TypingResult = {
      id: `result-${Date.now()}`,
      userId: currentUser.id,
      date: new Date().toISOString().split('T')[0],
      language: testLang,
      wpm: computedWpm,
      accuracy: computedAccuracy,
      cpm: computedCpm,
      timeSpentSec: finalElapsedSec,
      errorsCount,
      pointsEarned: points,
    };

    setFinalResult(resultObj);
    onSaveTypingResult(resultObj);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  };

  const resetTest = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTestActive(false);
    setIsTestFinished(false);
    setUserInput('');
    setTimeLeft(timeLimit);
    setStartTime(null);
    setFinalResult(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isTestActive) {
      startTest();
    }
    const val = e.target.value;
    setUserInput(val);

    // Auto-finish if all text is typed
    if (val.length >= targetText.length) {
      finishTest();
    }
  };

  return (
    <div id="typing-test-container" className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl mx-auto text-[#1E293B]">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] flex items-center gap-2">
            <Keyboard className="w-6 h-6 text-[#3B82F6]" />
            {t.typingHeader}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.typingSubheader}
          </p>
        </div>

        {/* Language and Difficulty Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Toggle */}
          <div className="flex bg-[#F8FAFC] p-1 rounded-xl border border-[#E2E8F0]">
            <button
              id="btn-typing-lang-bn"
              type="button"
              disabled={isTestActive}
              onClick={() => setTestLang('bn')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                testLang === 'bn'
                  ? 'bg-[#3B82F6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B] disabled:opacity-50'
              }`}
            >
              🇧🇩 বাংলা
            </button>
            <button
              id="btn-typing-lang-en"
              type="button"
              disabled={isTestActive}
              onClick={() => setTestLang('en')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                testLang === 'en'
                  ? 'bg-[#3B82F6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B] disabled:opacity-50'
              }`}
            >
              🇺🇸 English
            </button>
          </div>

          {/* Difficulty Dropdown */}
          <div className="flex bg-[#F8FAFC] p-1 rounded-xl border border-[#E2E8F0]">
            {(['easy', 'medium', 'hard'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                disabled={isTestActive}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                  selectedDifficulty === diff
                    ? 'bg-white text-[#1E293B] shadow-xs font-bold border border-[#E2E8F0]'
                    : 'text-[#64748B] hover:text-[#1E293B] disabled:opacity-50'
                }`}
              >
                {t[diff]}
              </button>
            ))}
          </div>

          {/* Time Limit Selector */}
          <select
            value={timeLimit}
            disabled={isTestActive}
            onChange={(e) => {
              const val = Number(e.target.value);
              setTimeLimit(val);
              setTimeLeft(val);
            }}
            className="text-xs font-bold bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2 text-[#1E293B] disabled:opacity-50 focus:outline-none cursor-pointer"
          >
            <option value={60}>⏱️ ১ মিনিট (60s)</option>
            <option value={120}>⏱️ ২ মিনিট (120s)</option>
            <option value={180}>⏱️ ৩ মিনিট (180s)</option>
          </select>
        </div>
      </div>

      {/* Live Ticker Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E2E8F0] p-4 rounded-2xl text-center shadow-xs">
          <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
            {t.liveWpm}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#3B82F6] mt-1">
            {isTestFinished && finalResult ? finalResult.wpm : liveWpm}
          </div>
          <div className="text-[10px] font-bold text-[#3B82F6] bg-[#EFF6FF] px-2 py-0.5 rounded-full inline-block mt-1">
            {t.wordsPerMin}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-4 rounded-2xl text-center shadow-xs">
          <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
            {t.liveAccuracy}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#10B981] mt-1">
            {isTestFinished && finalResult ? `${finalResult.accuracy}%` : `${liveAccuracy}%`}
          </div>
          <div className="text-[10px] font-bold text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-full inline-block mt-1">
            {language === 'bn' ? 'সঠিকতা হার' : 'Precision'}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-4 rounded-2xl text-center shadow-xs">
          <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
            {t.timeRemaining}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#F59E0B] mt-1">
            {timeLeft}s
          </div>
          <div className="text-[10px] font-bold text-[#F59E0B] bg-[#FFFBEB] px-2 py-0.5 rounded-full inline-block mt-1">
            {language === 'bn' ? 'কাউন্টডাউন' : 'Remaining'}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] p-4 rounded-2xl text-center shadow-xs">
          <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
            {t.errors}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#EF4444] mt-1">
            {errorsCount}
          </div>
          <div className="text-[10px] font-bold text-[#EF4444] bg-[#FEF2F2] px-2 py-0.5 rounded-full inline-block mt-1">
            {language === 'bn' ? 'ভুল ক্যারেক্টার' : 'Mistakes'}
          </div>
        </div>
      </div>

      {/* Target Reading Text Box with Character-by-character Highlight */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm relative">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold px-3 py-1 bg-[#EFF6FF] text-[#3B82F6] rounded-xl border border-blue-200/50">
            📖 {activeLesson.title}
          </span>
          <span className="text-xs text-[#94A3B8] font-mono">
            {typedLength} / {targetText.length} chars
          </span>
        </div>

        {/* Text Display Canvas */}
        <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-base sm:text-lg leading-relaxed select-none tracking-normal max-h-48 overflow-y-auto">
          {targetText.split('').map((char, index) => {
            let charClass = 'text-[#64748B]';
            if (index < typedLength) {
              if (userInput[index] === char) {
                charClass = 'text-[#10B981] bg-[#ECFDF5] font-semibold rounded-xs';
              } else {
                charClass = 'text-[#EF4444] bg-[#FEF2F2] font-bold rounded-xs';
              }
            } else if (index === typedLength) {
              charClass = 'text-[#1E293B] bg-blue-200 animate-pulse underline font-bold rounded-xs';
            }

            return (
              <span key={index} className={charClass}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Input Textarea Area */}
        <div className="mt-5 space-y-2">
          <label className="block text-xs font-bold text-[#1E293B]">
            ⌨️ [টাইপ করুন] Type Here:
          </label>
          <textarea
            id="input-typing-area"
            ref={inputRef}
            rows={3}
            value={userInput}
            onChange={handleInputChange}
            disabled={isTestFinished}
            placeholder={t.typingPlaceholder}
            className="w-full p-4 rounded-2xl border-2 border-[#E2E8F0] focus:border-[#3B82F6] focus:bg-white text-base sm:text-lg font-mono focus:outline-none transition-all resize-none bg-[#F8FAFC] text-[#1E293B]"
          />
        </div>

        {/* Control Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
          <div className="flex items-center gap-3">
            {!isTestActive ? (
              <button
                id="btn-typing-start"
                type="button"
                onClick={startTest}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                [স্টার্ট] {t.startTest}
              </button>
            ) : (
              <button
                id="btn-typing-finish"
                type="button"
                onClick={finishTest}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#EF4444] hover:bg-red-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-500/20 transition-all cursor-pointer animate-pulse"
              >
                <Square className="w-4 h-4 fill-white" />
                [ফিনিশ] {t.finishTest}
              </button>
            )}

            <button
              id="btn-typing-reset"
              type="button"
              onClick={resetTest}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#1E293B] font-semibold text-xs sm:text-sm border border-[#E2E8F0] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              [রিসেট] {t.restartTest}
            </button>
          </div>

          <div className="text-xs text-[#64748B] flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
            {language === 'bn' ? 'স্বয়ংক্রিয় স্পিড ও একুরেসি ট্র্যাকার' : 'Live Speed & Accuracy Tracking'}
          </div>
        </div>
      </div>

      {/* Result Card Modal / Notification */}
      {isTestFinished && finalResult && (
        <div id="typing-result-banner" className="bg-[#1E293B] text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-4 animate-scaleUp">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-[#3B82F6] text-xs font-bold mb-2 border border-blue-500/30">
                <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                {t.typingResultTitle}
              </div>
              <h3 className="text-2xl font-bold">
                {language === 'bn' 
                  ? `দারুণ! আপনি ${finalResult.wpm} WPM স্পিড অর্জন করেছেন` 
                  : `Great Job! You scored ${finalResult.wpm} WPM`}
              </h3>
              <p className="text-[#94A3B8] text-xs sm:text-sm mt-1">
                {language === 'bn' 
                  ? `আপনার একুরেসি ${finalResult.accuracy}% এবং আপনি +${finalResult.pointsEarned} পয়েন্ট অর্জন করেছেন!` 
                  : `Your accuracy is ${finalResult.accuracy}% and you earned +${finalResult.pointsEarned} points!`}
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <div className="text-center">
                <div className="text-xs text-[#94A3B8] font-semibold">স্পীড (Speed)</div>
                <div className="text-3xl font-black text-[#3B82F6]">{finalResult.wpm} <span className="text-xs font-normal text-slate-400">WPM</span></div>
              </div>
              <div className="h-10 w-px bg-slate-700" />
              <div className="text-center">
                <div className="text-xs text-[#94A3B8] font-semibold">একুরেসি (Accuracy)</div>
                <div className="text-3xl font-black text-[#10B981]">{finalResult.accuracy}%</div>
              </div>
              <div className="h-10 w-px bg-slate-700" />
              <div className="text-center">
                <div className="text-xs text-[#94A3B8] font-semibold">পয়েন্ট (Points)</div>
                <div className="text-3xl font-black text-[#F59E0B]">+{finalResult.pointsEarned}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={startTest}
              className="px-5 py-2 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-sm transition-all shadow-md cursor-pointer"
            >
              🔄 {t.tryAgain}
            </button>
          </div>
        </div>
      )}

      {/* Virtual Keyboard Finger Placement Guide */}
      <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-[#1E293B] flex items-center gap-2">
          <Gauge className="w-4 h-4 text-[#3B82F6]" />
          {t.virtualKeyboardGuide}
        </h3>
        
        <div className="p-4 rounded-2xl bg-[#1E293B] text-white font-mono text-xs overflow-x-auto">
          <div className="space-y-1.5 min-w-[500px]">
            {/* Number row */}
            <div className="flex gap-1.5 justify-center">
              {['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'].map((k) => (
                <div key={k} className="px-2.5 py-1.5 rounded-md bg-slate-800 border border-slate-700 text-center font-bold text-[11px]">
                  {k}
                </div>
              ))}
            </div>
            {/* Tab row */}
            <div className="flex gap-1.5 justify-center">
              {['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'].map((k) => (
                <div key={k} className="px-2.5 py-1.5 rounded-md bg-slate-800 border border-slate-700 text-center font-bold text-[11px]">
                  {k}
                </div>
              ))}
            </div>
            {/* Home row */}
            <div className="flex gap-1.5 justify-center">
              {['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter'].map((k) => {
                const isHome = ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'].includes(k);
                return (
                  <div 
                    key={k} 
                    className={`px-3 py-1.5 rounded-md border text-center font-bold text-[11px] ${
                      isHome 
                        ? 'bg-blue-600/30 border-blue-400 text-blue-300 ring-1 ring-blue-400/50' 
                        : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    {k}
                  </div>
                );
              })}
            </div>
            {/* Bottom row */}
            <div className="flex gap-1.5 justify-center">
              {['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'].map((k, i) => (
                <div key={i} className="px-2.5 py-1.5 rounded-md bg-slate-800 border border-slate-700 text-center font-bold text-[11px]">
                  {k}
                </div>
              ))}
            </div>
            {/* Spacebar */}
            <div className="flex justify-center pt-1">
              <div className="w-64 py-1.5 rounded-md bg-blue-900/60 border border-blue-500/50 text-center font-bold text-[11px] text-blue-300">
                Space Bar
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-[#64748B] pt-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-blue-500/30 border border-blue-400 inline-block" />
            <span>{language === 'bn' ? 'হোম রো কিজ (A S D F - J K L ;)' : 'Home Row Keys (A S D F - J K L ;)'}</span>
          </div>
          <div>
            💡 {language === 'bn' ? 'টিপ: মনিটরের দিকে তাকিয়ে দুই হাতের ৮টি আঙুল ব্যবহার করুন।' : 'Tip: Keep eyes on the screen and use all 10 fingers.'}
          </div>
        </div>
      </div>

      {/* Past Typing History Table */}
      {typingHistory.length > 0 && (
        <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#1E293B] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F59E0B]" />
            {language === 'bn' ? 'টাইপিং টেস্টের সাম্প্রতিক ইতিহাস' : 'Recent Typing Tests Log'}
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-[#F8FAFC] text-[#64748B] font-semibold border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-3">তারিখ (Date)</th>
                  <th className="p-3">ভাষা (Language)</th>
                  <th className="p-3">স্পীড (WPM)</th>
                  <th className="p-3">একুরেসি (Accuracy)</th>
                  <th className="p-3">পয়েন্ট (Points)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {typingHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="p-3 font-medium text-[#1E293B]">{item.date}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#3B82F6] font-bold uppercase text-[10px]">
                        {item.language}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[#3B82F6]">{item.wpm} WPM</td>
                    <td className="p-3 font-semibold text-[#10B981]">{item.accuracy}%</td>
                    <td className="p-3 font-bold text-[#F59E0B]">+{item.pointsEarned} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
