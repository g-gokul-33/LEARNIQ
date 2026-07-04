import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  BrainCircuit, 
  Code2, 
  Sparkles, 
  FileText, 
  Search, 
  Languages, 
  ShieldCheck, 
  ArrowRight, 
  Activity, 
  UserCheck, 
  HelpCircle, 
  GraduationCap 
} from 'lucide-react';
import { User } from '../types';

import logoImg from '../assets/images/learn_iq_logo_1783010580834.jpg';

interface LandingPageProps {
  onLogin: (user: User) => void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');

  const handleDemoLogin = (role: 'student' | 'teacher' | 'admin') => {
    const demoUsers: Record<string, User> = {
      student: {
        id: 'std-902',
        name: 'Alex Rivera',
        email: 'alex.rivera@learn-iq.edu',
        role: 'student',
        streak: 12,
        studyHours: 42.5,
        dailyProgress: 78,
        weakTopics: ['Calculus Derivatives', 'Organic Reaction Mechanisms'],
        strongTopics: ['React Frontend Design', 'Quantum Superpositions'],
        achievements: ['10-Day Streak', 'Code Warrior', 'Physics Ace'],
      },
      teacher: {
        id: 'tch-401',
        name: 'Dr. Evelyn Foster',
        email: 'evelyn.foster@learn-iq.edu',
        role: 'teacher',
        streak: 4,
        studyHours: 12.0,
        dailyProgress: 100,
        weakTopics: [],
        strongTopics: ['Machine Learning', 'Curriculum Design'],
        achievements: ['Expert Instructor', 'Paper Reviewer'],
      },
      admin: {
        id: 'adm-001',
        name: 'Principal Sarah Vance',
        email: 'admin.vance@learn-iq.edu',
        role: 'admin',
        streak: 1,
        studyHours: 2.0,
        dailyProgress: 100,
        weakTopics: [],
        strongTopics: ['Resource Optimization', 'Cybersecurity'],
        achievements: ['Platform Architect'],
      }
    };

    onLogin(demoUsers[role]);
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName || !authEmail) return;
    onLogin({
      id: `usr-${Math.random().toString(36).substr(2, 5)}`,
      name: authName,
      email: authEmail,
      role: selectedRole,
      streak: 1,
      studyHours: 0,
      dailyProgress: 10,
      weakTopics: [],
      strongTopics: [],
      achievements: ['New Member'],
    });
  };

  return (
    <div id="landing-page-root" className="min-h-screen bg-sleek-bg text-slate-100 overflow-x-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_0.5px,transparent_0.5px),linear-gradient(to_bottom,#0f172a_0.5px,transparent_0.5px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Header Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/5 bg-sleek-bg/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img 
              src={logoImg} 
              alt="LearnIQ Logo" 
              className="w-9 h-9 rounded-xl shadow-lg shadow-indigo-500/20 object-cover border border-white/10 shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
              LearnIQ
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-indigo-400 transition-colors">Features</a>
            <a href="#tech" className="hover:text-indigo-400 transition-colors">AI Engine</a>
            <a href="#pricing" className="hover:text-indigo-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-indigo-400 transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => handleDemoLogin('student')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-500/10 transition-all border border-indigo-500/20"
            >
              Quick Student Demo
            </button>
            <button 
              onClick={() => setShowRoleModal(true)}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-semibold mb-6 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
          The Next-Generation AI Smart Education Gateway
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight"
        >
          Learn <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Smarter.</span><br />
          Think <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">Faster.</span> Achieve More.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400 mb-10 leading-relaxed"
        >
          Master any subject using our advanced educational pipeline. Empowering students, educators, and administrators with visual CNN solvers, RAG document indexing, and cognitive chatbot companions.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <button 
            onClick={() => setShowRoleModal(true)}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold transition-all shadow-xl shadow-indigo-600/20 flex items-center gap-2 group cursor-pointer"
          >
            Launch LearnIQ Portal
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <a 
            href="#features"
            className="px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold transition-all"
          >
            Explore AI Modules
          </a>
        </motion.div>

        {/* Hero Glassmorphic Illustration Mockup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="relative max-w-5xl mx-auto rounded-2xl border border-white/5 bg-sleek-card/40 p-3 sm:p-4 backdrop-blur-sm shadow-2xl sleek-glow-indigo overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-10 bg-[#0a0c14]/60 flex items-center px-4 gap-2 border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="text-[11px] text-slate-500 font-mono ml-4">learn-iq-ai-platform.edu/dashboard</span>
          </div>
          <div className="pt-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-left p-2">
            <div className="p-5 rounded-xl border border-white/5 bg-sleek-card/30">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-mono">Cognitive RAG Tutor</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h3 className="text-sm font-semibold text-slate-200 mb-2">Analyzing: Molecular_Biology.pdf</h3>
              <p className="text-xs text-slate-400 leading-relaxed">"The ribosomes orchestrate transcription by sequencing codons with high fidelity..."</p>
              <div className="mt-4 text-[10px] text-indigo-400 font-mono">Source Match: Page 42 • Confidence 98.7%</div>
            </div>
            <div className="p-5 rounded-xl border border-white/5 bg-sleek-card/30 col-span-1 md:col-span-2">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-mono">Real-Time Study Metrics</span>
                <span className="text-xs text-indigo-400">Activity Level: Peak</span>
              </div>
              <div className="flex gap-4 items-end h-28 pt-4">
                <div className="w-full bg-indigo-500/25 h-1/4 rounded-sm" />
                <div className="w-full bg-indigo-500/40 h-2/3 rounded-sm" />
                <div className="w-full bg-indigo-500/60 h-1/2 rounded-sm" />
                <div className="w-full bg-indigo-500/80 h-4/5 rounded-sm" />
                <div className="w-full bg-gradient-to-t from-indigo-500 to-purple-500 h-full rounded-sm shadow-lg shadow-indigo-500/25" />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Statistics Section */}
      <section className="bg-sleek-card/40 border-y border-white/5 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">99.8%</div>
            <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider font-mono mt-1">Accuracy OCR & RAG</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-indigo-400">120K+</div>
            <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider font-mono mt-1">Simulations Run Daily</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">25+</div>
            <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider font-mono mt-1">Academic Subjects</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-indigo-400">10ms</div>
            <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider font-mono mt-1">Average Response Delay</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Unlocking Tomorrow's Classroom Today</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Explore state-of-the-art AI engines fully customized to supercharge your research, studies, teaching styles, and analytics.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: RAG Doc Indexer */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-5 text-indigo-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Retrieval-Augmented Generation (RAG)</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Upload books, study packets, and homework PDFs. Ask questions and get precise source-cited answers referencing page numbers and confidence indices instantly.</p>
          </div>

          {/* Card 2: CNN & OCR visualizer */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-purple-500/10 flex items-center justify-center mb-5 text-purple-400">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Visual CNN Solver & OCR</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Snap or upload drawings of circuits, biochemical models, calculus equations, or flow charts. CNN classifies the structure, extracts variables, and solves the system.</p>
          </div>

          {/* Card 3: Coding Playground */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-pink-500/10 flex items-center justify-center mb-5 text-pink-400">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Coding Playground</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Build and execute JavaScript, Python, C++, HTML, and CSS. Get real-time complexity analyses, step-by-step bug explanations, and performance suggestions powered by AI.</p>
          </div>

          {/* Card 4: Quiz Engine */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-5 text-emerald-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Adaptive Quiz & Review Engine</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Generate custom assessments containing MCQs, True/False, or Fill-in-the-Blank based on any prompt. Adaptive system tunes quiz difficulty to match progress.</p>
          </div>

          {/* Card 5: Smart Notes */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-amber-500/10 flex items-center justify-center mb-5 text-amber-400">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Intelligent Notes Hub</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Keep structured study notes. Auto-generate flashcards, trigger translations to Spanish or Japanese, and summarize lecture scripts instantly using Gemini.</p>
          </div>

          {/* Card 6: Role Management */}
          <div className="p-6 rounded-2xl border border-white/5 hover:border-white/10 bg-sleek-card/80 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/[0.02]">
            <div className="w-11 h-11 rounded-lg bg-blue-500/10 flex items-center justify-center mb-5 text-blue-400">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Multi-Role Support</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">Dedicated dashboards and customized capabilities for Students, Instructors, and Campus Administrators to manage materials, monitor metrics, and design curriculums.</p>
          </div>
        </div>
      </section>

      {/* AI Technology Showcase */}
      <section id="tech" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider font-mono">Behind the Model</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2 mb-6">AI Architecture Powered by Gemini 3.5 Flash</h2>
            <p className="text-slate-400 leading-relaxed mb-6">
              Our educational cognitive pipeline features multi-modal processing. When a student uploads handwritten notes, visual documents are dispatched through convolutional networks to detect structure categories, while our optical symbol recognition (OCR) and RAG engines extract information to craft verified answers with high alignment.
            </p>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-sm text-slate-300 font-medium">Safe Sandbox Context Filtering</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Languages className="w-4 h-4" />
                </div>
                <span className="text-sm text-slate-300 font-medium">Native Multi-Lingual Translation & Parsing</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-sm text-slate-300 font-medium">Source Document Grounding (No Hallucinations)</span>
              </div>
            </div>
          </div>
          <div className="flex-1 w-full max-w-lg">
            <div className="p-6 rounded-2xl border border-white/5 bg-sleek-card shadow-2xl sleek-glow-indigo">
              <h3 className="text-base font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-pink-400" />
                Pipeline Flow Execution Status
              </h3>
              <div className="flex flex-col gap-4 font-mono text-xs text-slate-400">
                <div className="p-3 rounded-lg bg-[#05060b]/80 border border-white/5">
                  <div className="flex justify-between mb-1">
                    <span className="text-indigo-400">CNN Model (Visual Classify)</span>
                    <span className="text-emerald-400">ACTIVE</span>
                  </div>
                  <div>Input: parallel_circuit_draw.png → Output: "Physics Circuit"</div>
                </div>
                <div className="p-3 rounded-lg bg-[#05060b]/80 border border-white/5">
                  <div className="flex justify-between mb-1">
                    <span className="text-purple-400">OCR Symbol Extract</span>
                    <span className="text-emerald-400">ACTIVE</span>
                  </div>
                  <div>Output: "R_1 = 12 Ohms, R_2 = 24 Ohms"</div>
                </div>
                <div className="p-3 rounded-lg bg-[#05060b]/80 border border-white/5">
                  <div className="flex justify-between mb-1">
                    <span className="text-pink-400">RAG Document Vector Index</span>
                    <span className="text-emerald-400">ACTIVE</span>
                  </div>
                  <div>Query: "How to solve parallel resistor equivalence" → Match index: 94.6%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Simple, transparent plans</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Access the complete educational platform. No hidden variables or complicated subscriptions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          <div className="p-8 rounded-2xl border border-white/5 bg-sleek-card/40 backdrop-blur-sm relative shadow-xl">
            <h3 className="text-xl font-bold text-white mb-2">Free Core Portal</h3>
            <p className="text-sm text-slate-400 mb-6">Master core sciences with pre-seeded RAG documentation, quiz simulator, coding modules, and smart study trackers.</p>
            <div className="text-4xl font-extrabold text-white mb-6">$0<span className="text-sm text-slate-500 font-normal">/ month</span></div>
            <button 
              onClick={() => handleDemoLogin('student')}
              className="w-full py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 font-semibold transition-all mb-4 text-slate-200 cursor-pointer"
            >
              Sign up as Student
            </button>
            <ul className="text-xs text-slate-500 flex flex-col gap-2.5">
              <li>• Simulated CNN classification & OCR solvers</li>
              <li>• Seeded RAG text indexing (Quantum_Physics_101.txt)</li>
              <li>• Multi-language coding playground and summaries</li>
            </ul>
          </div>

          <div className="p-8 rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-indigo-500/10 to-purple-500/5 backdrop-blur-sm relative overflow-hidden shadow-xl sleek-glow-indigo">
            <div className="absolute top-4 right-4 bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Most Popular</div>
            <h3 className="text-xl font-bold text-white mb-2">LearnIQ Premium Gate</h3>
            <p className="text-sm text-slate-400 mb-6">Fully connect custom school databases, stream live voice prompts, process homework images, and run multi-role channels.</p>
            <div className="text-4xl font-extrabold text-white mb-6">$12<span className="text-sm text-slate-500 font-normal">/ month</span></div>
            <button 
              onClick={() => setShowRoleModal(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-indigo-600/15 transition-all mb-4"
            >
              Unlock Campus Edition
            </button>
            <ul className="text-xs text-slate-300 flex flex-col gap-2.5">
              <li>• Real-time Gemini 3.5 Flash queries & citation lookups</li>
              <li>• Unlimited document upload with real text chunking</li>
              <li>• Fully active visual CNN-OCR problem resolution</li>
              <li>• Advanced Teacher & Admin dashboard roles</li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-2">Frequently Asked Questions</h2>
          <p className="text-slate-400 text-sm">Everything you need to know about LearnIQ's educational tool pipeline.</p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="p-5 rounded-xl border border-white/5 bg-sleek-card/80 shadow-md">
            <h3 className="text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              How does the RAG pipeline prevent AI hallucinations?
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              When you ask our Chatbot a question with documents indexed, the server scans chunks based on text matches and sends only relevant context to Gemini. We instruct the model to base its explanation strictly on that data and cite source page numbers, alerting you if info is missing.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-white/5 bg-sleek-card/80 shadow-md">
            <h3 className="text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              Can I upload handdrawn chemistry or math worksheets?
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Yes! Our Visual CNN Solver classifies drawings of molecules, circuit diagrams, flowcharts, or equations. The integrated OCR processes these and explains variables, formulas, and pathways in the sidebar.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4 sm:px-6 lg:px-8 bg-[#05060b]/90 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img 
              src={logoImg} 
              alt="LearnIQ Logo" 
              className="w-7 h-7 rounded-lg object-cover border border-white/5 shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="font-bold text-white tracking-tight">LearnIQ</span>
          </div>
          <p className="text-xs text-slate-500">© 2026 LearnIQ Platform. Built on state-of-the-art educational frameworks. All rights reserved.</p>
        </div>
      </footer>

      {/* Auth & Role Selection Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sleek-bg/85 backdrop-blur-sm">
          <div className="w-full max-w-md bg-sleek-card rounded-2xl border border-white/10 p-6 shadow-2xl relative sleek-glow-indigo">
            <button 
              onClick={() => setShowRoleModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              ✕
            </button>
            <div className="text-center mb-6">
              <GraduationCap className="w-10 h-10 text-indigo-400 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-white">Welcome to LearnIQ Portal</h3>
              <p className="text-xs text-slate-400 mt-1">Select a simulated demo role or login with your credentials</p>
            </div>

            {/* Simulated Roles Quick Selection */}
            <div className="mb-6">
              <label className="text-xs text-slate-400 font-medium block mb-2.5">Instant Role Login</label>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => handleDemoLogin('student')}
                  className="p-3 rounded-xl border border-white/5 bg-[#05060b]/40 hover:bg-[#05060b] hover:border-indigo-500/50 text-center group cursor-pointer transition-all"
                >
                  <span className="text-xs font-semibold block text-slate-200">Student</span>
                  <span className="text-[10px] text-slate-500">Alex Rivera</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin('teacher')}
                  className="p-3 rounded-xl border border-white/5 bg-[#05060b]/40 hover:bg-[#05060b] hover:border-purple-500/50 text-center group cursor-pointer transition-all"
                >
                  <span className="text-xs font-semibold block text-slate-200">Teacher</span>
                  <span className="text-[10px] text-slate-500">Dr. Foster</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin('admin')}
                  className="p-3 rounded-xl border border-white/5 bg-[#05060b]/40 hover:bg-[#05060b] hover:border-pink-500/50 text-center group cursor-pointer transition-all"
                >
                  <span className="text-xs font-semibold block text-slate-200">Admin</span>
                  <span className="text-[10px] text-slate-500">Sarah Vance</span>
                </button>
              </div>
            </div>

            <div className="relative flex py-2 items-center mb-4">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-slate-500 text-[11px] uppercase tracking-wider font-mono">Or Create Custom User</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            {/* Custom Register/Login Form */}
            <form onSubmit={handleCustomLogin} className="flex flex-col gap-3.5">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. John Doe" 
                  className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3.5 py-2 text-xs focus:border-indigo-500 outline-none text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="e.g. john@university.edu" 
                  className="w-full bg-[#05060b] border border-white/5 rounded-xl px-3.5 py-2 text-xs focus:border-indigo-500 outline-none text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1.5">Platform Role</label>
                <div className="flex bg-[#05060b] p-1 rounded-xl border border-white/5 gap-1">
                  {(['student', 'teacher', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`flex-1 py-1.5 text-center text-[11px] font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                        selectedRole === r ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all mt-2 text-xs shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                Sign Up & Launch LearnIQ
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
