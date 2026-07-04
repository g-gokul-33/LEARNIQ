import React, { useState, useEffect } from "react";
import { 
  Users, 
  Settings, 
  ShieldAlert, 
  Activity, 
  Sparkles, 
  Trash2, 
  BookOpen, 
  CheckCircle2, 
  Network 
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

export default function AdminDashboard() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem("learniq_admin_students");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse students", e);
      }
    }
    return [
      { id: "std-902", name: "Alex Rivera", email: "alex.rivera@learn-iq.edu", active: true, usageCount: 42 },
      { id: "std-903", name: "Liam Thompson", email: "liam.t@learn-iq.edu", active: true, usageCount: 19 },
      { id: "std-904", name: "Sophia Martinez", email: "sophia.m@learn-iq.edu", active: false, usageCount: 2 }
    ];
  });

  const [aiEnabled, setAiEnabled] = useState(() => {
    const saved = localStorage.getItem("learniq_admin_aiEnabled");
    return saved !== null ? saved === "true" : true;
  });

  const [cnnEnabled, setCnnEnabled] = useState(() => {
    const saved = localStorage.getItem("learniq_admin_cnnEnabled");
    return saved !== null ? saved === "true" : true;
  });

  const [ragTemperature, setRagTemperature] = useState(() => {
    const saved = localStorage.getItem("learniq_admin_ragTemp");
    return saved !== null ? parseFloat(saved) : 0.7;
  });

  useEffect(() => {
    localStorage.setItem("learniq_admin_students", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem("learniq_admin_aiEnabled", String(aiEnabled));
  }, [aiEnabled]);

  useEffect(() => {
    localStorage.setItem("learniq_admin_cnnEnabled", String(cnnEnabled));
  }, [cnnEnabled]);

  useEffect(() => {
    localStorage.setItem("learniq_admin_ragTemp", String(ragTemperature));
  }, [ragTemperature]);

  const [deleteConfirmStudentId, setDeleteConfirmStudentId] = useState<string | null>(null);

  const aiQueriesData = [
    { hour: "08:00", queries: 120 },
    { hour: "10:00", queries: 340 },
    { hour: "12:00", queries: 290 },
    { hour: "14:00", queries: 580 },
    { hour: "16:00", queries: 620 },
    { hour: "18:00", queries: 400 },
    { hour: "20:00", queries: 480 }
  ];

  const handleToggleActive = (id: string) => {
    setStudents(students.map(s => s.id === id ? { ...s, active: !s.active } : s));
  };

  const handleDeleteStudent = (id: string) => {
    if (deleteConfirmStudentId !== id) {
      setDeleteConfirmStudentId(id);
      setTimeout(() => {
        setDeleteConfirmStudentId(prev => prev === id ? null : prev);
      }, 3000);
      return;
    }
    setDeleteConfirmStudentId(null);
    setStudents(students.filter(s => s.id !== id));
  };

  return (
    <div id="admin-workspace" className="grid grid-cols-1 lg:grid-cols-3 gap-8 font-sans">
      
      {/* Left Column: Admin control toggles */}
      <div className="space-y-6">
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 font-sans">
            <Settings className="w-4.5 h-4.5 text-indigo-400" />
            Core Model Configuration
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center p-3 rounded-lg bg-[#05060b]/40 border border-white/5 shadow-sm">
              <div>
                <span className="font-bold text-slate-200 block">AI Tutoring Gate</span>
                <span className="text-[10px] text-slate-500">Gemini 3.5 Flash server proxy</span>
              </div>
              <button 
                onClick={() => setAiEnabled(!aiEnabled)}
                className={`w-10 h-6 rounded-full p-1 transition-all cursor-pointer ${
                  aiEnabled ? "bg-indigo-600 flex justify-end" : "bg-slate-800 flex justify-start"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full block" />
              </button>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg bg-[#05060b]/40 border border-white/5 shadow-sm">
              <div>
                <span className="font-bold text-slate-200 block">CNN Visual Classify</span>
                <span className="text-[10px] text-slate-500">Enable optical solvers</span>
              </div>
              <button 
                onClick={() => setCnnEnabled(!cnnEnabled)}
                className={`w-10 h-6 rounded-full p-1 transition-all cursor-pointer ${
                  cnnEnabled ? "bg-indigo-600 flex justify-end" : "bg-slate-800 flex justify-start"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full block" />
              </button>
            </div>

            <div className="p-3 rounded-lg bg-[#05060b]/40 border border-white/5 space-y-2 shadow-sm">
              <div className="flex justify-between text-[11px]">
                <span className="font-bold text-slate-200">RAG Entropy Coefficient</span>
                <span className="font-mono text-indigo-400 font-bold">{ragTemperature}</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="1.0" 
                step="0.1"
                value={ragTemperature}
                onChange={(e) => setRagTemperature(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <span className="text-[9px] text-slate-500 block">Lower temperature ensures highly strict source citation matches.</span>
            </div>
          </div>
        </div>

        {/* System telemetry logs */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 font-sans">
            <Network className="w-4.5 h-4.5 text-purple-400" />
            Infrastructure Logs
          </h3>
          <div className="space-y-2 font-mono text-[10px] text-slate-400">
            <div className="p-2 bg-[#05060b]/80 border border-white/5 rounded-lg shadow-inner">
              <span className="text-emerald-400">[INFO]</span> 08:31:01 - Server active on port 3000
            </div>
            <div className="p-2 bg-[#05060b]/80 border border-white/5 rounded-lg shadow-inner">
              <span className="text-emerald-400">[INFO]</span> 08:31:04 - RAG db instance (ChromaDB API) synchronized
            </div>
            <div className="p-2 bg-[#05060b]/80 border border-white/5 rounded-lg shadow-inner">
              <span className="text-purple-400">[WARN]</span> 08:31:25 - HMR telemetry disabled by platform parameters
            </div>
          </div>
        </div>
      </div>

      {/* Col 2 & 3: Platform usage metrics and Student records */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Dynamic AI Queries metrics */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 font-sans">
              <Activity className="w-4.5 h-4.5 text-pink-500" />
              API Gateway Traffic (Requests/hr)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Live telemetry</span>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={aiQueriesData}>
                <XAxis dataKey="hour" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#05060b", borderColor: "rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "11px" }} />
                <Line type="monotone" dataKey="queries" stroke="#ec4899" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Management List */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 font-sans">
            <Users className="w-4.5 h-4.5 text-indigo-400" />
            Classroom Student Registry
          </h3>

          <div className="overflow-x-auto font-sans text-xs">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                  <th className="py-2.5">Name</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5 text-center">API Queries</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-white/5 text-slate-300">
                    <td className="py-3 font-semibold text-slate-200">{student.name}</td>
                    <td className="py-3 text-slate-400 font-mono text-[11px]">{student.email}</td>
                    <td className="py-3 text-center font-mono font-bold text-indigo-400">{student.usageCount}</td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        student.active ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                      }`}>
                        {student.active ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="py-3 text-right flex justify-end gap-2 items-center">
                      <button 
                        onClick={() => handleToggleActive(student.id)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                          student.active ? "bg-red-950/30 text-red-400 border border-red-900/40" : "bg-emerald-950/30 text-emerald-400 border border-emerald-900/40"
                        }`}
                      >
                        {student.active ? "Suspend" : "Activate"}
                      </button>
                      <button 
                        onClick={() => handleDeleteStudent(student.id)}
                        className={`p-1.5 rounded-lg border cursor-pointer transition-all ${
                          deleteConfirmStudentId === student.id
                            ? "bg-rose-500/10 border-rose-500/40 text-rose-400 font-bold px-2.5 text-[10px]"
                            : "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
                        }`}
                        title={deleteConfirmStudentId === student.id ? "Click again to confirm delete" : "Delete Student"}
                      >
                        {deleteConfirmStudentId === student.id ? (
                          <span className="flex items-center gap-1">
                            <Trash2 className="w-3 h-3 animate-pulse" />
                            <span>Confirm?</span>
                          </span>
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
