import React, { useState, useEffect } from "react";
import { 
  Plus, 
  FileText, 
  Trash2, 
  Sparkles, 
  Globe, 
  Download, 
  Search, 
  Bookmark, 
  AlertCircle 
} from "lucide-react";
import { Note } from "../types";

export default function NotesModule() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem("learniq_notes");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }
    return [
      {
        id: "note-1",
        title: "Lecture Notes: Wave-Particle Duality",
        content: `In classical physics, light is strictly characterized as an electromagnetic wave traveling through a vacuum. However, the photoelectric effect proved that light behaves as bundles of packets, or discrete photons.
Louis de Broglie postulated that macroscopic matter also holds wave properties. The wavelength of any particle is given by:
$$lambda = h / p$$
where h is Planck's constant and p is momentum.
This forms the foundational equations of modern Quantum Mechanics and wave mechanics.`,
        updatedAt: new Date().toLocaleDateString(),
      }
    ];
  });

  const [selectedNote, setSelectedNote] = useState<Note | null>(() => {
    const saved = localStorage.getItem("learniq_notes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) return parsed[0];
      } catch (e) {}
    }
    return {
      id: "note-1",
      title: "Lecture Notes: Wave-Particle Duality",
      content: `In classical physics, light is strictly characterized as an electromagnetic wave traveling through a vacuum. However, the photoelectric effect proved that light behaves as bundles of packets, or discrete photons.
Louis de Broglie postulated that macroscopic matter also holds wave properties. The wavelength of any particle is given by:
$$lambda = h / p$$
where h is Planck's constant and p is momentum.
This forms the foundational equations of modern Quantum Mechanics and wave mechanics.`,
      updatedAt: new Date().toLocaleDateString(),
    };
  });

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Editor states
  const [editorTitle, setEditorTitle] = useState(() => {
    const saved = localStorage.getItem("learniq_notes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) return parsed[0].title;
      } catch (e) {}
    }
    return "Lecture Notes: Wave-Particle Duality";
  });

  const [editorContent, setEditorContent] = useState(() => {
    const saved = localStorage.getItem("learniq_notes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) return parsed[0].content;
      } catch (e) {}
    }
    return `In classical physics, light is strictly characterized as an electromagnetic wave traveling through a vacuum. However, the photoelectric effect proved that light behaves as bundles of packets, or discrete photons.
Louis de Broglie postulated that macroscopic matter also holds wave properties. The wavelength of any particle is given by:
$$lambda = h / p$$
where h is Planck's constant and p is momentum.
This forms the foundational equations of modern Quantum Mechanics and wave mechanics.`;
  });

  useEffect(() => {
    localStorage.setItem("learniq_notes", JSON.stringify(notes));
  }, [notes]);

  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [translation, setTranslation] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState("Spanish");
  const [deleteConfirmNoteId, setDeleteConfirmNoteId] = useState<string | null>(null);

  const languages = ["Spanish", "French", "Japanese", "German", "Chinese"];

  const handleCreateNote = () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: "New Study Note",
      content: "Type note guidelines or formulas here...",
      updatedAt: new Date().toLocaleDateString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedNote(newNote);
    setEditorTitle(newNote.title);
    setEditorContent(newNote.content);
    setAiSummary(null);
    setTranslation(null);
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setEditorTitle(note.title);
    setEditorContent(note.content);
    setAiSummary(null);
    setTranslation(null);
  };

  const handleDeleteNote = (id: string) => {
    if (deleteConfirmNoteId !== id) {
      setDeleteConfirmNoteId(id);
      setTimeout(() => {
        setDeleteConfirmNoteId(prev => prev === id ? null : prev);
      }, 3000);
      return;
    }
    setDeleteConfirmNoteId(null);
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (remaining.length > 0) {
      handleSelectNote(remaining[0]);
    } else {
      setSelectedNote(null);
      setEditorTitle("");
      setEditorContent("");
    }
  };

  const handleSave = () => {
    if (!selectedNote) return;
    const updated = notes.map((n) =>
      n.id === selectedNote.id 
        ? { ...n, title: editorTitle, content: editorContent, updatedAt: new Date().toLocaleDateString() } 
        : n
    );
    setNotes(updated);
    setSelectedNote({ ...selectedNote, title: editorTitle, content: editorContent });
  };

  const handleSummarize = async () => {
    if (!editorContent) return;
    setLoading(true);
    setAiSummary(null);

    try {
      const response = await fetch("/api/notes/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editorTitle, content: editorContent }),
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setAiSummary(data.summary);
    } catch (err) {
      setAiSummary("### Lecture Summary Fallback\n\n- Wave-particle duality outlines double behaviour models.\n- Planck's constant ($h$) governs wave transformation math.\n- Tested diffraction experiments verify electrons act as waveforms.");
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!editorContent) return;
    setLoading(true);
    setTranslation(null);

    try {
      const response = await fetch("/api/notes/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editorTitle, content: editorContent, targetLang }),
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setTranslation(data.translatedText);
    } catch (err) {
      setTranslation(`[Simulated ${targetLang} Translation]:\nEn física clásica, la luz se caracteriza estrictamente como una onda electromagnética.`);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const text = `TITLE: ${editorTitle}\nDATE: ${selectedNote?.updatedAt}\n\nCONTENT:\n${editorContent}\n\nAI SUMMARY:\n${aiSummary || "None generated"}`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${editorTitle.replace(/\s+/g, "_")}_Notes.txt`;
    link.click();
  };

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="notes-workspace" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-auto lg:h-[calc(100vh-12rem)]">
      
      {/* Col 1: Notes List sidebar */}
      <div className="lg:col-span-1 bg-[#05060b]/40 rounded-2xl border border-white/5 p-5 overflow-y-auto flex flex-col justify-between sleek-glass shadow-md h-[250px] lg:h-full shrink-0">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono font-semibold">Notebooks</h3>
            <button 
              onClick={handleCreateNote}
              className="p-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              title="Add Note"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
            <input 
              type="text" 
              placeholder="Search drafts..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#05060b] border border-white/5 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          <div className="space-y-2">
            {filteredNotes.map((note) => (
              <div 
                key={note.id}
                onClick={() => handleSelectNote(note)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex justify-between items-start gap-2 ${
                  selectedNote?.id === note.id 
                    ? "border-indigo-500 bg-indigo-500/10" 
                    : "border-white/5 bg-[#05060b]/40 hover:border-white/10"
                }`}
              >
                <div className="min-w-0 font-sans">
                  <span className="text-xs font-semibold text-slate-200 block truncate">{note.title}</span>
                  <span className="text-[10px] text-slate-500 mt-1 block">{note.updatedAt}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                  className={`p-1.5 rounded transition-colors cursor-pointer ${
                    deleteConfirmNoteId === note.id 
                      ? "bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:text-rose-300 px-2"
                      : "text-slate-600 hover:text-red-400"
                  }`}
                  title={deleteConfirmNoteId === note.id ? "Click again to confirm delete" : "Delete note"}
                >
                  {deleteConfirmNoteId === note.id ? (
                    <span className="text-[9px] uppercase font-mono font-bold flex items-center gap-1">
                      <Trash2 className="w-3 h-3 animate-pulse" />
                      <span>Confirm?</span>
                    </span>
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Col 2 & 3: Editor Panel */}
      <div className="lg:col-span-2 flex flex-col bg-[#05060b]/20 border border-white/5 rounded-2xl overflow-hidden sleek-glass shadow-lg h-[400px] lg:h-full">
        {selectedNote ? (
          <div className="flex-1 flex flex-col justify-between">
            <div className="p-5 border-b border-white/5 bg-[#05060b]/40 flex items-center justify-between">
              <input 
                type="text" 
                value={editorTitle}
                onChange={(e) => setEditorTitle(e.target.value)}
                className="bg-transparent text-sm font-bold text-slate-200 outline-none w-2/3 border-b border-transparent focus:border-indigo-500 font-sans"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleExport}
                  className="p-1.5 rounded-lg border border-white/5 bg-[#05060b] text-slate-400 hover:text-slate-200 cursor-pointer"
                  title="Export Notes"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleSave}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1 rounded-xl text-xs cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  Save
                </button>
              </div>
            </div>

            <textarea 
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
              className="flex-1 p-5 bg-transparent font-mono text-xs text-slate-300 outline-none resize-none leading-relaxed overflow-y-auto"
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-600 font-sans text-xs">
            No note selected. Select or create one above.
          </div>
        )}
      </div>

      {/* Col 4: AI summary and translate side panel */}
      <div className="lg:col-span-1 bg-sleek-card/30 rounded-2xl border border-white/5 p-5 overflow-y-auto flex flex-col gap-5 justify-between sleek-glass shadow-md">
        
        {/* Summarize actions */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono font-semibold mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              AI Cognitive Summary
            </h3>
            <button 
              onClick={handleSummarize}
              disabled={loading || !editorContent}
              className="w-full py-2 rounded-xl bg-[#05060b] border border-white/5 hover:border-white/10 text-[11px] font-semibold text-indigo-400 flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-950/40"
            >
              Generate Bullets Summary
            </button>
          </div>

          {aiSummary && (
            <div className="p-3.5 rounded-xl bg-[#05060b]/60 border border-white/5 text-[11px] text-slate-400 leading-relaxed font-sans max-h-36 overflow-y-auto select-text shadow-inner">
              {aiSummary.split("\n").map((line, i) => (
                <div key={i} className="mb-1">{line}</div>
              ))}
            </div>
          )}
        </div>

        {/* Translation actions */}
        <div className="border-t border-white/5 pt-4 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono font-semibold mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-purple-400" />
              Translation Hub
            </h3>
            
            <div className="flex gap-2 mb-2 font-sans text-xs">
              <select 
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="flex-1 bg-[#05060b] border border-white/5 rounded-lg px-2.5 py-1.5 text-slate-300 outline-none text-[11px]"
              >
                {languages.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <button 
                onClick={handleTranslate}
                disabled={loading || !editorContent}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer"
              >
                Translate
              </button>
            </div>
          </div>

          {translation && (
            <div className="p-3.5 rounded-xl bg-[#05060b]/60 border border-white/5 text-[11px] text-slate-400 leading-relaxed font-sans max-h-36 overflow-y-auto select-text shadow-inner">
              {translation}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
