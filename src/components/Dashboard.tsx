import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  AreaChart,
  Area
} from 'recharts';
import { 
  Sparkles, 
  Flame, 
  Clock, 
  Award, 
  CheckCircle2, 
  GraduationCap, 
  AlertTriangle, 
  BookOpen, 
  Calendar, 
  ArrowUpRight,
  Trash2
} from 'lucide-react';
import { User, Course } from '../types';

interface DashboardProps {
  user: User;
  courses: Course[];
  onNavigate: (module: string) => void;
}

export default function Dashboard({ user, courses, onNavigate }: DashboardProps) {
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem("learniq_calendar_events");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse calendar events", e);
      }
    }
    return [
      { id: 1, date: "02", month: "Jul", colorClass: "text-indigo-400", title: "Submit Organic Chemistry Assignment", desc: "Deadline: 23:59 • RAG study aid active" },
      { id: 2, date: "05", month: "Jul", colorClass: "text-purple-400", title: "Quantum Superpositions Midterm Exam", desc: "Weight: 20% • Recommended quiz level: Hard" },
      { id: 3, date: "09", month: "Jul", colorClass: "text-pink-400", title: "Advanced React Hooks Interactive Lab", desc: "Coding Playground • Auto-debug active" }
    ];
  });

  useEffect(() => {
    localStorage.setItem("learniq_calendar_events", JSON.stringify(events));
  }, [events]);

  const [deleteConfirmEventId, setDeleteConfirmEventId] = useState<number | null>(null);

  // Mock study hours over the week
  const studyHoursData = [
    { name: 'Mon', hours: 3.2 },
    { name: 'Tue', hours: 4.5 },
    { name: 'Wed', hours: 2.1 },
    { name: 'Thu', hours: 5.8 },
    { name: 'Fri', hours: 6.2 },
    { name: 'Sat', hours: 1.5 },
    { name: 'Sun', hours: 4.0 },
  ];

  // Subject strength radar chart data
  const skillStrengthData = [
    { subject: 'Math', A: 85, fullMark: 100 },
    { subject: 'Physics', A: 90, fullMark: 100 },
    { subject: 'Chemistry', A: 65, fullMark: 100 },
    { subject: 'Biology', A: 70, fullMark: 100 },
    { subject: 'Coding', A: 95, fullMark: 100 },
    { subject: 'Grammar', A: 80, fullMark: 100 },
  ];

  // Simulated learning history
  const historyData = [
    { month: 'Jan', index: 60 },
    { month: 'Feb', index: 68 },
    { month: 'Mar', index: 72 },
    { month: 'Apr', index: 79 },
    { month: 'May', index: 82 },
    { month: 'Jun', index: 91 },
  ];

  return (
    <div id="dashboard-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Col 1 & 2: Analytics & Courses */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Welcome Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/30 via-sleek-card to-sleek-card border border-indigo-500/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sleek-glow-indigo shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span className="text-xs text-indigo-300 font-mono tracking-wider uppercase">Personalized Learning path</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user.name}!</h1>
            <p className="text-xs text-slate-400 mt-1">Your LearnIQ system indicates peak cognitive performance today. Review your weak topics to strengthen your retention rate.</p>
          </div>
          <div className="flex items-center gap-3 bg-sleek-card px-4 py-2.5 rounded-xl border border-white/10">
            <Flame className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-sm font-bold text-slate-200">{user.streak} Day Streak</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Streak Master</div>
            </div>
          </div>
        </div>

        {/* Overview Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-slate-400">Study Hours</span>
            </div>
            <div className="text-xl font-bold text-slate-100">{user.studyHours}h</div>
            <span className="text-[10px] text-emerald-400 font-medium">+4.2h vs last week</span>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-semibold text-slate-400">Daily Goal</span>
            </div>
            <div className="text-xl font-bold text-slate-100">{user.dailyProgress}%</div>
            <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full" style={{ width: `${user.dailyProgress}%` }} />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <Award className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-semibold text-slate-400">Achievements</span>
            </div>
            <div className="text-xl font-bold text-slate-100">{user.achievements.length}</div>
            <span className="text-[10px] text-slate-500">Unlocks standard metrics</span>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-slate-400">Certificates</span>
            </div>
            <div className="text-xl font-bold text-slate-100">3 Earned</div>
            <span className="text-[10px] text-indigo-400 font-medium font-mono">View Portals</span>
          </div>
        </div>

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Weekly Study Hours */}
          <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-slate-200">Study Session Hours</h3>
              <span className="text-[11px] text-slate-500 font-mono">Weekly Logs</span>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studyHoursData}>
                  <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a0c14', borderColor: '#ffffff10', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subject Strengths */}
          <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-slate-200">Topic Strength Index</h3>
              <span className="text-[11px] text-indigo-400 font-mono">Skill Matrix</span>
            </div>
            <div className="h-48 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" radius="75%" data={skillStrengthData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={8} />
                  <Radar name="Alex" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Active Enrolled Courses */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Your Enrolled Pathways
            </h3>
            <button 
              onClick={() => onNavigate('courses')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 hover:underline cursor-pointer"
            >
              Browse Catalog
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.slice(0, 2).map((course) => (
              <div key={course.id} className="p-4 rounded-xl border border-white/5 bg-sleek-card/80 hover:border-white/10 hover:shadow-lg hover:shadow-indigo-500/[0.02] transition-all duration-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono uppercase">{course.category}</span>
                  <span className="text-xs text-slate-500">{course.lessons.length} lessons</span>
                </div>
                <h4 className="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-1">{course.title}</h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{course.description}</p>
                <div className="flex justify-between items-center mt-4">
                  <div className="flex-1 mr-4">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Progress</span>
                      <span>{course.progress}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full" style={{ width: `${course.progress}%` }} />
                    </div>
                  </div>
                  <button 
                    onClick={() => onNavigate('courses')}
                    className="text-[11px] bg-white/5 hover:bg-white/10 text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg border border-white/10 cursor-pointer transition-colors"
                  >
                    Resume
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Col 3: Side Panel (Strengths, weaknesses, recent announcements, study schedule) */}
      <div className="space-y-6">
        
        {/* Topic Analysis Center */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5">
            <GraduationCap className="w-4.5 h-4.5 text-indigo-400" />
            AI Cognitive Breakdown
          </h3>

          <div className="space-y-4">
            {/* Strong Topics */}
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-medium block mb-2">Verified Masteries (90%+ Retention)</span>
              <div className="flex flex-wrap gap-2">
                {user.strongTopics.length > 0 ? user.strongTopics.map((topic, i) => (
                  <span key={i} className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    {topic}
                  </span>
                )) : <span className="text-xs text-slate-600">No masteries logged yet.</span>}
              </div>
            </div>

            {/* Weak Topics */}
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-medium block mb-2">Reinforcement Areas (Critical Focus)</span>
              <div className="flex flex-wrap gap-2">
                {user.weakTopics.length > 0 ? user.weakTopics.map((topic, i) => (
                  <span key={i} className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
                    {topic}
                  </span>
                )) : <span className="text-xs text-slate-600">Perfect alignment detected.</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Mini Calendar / Schedule */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-purple-400" />
              Lecture & Assignment Calendar
            </h3>
            <span className="text-[10px] text-slate-500">July 2026</span>
          </div>
          <div className="space-y-3 font-sans text-xs">
            {events.map(event => (
              <div key={event.id} className="flex gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all items-center group">
                <div className="w-10 text-center shrink-0 border-r border-white/5 pr-2">
                  <div className={`font-mono ${event.colorClass} font-bold`}>{event.date}</div>
                  <span className="text-[9px] text-slate-500">{event.month}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-200 line-clamp-1">{event.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{event.desc}</p>
                </div>
                <button
                  onClick={() => {
                    if (deleteConfirmEventId !== event.id) {
                      setDeleteConfirmEventId(event.id);
                      setTimeout(() => {
                        setDeleteConfirmEventId(prev => prev === event.id ? null : prev);
                      }, 3000);
                    } else {
                      setDeleteConfirmEventId(null);
                      setEvents(events.filter(e => e.id !== event.id));
                    }
                  }}
                  className={`p-1.5 rounded transition-all cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100 shrink-0 border ${
                    deleteConfirmEventId === event.id
                      ? "bg-rose-500/10 border-rose-500/40 text-rose-400 px-2.5 text-[10px]"
                      : "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"
                  }`}
                  title={deleteConfirmEventId === event.id ? "Click again to confirm delete" : "Delete Event"}
                >
                  {deleteConfirmEventId === event.id ? (
                    <span className="flex items-center gap-1">
                      <Trash2 className="w-3 h-3 animate-pulse" />
                      <span>Confirm?</span>
                    </span>
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
            {events.length === 0 && (
              <div className="text-center py-4 text-slate-600 font-mono text-[10px]">No upcoming calendar events.</div>
            )}
          </div>
        </div>

        {/* Global Progress Area Chart */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/60">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono mb-3">Overall Learning Velocity</h3>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData}>
                <defs>
                  <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#475569" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0c14', borderColor: '#ffffff10', borderRadius: '6px', fontSize: '10px' }} />
                <Area type="monotone" dataKey="index" stroke="#6366f1" fillOpacity={1} fill="url(#colorIndex)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
