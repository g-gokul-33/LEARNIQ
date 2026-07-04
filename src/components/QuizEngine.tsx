import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Clock, 
  HelpCircle, 
  Sparkles, 
  Compass, 
  Award, 
  RotateCcw, 
  ChevronRight, 
  AlertCircle, 
  Bookmark, 
  CheckCircle2,
  List,
  Check,
  XCircle,
  FileText,
  BookOpen,
  Sliders,
  Timer,
  LayoutGrid,
  TrendingUp,
  Download,
  Flame,
  ArrowRight,
  RefreshCw,
  HelpCircle as HelpIcon,
  Activity,
  History,
  Trash2
} from "lucide-react";
import { Question, Quiz, RagDocument } from "../types";

interface ExtendedQuestion extends Question {
  hint?: string;
  topic?: string;
  sourceRef?: string;
}

interface QuizAttempt {
  id: string;
  topic: string;
  difficulty: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedQuestions: number;
  score: number;
  percentage: number;
  timeTaken: string;
  timestamp: string;
  improvementSuggestions: string[];
  strongTopics: string[];
  weakTopics: string[];
}

export default function QuizEngine() {
  // Tabs: "generator" | "history"
  const [activeTab, setActiveTab] = useState<"generator" | "history">("generator");

  // Quiz Builder Params
  const [topic, setTopic] = useState("Quantum Superpositions");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "mixed">("medium");
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [customNumQuestions, setCustomNumQuestions] = useState<string>("5");
  const [questionTypes, setQuestionTypes] = useState<string[]>(["mcq"]);
  const [durationOption, setDurationOption] = useState<string>("15");
  const [customDuration, setCustomDuration] = useState<string>("15");
  const [subjectSelection, setSubjectSelection] = useState<string>("subject");
  const [sourceId, setSourceId] = useState<string>("");

  // Additional Toggles
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleAnswers, setShuffleAnswers] = useState(true);
  const [showHints, setShowHints] = useState(true);
  const [showExplanations, setShowExplanations] = useState(true);
  const [negativeMarking, setNegativeMarking] = useState(true);
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState(true);
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [retryIncorrect, setRetryIncorrect] = useState(false);

  // Available Documents List
  const [documents, setDocuments] = useState<RagDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Generation Stages
  const [loading, setLoading] = useState(false);
  const [generationStage, setGenerationStage] = useState<string>("");
  const [quiz, setQuiz] = useState<any | null>(null);

  // Active Quiz States
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [userTextAnswer, setUserTextAnswer] = useState<string>("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [userAnswersHistory, setUserAnswersHistory] = useState<Record<string, string>>({});
  const [timer, setTimer] = useState(300); // in seconds
  const [initialTimerVal, setInitialTimerVal] = useState(300);
  const [isFinished, setIsFinished] = useState(false);
  const [skippedCount, setSkippedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [showActiveHint, setShowActiveHint] = useState(false);

  // History & Analytics states
  const [historyList, setHistoryList] = useState<QuizAttempt[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalAttempts: 0,
    bestScore: 0,
    averageScore: 0,
    completionTime: "0:00",
    accuracy: 0,
    weakTopics: [],
    strongTopics: []
  });
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [deleteConfirmAttemptId, setDeleteConfirmAttemptId] = useState<string | null>(null);

  // Fetch Documents & History on Mount
  useEffect(() => {
    fetchDocuments();
    fetchHistoryAndAnalytics();
  }, []);

  // Sync Timer Countdown
  useEffect(() => {
    let interval: any;
    if (quiz && !isFinished && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quiz, isFinished, timer]);

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const response = await fetch("/api/rag/documents");
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
      }
    } catch (e) {
      console.error("Failed to load RAG documents:", e);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchHistoryAndAnalytics = async () => {
    setLoadingHistory(true);
    try {
      const histRes = await fetch("/api/quiz/history");
      const polyRes = await fetch("/api/quiz/analytics");
      
      if (histRes.ok) {
        const data = await histRes.json();
        setHistoryList(data.attempts || []);
      }
      if (polyRes.ok) {
        const data = await polyRes.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error("Failed to load history or analytics:", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleDeleteAttempt = async (attemptId: string) => {
    if (deleteConfirmAttemptId !== attemptId) {
      setDeleteConfirmAttemptId(attemptId);
      setTimeout(() => {
        setDeleteConfirmAttemptId(prev => prev === attemptId ? null : prev);
      }, 3000);
      return;
    }
    
    setDeleteConfirmAttemptId(null);
    try {
      const res = await fetch(`/api/quiz/attempts/${attemptId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setHistoryList(prev => prev.filter(a => a.id !== attemptId));
        // Refresh analytics as deleting history affects total metrics
        const polyRes = await fetch("/api/quiz/analytics");
        if (polyRes.ok) {
          const data = await polyRes.json();
          setAnalytics(data);
        }
      }
    } catch (err) {
      console.error("Failed to delete quiz attempt:", err);
    }
  };

  const handleToggleQuestionType = (type: string) => {
    setQuestionTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  const handleGenerateQuiz = async () => {
    setLoading(true);
    setQuiz(null);
    setCurrentIdx(0);
    setSelectedAns(null);
    setUserTextAnswer("");
    setHasSubmitted(false);
    setUserAnswersHistory({});
    setIsFinished(false);
    setSkippedCount(0);
    setCorrectCount(0);
    setWrongCount(0);
    setShowActiveHint(false);

    // Dynamic Sizing calculation
    const finalNumQuestions = numQuestions === -1 ? Math.min(100, Math.max(1, parseInt(customNumQuestions, 10) || 5)) : numQuestions;
    const minutes = durationOption === "custom" ? Math.max(1, parseInt(customDuration, 10) || 15) : parseInt(durationOption, 10);
    setTimer(minutes * 60);
    setInitialTimerVal(minutes * 60);

    // UX Stages Progression Simulation
    const stages = [
      "Reading reference documents...",
      "Analyzing semantic knowledge graphs...",
      "Generating high-fidelity questions...",
      "Validating academic structures...",
      "Preparing active assessment sandbox..."
    ];

    let stageIdx = 0;
    setGenerationStage(stages[0]);
    const stageInterval = setInterval(() => {
      stageIdx++;
      if (stageIdx < stages.length) {
        setGenerationStage(stages[stageIdx]);
      }
    }, 450);

    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          difficulty,
          questionTypes,
          numQuestions: finalNumQuestions,
          durationMinutes: minutes,
          subjectSelection,
          sourceId,
          options: {
            shuffleQuestions,
            shuffleAnswers,
            showHints,
            showExplanations,
            negativeMarking,
            adaptiveDifficulty,
            instantFeedback,
            retryIncorrect
          }
        }),
      });

      clearInterval(stageInterval);

      if (!response.ok) throw new Error("Trigger failed");

      const data = await response.json();
      
      let fetchedQuestions = data.questions || [];
      if (shuffleQuestions) {
        fetchedQuestions = [...fetchedQuestions].sort(() => Math.random() - 0.5);
      }

      setQuiz({
        title: data.title || `${topic} Assessment`,
        questions: fetchedQuestions,
        difficulty: data.difficulty || difficulty,
        durationMinutes: minutes
      });

    } catch (err) {
      console.error(err);
      clearInterval(stageInterval);
      // Clean safe fallback
      setQuiz({
        title: `${topic} Slate Assessment`,
        difficulty,
        durationMinutes: minutes,
        questions: [
          {
            id: `fallback-q1-${Date.now()}`,
            text: `Which core architectural property is critical to ensuring modular scale in "${topic}"?`,
            type: "mcq",
            options: ["Decoupled interfaces", "Direct monolithic state binding", "Global namespaces", "None of the above"],
            correctAnswer: "Decoupled interfaces",
            explanation: "Decoupling components or service limits downstream side effects and allows modular updates without regression cascades.",
            difficulty: "medium",
            hint: "Decoupling is generally a software best-practice.",
            topic
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (ans: string) => {
    if (hasSubmitted && !retryIncorrect) return;
    setSelectedAns(ans);
  };

  const handleSubmitAnswer = () => {
    if (!quiz) return;
    const currentQuestion = quiz.questions[currentIdx] as ExtendedQuestion;
    const correctVal = currentQuestion.correctAnswer;
    const chosen = currentQuestion.type === "mcq" || currentQuestion.type === "tf" ? selectedAns : userTextAnswer;

    if (!chosen && currentQuestion.type !== "descriptive") return;

    setUserAnswersHistory((prev) => ({
      ...prev,
      [currentQuestion.id]: chosen || ""
    }));

    setHasSubmitted(true);

    let isCorrect = false;
    if (currentQuestion.type === "coding") {
      // For coding questions, strip comments, all whitespace, and unify quotes for basic functional check
      const cleanChosen = chosen?.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "").replace(/['"`]/g, '"') || "";
      const cleanCorrect = correctVal?.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "").replace(/['"`]/g, '"') || "";
      isCorrect = cleanChosen === cleanCorrect || cleanChosen.includes(cleanCorrect) || cleanCorrect.includes(cleanChosen);
    } else {
      // General question: trim, lowercase, strip trailing punctuation/periods for fill/short answer
      const cleanChosen = chosen?.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") || "";
      const cleanCorrect = correctVal?.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") || "";
      isCorrect = cleanChosen === cleanCorrect;
    }

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setWrongCount((prev) => prev + 1);
    }
  };

  const handleSkipQuestion = () => {
    if (!quiz) return;
    const currentQuestion = quiz.questions[currentIdx];
    
    setUserAnswersHistory((prev) => ({
      ...prev,
      [currentQuestion.id]: "[SKIPPED]"
    }));
    setSkippedCount((prev) => prev + 1);

    handleNextQuestion();
  };

  const handleNextQuestion = () => {
    if (!quiz) return;
    
    setSelectedAns(null);
    setUserTextAnswer("");
    setHasSubmitted(false);
    setShowActiveHint(false);

    if (currentIdx + 1 < quiz.questions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      handleCompleteQuiz();
    }
  };

  const handleAutoSubmit = () => {
    setIsFinished(true);
    handleCompleteQuiz(true);
  };

  const handleCompleteQuiz = async (timedOut: boolean = false) => {
    setIsFinished(true);
    if (!quiz) return;

    // Calculate final metrics
    const totalQ = quiz.questions.length;
    const finalCorrect = correctCount;
    const finalSkipped = skippedCount + (totalQ - Object.keys(userAnswersHistory).length);
    const finalWrong = totalQ - finalCorrect - finalSkipped;

    const finalPercent = Math.round((finalCorrect / totalQ) * 100) || 0;
    const elapsedSeconds = initialTimerVal - timer;
    const elapsedMins = Math.floor(elapsedSeconds / 60);
    const elapsedSecs = elapsedSeconds % 60;
    const timeTakenStr = `${elapsedMins}:${elapsedSecs < 10 ? "0" : ""}${elapsedSecs}`;

    // Personalized academic recommendations
    const improvementSuggestions = [];
    if (finalPercent < 60) {
      improvementSuggestions.push("Review fundamental core terms before attempting higher difficulty bounds.");
      improvementSuggestions.push("Utilize AI study companion text summarization features on uploaded notes.");
    } else if (finalPercent < 85) {
      improvementSuggestions.push("Focus on edge cases and complex code snippets inside the Playground.");
      improvementSuggestions.push("Run customized quizzes centered on weak topics to fill conceptual gaps.");
    } else {
      improvementSuggestions.push("Outstanding mastery! Consider building custom full-stack solutions to apply these topics.");
    }

    const attemptPayload = {
      topic: quiz.title,
      difficulty: quiz.difficulty,
      totalQuestions: totalQ,
      correctAnswers: finalCorrect,
      incorrectAnswers: finalWrong,
      skippedQuestions: finalSkipped,
      score: finalCorrect,
      percentage: finalPercent,
      timeTaken: timeTakenStr,
      improvementSuggestions,
      strongTopics: finalPercent >= 70 ? [topic] : [],
      weakTopics: finalPercent < 70 ? [topic] : [],
      questions: quiz.questions
    };

    try {
      // Save attempt back into history list
      await fetch("/api/quiz/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attempt: attemptPayload })
      });

      // Refresh aggregate dashboards
      fetchHistoryAndAnalytics();
    } catch (e) {
      console.error("Failed to record quiz metrics:", e);
    }
  };

  const handleDownloadTranscript = () => {
    if (!quiz) return;
    const totalQ = quiz.questions.length;
    const accuracy = Math.round((correctCount / totalQ) * 100);
    
    let content = `=========================================\n`;
    content += `        LEARNIQ ACADEMIC REPORT\n`;
    content += `=========================================\n\n`;
    content += `Assessment: ${quiz.title}\n`;
    content += `Difficulty: ${quiz.difficulty.toUpperCase()}\n`;
    content += `Accuracy: ${accuracy}%\n`;
    content += `Correct Answers: ${correctCount} / ${totalQ}\n`;
    content += `Skipped: ${skippedCount}\n`;
    content += `Time Taken: ${formatTime(initialTimerVal - timer)}\n`;
    content += `Timestamp: ${new Date().toLocaleString()}\n\n`;
    content += `-----------------------------------------\n`;
    content += `Detailed Review:\n`;
    content += `-----------------------------------------\n\n`;

    quiz.questions.forEach((q: any, i: number) => {
      content += `Question ${i + 1}: ${q.text}\n`;
      content += `Correct Answer: ${q.correctAnswer}\n`;
      content += `Explanation: ${q.explanation}\n\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `learniq_quiz_transcript_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  return (
    <div id="quiz-engine-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Col 1: Config sidebar panel */}
      <div className="space-y-6">
        
        {/* Navigation Tab Toggles inside card */}
        <div className="bg-[#05060b]/40 border border-white/5 p-1 rounded-2xl flex font-sans font-semibold text-xs gap-1">
          <button 
            onClick={() => setActiveTab("generator")}
            className={`flex-1 py-2 rounded-xl text-center flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "generator" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sliders className="w-4 h-4" />
            AI Quiz Builder
          </button>
          <button 
            onClick={() => {
              setActiveTab("history");
              fetchHistoryAndAnalytics();
            }}
            className={`flex-1 py-2 rounded-xl text-center flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "history" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <History className="w-4 h-4" />
            Analytics History
          </button>
        </div>

        {activeTab === "generator" ? (
          <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md space-y-5">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
              Dynamic Parameters
            </h3>

            <div className="space-y-4 font-sans text-xs">
              
              {/* Subject Selection */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Source Context Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSubjectSelection("subject")}
                    className={`py-2 rounded-xl border text-[10px] text-center font-bold capitalize cursor-pointer transition-all ${
                      subjectSelection === "subject" ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Subject Category
                  </button>
                  <button
                    onClick={() => {
                      setSubjectSelection("pdf");
                      fetchDocuments();
                    }}
                    className={`py-2 rounded-xl border text-[10px] text-center font-bold capitalize cursor-pointer transition-all ${
                      subjectSelection === "pdf" ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Uploaded Document
                  </button>
                </div>
              </div>

              {/* Dynamic source document list */}
              {subjectSelection === "pdf" && (
                <div className="animate-fadeIn">
                  <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Select Active Source Doc</label>
                  {loadingDocs ? (
                    <div className="text-slate-500 font-mono text-[10px] py-1.5">Synchronizing assets...</div>
                  ) : documents.length > 0 ? (
                    <select
                      value={sourceId}
                      onChange={(e) => setSourceId(e.target.value)}
                      className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="">-- Choose uploaded document --</option>
                      {documents.map(doc => (
                        <option key={doc.id} value={doc.name}>{doc.name} ({doc.size || "Unknown Size"})</option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[10px] text-slate-500 italic bg-[#05060b]/40 p-2 border border-white/5 rounded-xl">No uploaded RAG documents detected. Upload notes inside the 'AI Documents' board first.</p>
                  )}
                </div>
              )}

              {/* Study Topic */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Study Topic / Quiz Theme</label>
                <input 
                  type="text" 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Advanced Quantum Mechanics, C Loops"
                  className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Questions count choice */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Number of Questions</label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {[5, 10, 15, -1].map((val) => (
                    <button
                      key={val}
                      onClick={() => setNumQuestions(val)}
                      className={`py-1.5 rounded-lg border text-center font-bold cursor-pointer transition-all ${
                        numQuestions === val ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {val === -1 ? "Cust" : val}
                    </button>
                  ))}
                </div>
                {numQuestions === -1 && (
                  <input 
                    type="number" 
                    min={1} 
                    max={100} 
                    value={customNumQuestions}
                    onChange={(e) => setCustomNumQuestions(e.target.value)}
                    placeholder="Enter custom count (1-100)"
                    className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none animate-fadeIn"
                  />
                )}
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Difficulty Level</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["easy", "medium", "hard", "mixed"] as const).map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`py-1.5 rounded-lg border text-[10px] text-center font-bold capitalize cursor-pointer transition-all ${
                        difficulty === diff ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timer Duration selection */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Assessment Duration</label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {["5", "15", "30", "custom"].map((val) => (
                    <button
                      key={val}
                      onClick={() => setDurationOption(val)}
                      className={`py-1.5 rounded-lg border text-[10px] text-center font-bold cursor-pointer transition-all ${
                        durationOption === val ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {val === "custom" ? "Cust" : `${val}m`}
                    </button>
                  ))}
                </div>
                {durationOption === "custom" && (
                  <input 
                    type="number" 
                    min={1} 
                    max={180} 
                    value={customDuration}
                    onChange={(e) => setCustomDuration(e.target.value)}
                    placeholder="Enter custom duration in minutes"
                    className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none animate-fadeIn"
                  />
                )}
              </div>

              {/* Question Formats Checkbox selectors */}
              <div>
                <label className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1.5 font-bold">Question Formats (Select Multiple)</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "mcq", label: "MCQ / Multi Choice" },
                    { id: "tf", label: "True / False" },
                    { id: "fill", label: "Fill-in Blanks" },
                    { id: "short_answer", label: "Short Answer" },
                    { id: "coding", label: "Coding Challenge" }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleToggleQuestionType(item.id)}
                      className={`p-2 rounded-xl border text-[10px] text-left font-semibold cursor-pointer transition-all flex items-center justify-between ${
                        questionTypes.includes(item.id) ? "border-indigo-500 bg-indigo-500/5 text-indigo-300" : "border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span>{item.label}</span>
                      {questionTypes.includes(item.id) && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <button 
                  onClick={handleGenerateQuiz}
                  disabled={loading || !topic}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/15 transition-all disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  {loading ? "Initializing Sandbox..." : "Compile Customized Quiz"}
                </button>
              </div>

            </div>
          </div>
        ) : (
          /* Tab 2: Dashboard Aggregated Analytics */
          <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              Dynamic Statistics
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl border border-white/5 bg-[#05060b]/40">
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1 font-bold">Accuracy</span>
                <span className="text-xl font-bold text-emerald-400 font-mono">{analytics.accuracy}%</span>
              </div>
              <div className="p-3.5 rounded-xl border border-white/5 bg-[#05060b]/40">
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1 font-bold">Total Quizzes</span>
                <span className="text-xl font-bold text-slate-200 font-mono">{analytics.totalAttempts}</span>
              </div>
              <div className="p-3.5 rounded-xl border border-white/5 bg-[#05060b]/40">
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1 font-bold">Avg Score</span>
                <span className="text-xl font-bold text-indigo-400 font-mono">{analytics.averageScore}</span>
              </div>
              <div className="p-3.5 rounded-xl border border-white/5 bg-[#05060b]/40">
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1 font-bold">Best Ratio</span>
                <span className="text-xl font-bold text-amber-500 font-mono">{analytics.bestScore}%</span>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 space-y-3 font-sans text-xs">
              <div>
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1.5 font-bold">Strong Masteries</span>
                {analytics.strongTopics && analytics.strongTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {analytics.strongTopics.map((topicStr: string, idx: number) => (
                      <span key={idx} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-2 py-0.5 rounded-full text-[10px] font-semibold">{topicStr}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-500 italic block text-[10px]">No high accuracy subjects logged yet.</span>
                )}
              </div>

              <div>
                <span className="text-[9px] text-slate-500 block uppercase font-mono mb-1.5 font-bold">Target Review Subjects</span>
                {analytics.weakTopics && analytics.weakTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {analytics.weakTopics.map((topicStr: string, idx: number) => (
                      <span key={idx} className="bg-rose-500/10 text-rose-400 border border-rose-500/15 px-2 py-0.5 rounded-full text-[10px] font-semibold">{topicStr}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-500 italic block text-[10px]">Awesome! No weak subjects logged.</span>
                )}
              </div>
            </div>

          </div>
        )}



      </div>

      {/* Col 2 & 3: Main Active Assessment canvas board */}
      <div className="lg:col-span-2">
        <div className="p-6 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md min-h-[500px] flex flex-col justify-between">
          
          {loading ? (
            /* Custom highly responsive loading board */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6">
              <div className="relative">
                <Compass className="w-16 h-16 text-indigo-500 animate-spin" style={{ animationDuration: "8s" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-indigo-300 animate-pulse" />
                </div>
              </div>
              
              <div className="space-y-1.5 font-mono">
                <h3 className="text-sm font-bold text-slate-200">Compiling Custom Sandbox Quiz...</h3>
                <p className="text-[10px] text-slate-500 animate-pulse">{generationStage}</p>
              </div>

              <div className="w-56 bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
                <div className="bg-indigo-500 h-full animate-[loading-bar_1.5s_infinite]" style={{ width: "35%" }} />
              </div>
            </div>
          ) : quiz ? (
            !isFinished ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                
                {/* Active Assessment Header */}
                <div className="flex justify-between items-center pb-4 border-b border-white/5 gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 truncate max-w-sm">{quiz.title}</h3>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Difficulty: <span className="text-indigo-400 font-bold">{quiz.difficulty}</span></span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {/* Live countdown timer */}
                    <div className="flex items-center gap-2 bg-[#05060b]/60 px-3.5 py-1.5 rounded-lg border border-white/5 font-mono text-xs text-amber-500 font-bold">
                      <Clock className="w-4 h-4 animate-pulse" />
                      {formatTime(timer)}
                    </div>
                  </div>
                </div>

                {/* Question progress line */}
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-2 font-mono uppercase tracking-wider">
                    <span>Question {currentIdx + 1} of {quiz.questions.length}</span>
                    <span>{Math.round((currentIdx / quiz.questions.length) * 100)}% Answered</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${((currentIdx + 1) / quiz.questions.length) * 100}%` }} />
                  </div>
                </div>

                {/* Primary Question box */}
                <div className="space-y-5 flex-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-slate-200 select-text leading-relaxed">
                    {quiz.questions[currentIdx].text}
                  </h4>

                  {/* Rendering options based on question type */}
                  {quiz.questions[currentIdx].type === "mcq" || quiz.questions[currentIdx].type === "tf" ? (
                    <div className="grid grid-cols-1 gap-2.5">
                      {quiz.questions[currentIdx].options?.map((opt: string, i: number) => (
                        <button
                          key={i}
                          onClick={() => handleAnswerSelect(opt)}
                          disabled={hasSubmitted && !retryIncorrect}
                          className={`w-full p-3 rounded-xl border text-left text-xs transition-all flex justify-between items-center cursor-pointer ${
                            selectedAns === opt 
                              ? "border-indigo-500 bg-indigo-500/10 text-indigo-300 font-semibold" 
                              : "border-white/5 bg-[#05060b]/40 text-slate-300 hover:border-white/10"
                          }`}
                        >
                          <span>{opt}</span>
                          {hasSubmitted && opt === quiz.questions[currentIdx].correctAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  ) : quiz.questions[currentIdx].type === "coding" ? (
                    /* Beautiful inline code text area */
                    <div className="space-y-2">
                      <textarea
                        value={userTextAnswer}
                        onChange={(e) => setUserTextAnswer(e.target.value)}
                        disabled={hasSubmitted}
                        placeholder="Write your solution code here..."
                        className="w-full h-40 bg-[#05060b] border border-white/5 rounded-xl p-4 text-xs font-mono outline-none focus:border-indigo-500 text-slate-200"
                        spellCheck={false}
                      />
                    </div>
                  ) : (
                    /* General Fill/Short Answer input box */
                    <div className="space-y-2">
                      <input 
                        type="text" 
                        placeholder="Type your answer here..."
                        value={userTextAnswer}
                        onChange={(e) => setUserTextAnswer(e.target.value)}
                        disabled={hasSubmitted}
                        className="w-full bg-[#05060b] border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:border-indigo-500 text-slate-100 font-mono"
                      />
                    </div>
                  )}

                  {/* Display hint logic */}
                  {showHints && quiz.questions[currentIdx].hint && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowActiveHint(!showActiveHint)}
                        className="text-[10px] text-slate-500 hover:text-indigo-400 font-mono flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <HelpIcon className="w-3.5 h-3.5" />
                        {showActiveHint ? "Hide Hint" : "Reveal Hint"}
                      </button>
                      {showActiveHint && (
                        <p className="text-[10px] text-indigo-400 font-sans italic ml-2">{quiz.questions[currentIdx].hint}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Instant Feedback Explanation Block */}
                {hasSubmitted && showExplanations && (
                  <div className="p-4 rounded-xl border border-indigo-500/15 bg-indigo-500/5 space-y-2 select-text shadow-sm animate-fadeIn">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-200">
                        {(() => {
                          const correctVal = quiz.questions[currentIdx].correctAnswer;
                          const chosen = quiz.questions[currentIdx].type === "mcq" || quiz.questions[currentIdx].type === "tf" ? selectedAns : userTextAnswer;
                          return chosen?.trim().toLowerCase() === correctVal?.trim().toLowerCase()
                            ? "🎉 Excellent! Correct Answer." 
                            : `⚠️ Incorrect. The correct answer is: "${correctVal}"`;
                        })()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{quiz.questions[currentIdx].explanation}</p>
                  </div>
                )}

                {/* Actions Footer row */}
                <div className="flex justify-between items-center pt-4 border-t border-white/5 gap-4">
                  <button
                    onClick={handleSkipQuestion}
                    className="px-4 py-2 border border-white/5 bg-[#05060b] text-slate-400 hover:text-slate-200 text-xs font-mono font-bold rounded-xl cursor-pointer"
                  >
                    Skip Question
                  </button>

                  <div className="flex items-center gap-2">
                    {!hasSubmitted ? (
                      <button 
                        onClick={handleSubmitAnswer}
                        disabled={quiz.questions[currentIdx].type === "mcq" || quiz.questions[currentIdx].type === "tf" ? !selectedAns : !userTextAnswer}
                        className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer"
                      >
                        Verify Answer
                      </button>
                    ) : (
                      <button 
                        onClick={handleNextQuestion}
                        className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {currentIdx + 1 === quiz.questions.length ? "Finish Quiz" : "Next Question"}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              /* Review completed score analytics transcript */
              <div className="text-center py-6 space-y-6">
                <div className="w-16 h-16 rounded-full bg-indigo-500/15 flex items-center justify-center text-indigo-400 mx-auto border border-indigo-500/10 shadow-sm animate-bounce">
                  <Award className="w-8 h-8" />
                </div>
                <div className="space-y-1 font-sans">
                  <h3 className="text-lg font-bold text-white">Challenge Complete!</h3>
                  <p className="text-xs text-slate-400">Review your final assessment analytics transcript</p>
                </div>

                <div className="max-w-md mx-auto grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-white/5 bg-[#05060b]/40 shadow-sm">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Final Score</span>
                    <div className="text-xl font-bold text-slate-100 mt-1 font-mono">{correctCount} / {quiz.questions.length}</div>
                    <span className="text-[10px] text-indigo-400 font-mono font-bold">{Math.round((correctCount / quiz.questions.length) * 100)}% accuracy</span>
                  </div>
                  <div className="p-4 rounded-xl border border-white/5 bg-[#05060b]/40 shadow-sm">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Time Elapsed</span>
                    <div className="text-xl font-bold text-slate-100 mt-1 font-mono">{formatTime(initialTimerVal - timer)}</div>
                    <span className="text-[10px] text-slate-500 font-sans">Elapsed</span>
                  </div>
                  <div className="p-4 rounded-xl border border-white/5 bg-[#05060b]/40 shadow-sm">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Skipped Ratio</span>
                    <div className="text-xl font-bold text-slate-100 mt-1 font-mono">{skippedCount}</div>
                    <span className="text-[10px] text-slate-500 font-sans">Questions</span>
                  </div>
                </div>

                {/* Topic Wise Performance & Suggestions */}
                <div className="max-w-md mx-auto p-4 rounded-xl border border-white/5 bg-[#05060b]/20 text-left font-sans text-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">Academic Improvement Insights</h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-400">
                    {Math.round((correctCount / quiz.questions.length) * 100) < 70 ? (
                      <>
                        <li className="flex items-start gap-1.5"><ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" /> Consider studying topic-specific definitions in the RAG documents tab.</li>
                        <li className="flex items-start gap-1.5"><ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" /> Re-execute relevant coding structures in the Playground to reinforce syntax structures.</li>
                      </>
                    ) : (
                      <>
                        <li className="flex items-start gap-1.5"><ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" /> Excellent comprehension level! Try compiling quizzes at hard difficulties to extend bounds.</li>
                        <li className="flex items-start gap-1.5"><ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" /> Continue active study streak progression daily to cement retention limits.</li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="flex gap-3 justify-center pt-2">
                  <button 
                    onClick={handleDownloadTranscript}
                    className="px-5 py-2 bg-[#05060b] hover:bg-white/5 border border-white/5 text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF Report
                  </button>
                  <button 
                    onClick={() => setQuiz(null)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Rebuild Quiz parameters
                  </button>
                </div>
              </div>
            )
          ) : activeTab === "generator" ? (
            /* Idle Generator board state */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-600">
              <Compass className="w-12 h-12 text-slate-800 mb-3 animate-spin" style={{ animationDuration: "12s" }} />
              <p className="text-xs font-medium text-slate-500 font-mono">Awaiting Assessment Parameters</p>
              <p className="text-[10px] text-slate-600 mt-1 max-w-xs font-sans">Tune the subject theme, questions count, difficulty, and duration on the left, then click 'Compile' to generate highly customized quiz elements.</p>
            </div>
          ) : (
            /* Dashboard Tab: Show attempt list histories */
            <div className="flex-1 space-y-5 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Completed Quiz Attempts
                </h3>
                <button 
                  onClick={fetchHistoryAndAnalytics}
                  className="p-1.5 rounded-lg border border-white/5 bg-[#05060b] text-slate-400 hover:text-slate-200 cursor-pointer"
                  title="Refresh Logs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {loadingHistory ? (
                <div className="text-slate-500 font-mono text-[10px] py-10 text-center animate-pulse">Retrieving analytics database streams...</div>
              ) : historyList.length > 0 ? (
                <div className="space-y-3 overflow-y-auto max-h-[420px] pr-1">
                  {historyList.map((attempt) => (
                    <div key={attempt.id} className="p-4 rounded-xl border border-white/5 bg-[#05060b]/30 flex justify-between items-center flex-wrap gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200 truncate max-w-xs">{attempt.topic}</h4>
                        <div className="flex gap-2.5 font-mono text-[10px] text-slate-500 mt-1 uppercase">
                          <span>Diff: <strong className="text-slate-400">{attempt.difficulty}</strong></span>
                          <span>•</span>
                          <span>Time: <strong className="text-slate-400">{attempt.timeTaken}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-100 font-mono">{attempt.correctAnswers} / {attempt.totalQuestions}</span>
                          <span className="block text-[9px] text-emerald-400 font-mono font-bold mt-0.5">{attempt.percentage}% accuracy</span>
                        </div>
                        <span className="text-[10px] text-slate-600 font-sans shrink-0">{new Date(attempt.timestamp).toLocaleDateString()}</span>
                        <button
                          onClick={() => handleDeleteAttempt(attempt.id)}
                          className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                            deleteConfirmAttemptId === attempt.id
                              ? "bg-rose-500/10 border-rose-500/40 text-rose-400 font-bold px-2.5 text-[10px]"
                              : "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
                          }`}
                          title={deleteConfirmAttemptId === attempt.id ? "Click again to confirm delete" : "Delete History Entry"}
                        >
                          {deleteConfirmAttemptId === attempt.id ? (
                            <span className="flex items-center gap-1">
                              <Trash2 className="w-3 h-3 animate-pulse" />
                              <span>Confirm?</span>
                            </span>
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-600">
                  <HelpCircle className="w-10 h-10 text-slate-800 mx-auto mb-2" />
                  <p className="text-xs font-semibold font-mono">No Attempts Logged</p>
                  <p className="text-[10px] text-slate-700 mt-1">Quizzes completed in the Generator will log results metrics here.</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
