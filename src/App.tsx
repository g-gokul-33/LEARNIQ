import React, { useState } from "react";
import { 
  BookOpen, 
  Bot, 
  Layers, 
  Compass, 
  HelpCircle, 
  Code2, 
  FileText, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard, 
  BrainCircuit, 
  UserCircle 
} from "lucide-react";

// Logo import
import logoImg from "./assets/images/learn_iq_logo_1783010580834.jpg";

// Component imports
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import Chatbot from "./components/Chatbot";
import CnnOcrModule from "./components/CnnOcrModule";
import RagPipeline from "./components/RagPipeline";
import QuizEngine from "./components/QuizEngine";
import CodingPlayground from "./components/CodingPlayground";
import CoursesModule from "./components/CoursesModule";
import NotesModule from "./components/NotesModule";
import AdminDashboard from "./components/AdminDashboard";

import { Course, RagDocument, User, UserRole } from "./types";

export default function App() {
  // Session authentication states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>({
    id: "std-902",
    name: "Alex Rivera",
    email: "alex.rivera@learn-iq.edu",
    role: UserRole.Student,
    streak: 8,
    studyHours: 42.5,
    achievements: ["Quantum Pioneer", "Asymptotic Solver", "Syllabus Explorer"],
    weakTopics: ["Organic Nomenclature", "Tree Balancing Algorithms"],
    strongTopics: ["Quantum Superpositions", "CSS Grid & Flexbox", "Double-Slit Light Interference"],
    dailyProgress: 75,
  });

  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Global course checklists and status metrics
  const [courses, setCourses] = useState<Course[]>([
    {
      id: "crs-101",
      title: "Introduction to Quantum Superpositions",
      category: "Physics",
      description: "Understand the fundamentals of qubits, wavevectors, and state collapse in physical mechanics systems.",
      duration: "4 hours",
      rating: 4.9,
      enrolled: true,
      progress: 33,
      lessons: [
        { id: "lsn-1", title: "Double-Slit Light Interferences", duration: "12 mins", completed: true },
        { id: "lsn-2", title: "Ket Notation Coordinates", duration: "18 mins", completed: false },
        { id: "lsn-3", title: "Quantum Decoherence Principles", duration: "25 mins", completed: false },
      ]
    },
    {
      id: "crs-102",
      title: "Data Structures & Big-O Notation",
      category: "Computer Science",
      description: "Master algorithm constraints, sorting benchmarks, and tree balancing math formulas.",
      duration: "6 hours",
      rating: 4.8,
      enrolled: true,
      progress: 0,
      lessons: [
        { id: "lsn-4", title: "Asymptotic Upper Bounds", duration: "15 mins", completed: false },
        { id: "lsn-5", title: "Binary Space Partitioning", duration: "30 mins", completed: false },
      ]
    },
    {
      id: "crs-103",
      title: "Advanced Organic Nomenclature",
      category: "Chemistry",
      description: "Decipher multi-ring carbon bonds, stereocenters, and IUPAC structural conventions.",
      duration: "5 hours",
      rating: 4.7,
      enrolled: false,
      progress: 0,
      lessons: [
        { id: "lsn-6", title: "Aromatic Benzene Rings", duration: "20 mins", completed: false },
        { id: "lsn-7", title: "Chirality & Stereocenters", duration: "25 mins", completed: false },
      ]
    }
  ]);

  // Global loaded vector RAG textbook documents
  const [documents, setDocuments] = useState<RagDocument[]>([
    {
      id: "doc-1",
      name: "Quantum_Computing_Syllabus.txt",
      content: "This textbook covers Hilbert spaces, Bloch spheres, Schrödinger equations, and quantum teleports.",
      chunkCount: 8,
      uploadedAt: new Date().toLocaleDateString(),
    }
  ]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    // If Admin, switch immediately to admin view, else dashboard
    setActiveTab(user.role === UserRole.Admin ? "admin" : "dashboard");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab("dashboard");
  };

  const handleToggleEnroll = (id: string) => {
    setCourses(courses.map(c => 
      c.id === id ? { ...c, enrolled: !c.enrolled, progress: !c.enrolled ? 0 : c.progress } : c
    ));
  };

  const handleCompleteLesson = (courseId: string, lessonId: string) => {
    setCourses(courses.map(c => {
      if (c.id === courseId) {
        const updatedLessons = c.lessons.map(l => l.id === lessonId ? { ...l, completed: true } : l);
        const completedCount = updatedLessons.filter(l => l.completed).length;
        const nextProgress = Math.round((completedCount / updatedLessons.length) * 100);
        return { ...c, lessons: updatedLessons, progress: nextProgress };
      }
      return c;
    }));
  };

  const handleUploadDocument = (name: string, content: string) => {
    const newDoc: RagDocument = {
      id: `doc-${Date.now()}`,
      name,
      content,
      chunkCount: Math.ceil(content.length / 150),
      uploadedAt: new Date().toLocaleDateString(),
    };
    setDocuments((prev) => [newDoc, ...prev]);
  };

  // Sidebar navigation menu
  const sidebarItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard, roles: [UserRole.Student, UserRole.Teacher] },
    { id: "chatbot", label: "AI Chatbot", icon: Bot, roles: [UserRole.Student, UserRole.Teacher] },
    { id: "cnn", label: "CNN Diagram Solver", icon: Layers, roles: [UserRole.Student] },
    { id: "rag", label: "Vector DB RAG", icon: Compass, roles: [UserRole.Student, UserRole.Teacher] },
    { id: "quizzes", label: "Quiz Engine", icon: HelpCircle, roles: [UserRole.Student, UserRole.Teacher] },
    { id: "coding", label: "Coding Sandbox", icon: Code2, roles: [UserRole.Student] },
    { id: "courses", label: "My Curriculum", icon: BookOpen, roles: [UserRole.Student, UserRole.Teacher] },
    { id: "notes", label: "Study Notebook", icon: FileText, roles: [UserRole.Student] },
    { id: "admin", label: "Admin Portal", icon: ShieldAlert, roles: [UserRole.Admin] },
  ];

  if (!isLoggedIn) {
    return <LandingPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-sleek-bg text-slate-100 flex overflow-hidden relative">
      
      {/* Sidebar Backdrop for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* 1. Sleek Glassmorphism Left Sidebar */}
      <aside 
        className={`bg-sleek-card border-r border-white/5 transition-all duration-300 flex flex-col justify-between shrink-0 z-40 md:z-30 
          fixed md:relative top-0 bottom-0 left-0 h-full
          ${sidebarOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full md:translate-x-0 md:w-20"}
          overflow-hidden
        `}
      >
        <div className="flex-1 flex flex-col">
          {/* Logo Brand Header */}
          <div className="h-16 flex items-center px-6 border-b border-white/5 gap-2.5 justify-between">
            <div className="flex items-center gap-2.5">
              <img 
                src={logoImg} 
                alt="LearnIQ" 
                className="w-6 h-6 rounded-lg object-cover border border-white/10 shrink-0"
                referrerPolicy="no-referrer"
              />
              <span className={`text-base font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent transition-opacity duration-200 ${!sidebarOpen && "md:opacity-0"}`}>
                LearnIQ
              </span>
            </div>
            {/* Close button for mobile inside the sidebar */}
            <button 
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-lg hover:bg-white/5 border border-white/5 text-slate-400 hover:text-slate-200 md:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {sidebarItems
              .filter(item => item.roles.includes(currentUser.role))
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      // Auto-collapse sidebar on mobile after selecting an item
                      if (window.innerWidth < 768) {
                        setSidebarOpen(false);
                      }
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                      isActive 
                        ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/15 sleek-glow-indigo" 
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] border border-transparent"
                    }`}
                  >
                    <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                    <span className={`transition-opacity duration-200 ${!sidebarOpen && "md:opacity-0"}`}>{item.label}</span>
                  </button>
                );
              })}
          </nav>
        </div>

        {/* User Info footer and Logout block */}
        <div className="p-4 border-t border-white/5 bg-sleek-card/40 space-y-3">
          <div className={`flex items-center gap-3 ${!sidebarOpen && "md:justify-center"}`}>
            <UserCircle className="w-9 h-9 text-indigo-400 shrink-0" />
            <div className={`min-w-0 ${!sidebarOpen && "md:hidden"}`}>
              <div className="text-xs font-bold text-slate-200 truncate">{currentUser.name}</div>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">{currentUser.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-white/5 hover:border-red-500/20 hover:bg-red-500/5 text-xs text-slate-400 hover:text-red-400 font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={`${!sidebarOpen && "md:hidden"}`}>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0d1020] via-[#05060b] to-[#05060b]">
        
        {/* Top Control Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-6 shrink-0 bg-[#05060b]/40 backdrop-blur-md z-20">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-white/5 border border-white/5 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-[10px] sm:text-xs text-slate-400 font-mono hidden xs:inline">Platform Gateway: <span className="text-emerald-400 font-bold">Online</span></span>
            <div className="h-5 w-px bg-white/10 hidden xs:block" />
            <span className="text-[10px] sm:text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 sm:px-2.5 py-1 rounded-lg font-mono font-bold">UTC: 2026-07-01</span>
          </div>
        </header>

        {/* Dynamic Workspace Switcher */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {activeTab === "dashboard" && (
            <Dashboard 
              user={currentUser} 
              courses={courses} 
              onNavigate={setActiveTab} 
            />
          )}

          {activeTab === "chatbot" && (
            <Chatbot 
              documents={documents} 
              onUploadDocument={handleUploadDocument}
              user={currentUser}
            />
          )}

          {activeTab === "cnn" && (
            <CnnOcrModule />
          )}

          {activeTab === "rag" && (
            <RagPipeline 
              documents={documents} 
              onUploadDocument={handleUploadDocument} 
            />
          )}

          {activeTab === "quizzes" && (
            <QuizEngine />
          )}

          {activeTab === "coding" && (
            <CodingPlayground />
          )}

          {activeTab === "courses" && (
            <CoursesModule 
              courses={courses} 
              onToggleEnroll={handleToggleEnroll}
              onCompleteLesson={handleCompleteLesson}
            />
          )}

          {activeTab === "notes" && (
            <NotesModule />
          )}

          {activeTab === "admin" && (
            <AdminDashboard />
          )}
        </main>

      </div>

    </div>
  );
}
