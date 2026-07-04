import React, { useState, useEffect, useRef } from "react";
import { 
  Database, 
  Upload, 
  Cpu, 
  Network, 
  HelpCircle, 
  Compass, 
  ListOrdered, 
  Binary, 
  ArrowRight, 
  Sparkles, 
  FileCheck,
  FileText,
  AlertTriangle,
  Loader2,
  Trash2,
  RefreshCw,
  Search,
  Eye
} from "lucide-react";
import { RagDocument } from "../types";

interface RagPipelineProps {
  documents: RagDocument[];
  onUploadDocument: (name: string, content: string) => void;
}

export default function RagPipeline({ documents: dummyDocs, onUploadDocument }: RagPipelineProps) {
  const userId = "std-902";

  const [dbDocuments, setDbDocuments] = useState<RagDocument[]>([]);
  const [deleteConfirmDocId, setDeleteConfirmDocId] = useState<string | null>(null);
  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);

  // Selected document to inspect its chunks/embeddings
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [activeDocChunks, setActiveDocChunks] = useState<any[]>([]);

  // Similarity query checker
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Poll processing statuses
  useEffect(() => {
    const isAnyProcessing = dbDocuments.some(d => d.processingStatus === "processing");
    if (!isAnyProcessing) return;

    const interval = setInterval(() => {
      fetchDocuments(true);
    }, 2500);

    return () => clearInterval(interval);
  }, [dbDocuments]);

  // Fetch active inspect chunks when activeDocId updates
  useEffect(() => {
    if (activeDocId) {
      fetchDocChunks(activeDocId);
    } else {
      setActiveDocChunks([]);
    }
  }, [activeDocId]);

  const fetchDocuments = async (silent = false) => {
    try {
      const res = await fetch(`/api/rag/documents?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        const docsList: RagDocument[] = data.documents || [];
        setDbDocuments(docsList);
        
        // Auto-select the first document to inspect
        if (!silent && docsList.length > 0 && !activeDocId) {
          setActiveDocId(docsList[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    }
  };

  const fetchDocChunks = async (docId: string) => {
    try {
      const res = await fetch(`/api/rag/documents/${docId}/chunks?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveDocChunks(data.chunks || []);
      }
    } catch (err) {
      console.error("Failed to fetch chunks:", err);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Invalid file type. Only PDF documents are supported.");
      return;
    }

    setUploadError(null);
    setLoading(true);
    setPipelineStep(1); // Clean and Extract Text
    setUploadProgressText("Extracting textbook text...");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = (reader.result as string).split(",")[1];
        
        const response = await fetch("/api/rag/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            fileName: file.name,
            fileSize: `${(file.size / 1024).toFixed(1)} KB`,
            fileData: base64Data
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Failed to commit document to DB.");
        }

        const data = await response.json();

        // Pipeline visually advances
        setPipelineStep(2); // Partition Chunks
        setUploadProgressText("Partitioning overlapping chunks...");
        
        setTimeout(() => {
          setPipelineStep(3); // Embeddings
          setUploadProgressText("Generating 1536-Dim Embeddings...");
          
          setTimeout(() => {
            setPipelineStep(4); // Commit to vector db
            setUploadProgressText("Committing indices to ChromaDB...");
            
            setTimeout(() => {
              setLoading(false);
              setPipelineStep(4);
              setUploadProgressText("Document successfully indexed!");
              setTimeout(() => setUploadProgressText(null), 3000);
              fetchDocuments();
              setActiveDocId(data.document?.id || data.documentId);
            }, 1200);
          }, 1200);
        }, 1200);

      } catch (err: any) {
        console.error(err);
        setUploadError(err.message || "Failed to process RAG document pipeline.");
        setLoading(false);
        setUploadProgressText(null);
        setPipelineStep(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirmDocId !== docId) {
      setDeleteConfirmDocId(docId);
      // Auto-reset after 3 seconds
      setTimeout(() => {
        setDeleteConfirmDocId(prev => prev === docId ? null : prev);
      }, 3000);
      return;
    }

    setDeleteConfirmDocId(null);
    try {
      const res = await fetch(`/api/rag/documents/${docId}?userId=${userId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setDbDocuments(prev => prev.filter(d => d.id !== docId));
        if (activeDocId === docId) {
          setActiveDocId(null);
          setActiveDocChunks([]);
        }
      }
    } catch (err) {
      console.error("Failed to delete document:", err);
    }
  };

  const handleReindexDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/rag/reindex/${docId}?userId=${userId}`, {
        method: "POST"
      });
      if (res.ok) {
        fetchDocuments();
      }
    } catch (err) {
      console.error("Failed to reindex:", err);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);

    try {
      const response = await fetch("/api/rag/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          question: searchQuery,
          userId
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.citations || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div id="rag-pipeline-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Col 1: RAG Text Loader & Upload Queue */}
      <div className="space-y-6">
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
          <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-1.5">
            <Upload className="w-4.5 h-4.5 text-indigo-400" />
            PDF RAG Document Loader
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4 font-sans">
            Upload PDF books, lectures, or syllabi. The pipeline extracts, cleans, fragments text chunks, generates embeddings, and saves indices persistently.
          </p>

          <div className="space-y-4 font-sans">
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/15 flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-800 disabled:text-slate-500"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing Pipeline...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Select & Index PDF File
                </>
              )}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handlePdfUpload} 
              accept=".pdf" 
              className="hidden" 
            />

            {/* Upload progress feedback */}
            {uploadProgressText && (
              <div className="p-4 bg-indigo-950/35 border border-indigo-500/15 rounded-xl space-y-2 text-center">
                <span className="text-[11px] font-bold text-indigo-300 block">{uploadProgressText}</span>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${pipelineStep * 25}%` }}
                  ></div>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl flex items-start gap-2 text-xs text-rose-400">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Pipeline Step Sequence Visualizer */}
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass space-y-4 shadow-md">
          <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold">RAG Pipeline Sequence Progress</h4>
          <div className="space-y-3 font-sans text-xs">
            <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${pipelineStep >= 1 ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-300" : "border-white/5 text-slate-500"}`}>
              <div className="w-5 h-5 rounded-full bg-[#05060b] border border-white/5 flex items-center justify-center font-mono text-[10px]">1</div>
              <span>Clean and Extract PDF Text</span>
            </div>
            <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${pipelineStep >= 2 ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-300" : "border-white/5 text-slate-500"}`}>
              <div className="w-5 h-5 rounded-full bg-[#05060b] border border-white/5 flex items-center justify-center font-mono text-[10px]">2</div>
              <span>Partition Text into Overlapping Chunks</span>
            </div>
            <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${pipelineStep >= 3 ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-300" : "border-white/5 text-slate-500"}`}>
              <div className="w-5 h-5 rounded-full bg-[#05060b] border border-white/5 flex items-center justify-center font-mono text-[10px]">3</div>
              <span>Generate 1536-Dim Embeddings Vector</span>
            </div>
            <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${pipelineStep >= 4 ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-300" : "border-white/5 text-slate-500"}`}>
              <div className="w-5 h-5 rounded-full bg-[#05060b] border border-white/5 flex items-center justify-center font-mono text-[10px]">4</div>
              <span>Commit Indices to PostgreSQL Store</span>
            </div>
          </div>
        </div>
      </div>

      {/* Col 2: Document Index List and Coordinates Inspector */}
      <div className="space-y-6">
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md h-full flex flex-col">
          <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-1.5 shrink-0">
            <Binary className="w-4.5 h-4.5 text-purple-400" />
            Database Index Monitor
          </h3>

          <div className="flex-1 overflow-y-auto space-y-4">
            
            {/* Index list */}
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-2.5">Uploaded Materials ({dbDocuments.length})</span>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {dbDocuments.map((doc) => {
                  const isSelected = doc.id === activeDocId;
                  const isReady = doc.processingStatus === "ready";
                  const isProcessing = doc.processingStatus === "processing";

                  return (
                    <div 
                      key={doc.id}
                      onClick={() => isReady && setActiveDocId(doc.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all duration-200 select-none ${
                        isSelected 
                          ? "bg-indigo-600/10 border-indigo-500/30" 
                          : "bg-[#05060b]/40 border-white/5 hover:border-white/10"
                      } ${isReady ? "cursor-pointer" : ""}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                        <div className="min-w-0 font-sans">
                          <div className="text-xs font-semibold text-slate-200 truncate">{doc.name}</div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{doc.size || "Unknown"}</span>
                            <span>•</span>
                            <span>{doc.pageCount ? `${doc.pageCount} pgs` : "0 pgs"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isProcessing && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-bold font-mono uppercase bg-amber-500/10 text-amber-500 animate-pulse">
                            processing
                          </span>
                        )}
                        {!isReady && !isProcessing && (
                          <button
                            onClick={(e) => handleReindexDocument(doc.id, e)}
                            className="p-1 rounded bg-slate-900 border border-white/5 text-amber-400 hover:text-amber-300 cursor-pointer"
                            title="Re-index document"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          onClick={(e) => handleDeleteDocument(doc.id, e)}
                          className={`p-1.5 rounded bg-slate-900 border transition-all duration-200 cursor-pointer ${
                            deleteConfirmDocId === doc.id
                              ? "border-rose-500/50 text-rose-500 bg-rose-500/10 font-bold px-2 text-[10px]"
                              : "border-white/5 text-slate-500 hover:text-rose-400"
                          }`}
                          title={deleteConfirmDocId === doc.id ? "Click again to confirm delete" : "Delete document"}
                        >
                          {deleteConfirmDocId === doc.id ? (
                            <span className="flex items-center gap-1">
                              <Trash2 className="w-3 h-3 animate-pulse" />
                              <span className="text-[10px] uppercase font-mono">Confirm?</span>
                            </span>
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
                {dbDocuments.length === 0 && (
                  <div className="text-center py-8 text-[11px] text-slate-600 font-mono">
                    No indexed documents found.
                  </div>
                )}
              </div>
            </div>

            {/* Inspect selected document chunk previews */}
            {activeDocId && (
              <div className="space-y-2.5 border-t border-white/5 pt-4">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block">
                  Chunk Embeddings Coordinates Preview
                </span>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1 font-mono text-[10px]">
                  {activeDocChunks.length > 0 ? (
                    activeDocChunks.map((chk, i) => (
                      <div key={i} className="p-3 rounded bg-[#05060b] border border-white/5 space-y-2 leading-relaxed">
                        <div className="flex justify-between text-indigo-400 font-bold border-b border-white/5 pb-1 text-[9px]">
                          <span>CHUNK #{i + 1} (Page {chk.metadata?.pageNumber || 1})</span>
                          <span className="text-purple-400">Dimensions: 1536</span>
                        </div>
                        <p className="text-slate-400 font-sans text-xs">"{chk.text}"</p>
                        
                        {chk.embedding && (
                          <div className="p-1.5 bg-[#030408] rounded text-purple-400 flex flex-wrap gap-1 border border-purple-500/10 text-[9px]">
                            {"["}
                            {chk.embedding.slice(0, 8).map((val: number, vIdx: number) => (
                              <span key={vIdx}>{val.toFixed(4)},</span>
                            ))}
                            {"...]"}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-600 font-sans text-[11px]">
                      Loading text chunks coordinates...
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Col 3: Similarity Search Sandbox */}
      <div className="space-y-6">
        <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md h-full flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-1.5">
              <Database className="w-4.5 h-4.5 text-pink-400" />
              Similarity Sandbox
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Test cosine-similarity calculations. Input a query to retrieve the top citations with similarity scores and page references.
            </p>

            <div className="flex gap-2 font-sans">
              <input 
                type="text" 
                placeholder="Search matching vector indexes..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1 bg-[#05060b] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
              />
              <button 
                onClick={handleSearch}
                disabled={searchLoading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer disabled:bg-slate-800"
              >
                {searchLoading ? "Checking..." : "Search"}
              </button>
            </div>

            {/* Results list */}
            <div className="space-y-3 font-sans text-xs">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold">Similarity Results ({searchResults.length})</span>
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {searchResults.map((res, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-[#05060b] border border-white/5 space-y-2 shadow-sm">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-indigo-400 font-bold">{res.docName} (Pg {res.pageNumber})</span>
                      <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">Score: {Math.round(res.confidence * 100)}%</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">"{res.text}"</p>
                  </div>
                ))}
                {searchResults.length === 0 && (
                  <div className="text-center py-12 text-slate-600">
                    <Compass className="w-8 h-8 text-slate-800 mx-auto mb-2" />
                    <span>Enter a query to run similarity search.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
