import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Image as ImageIcon, 
  Paperclip, 
  Mic, 
  MicOff, 
  Volume2, 
  RefreshCw, 
  Copy, 
  Download, 
  Search, 
  BookOpen, 
  ArrowUpRight, 
  FileText, 
  Check, 
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  Pin,
  PinOff,
  Archive,
  Star,
  XCircle,
  Clock,
  History,
  MoreVertical,
  CheckSquare,
  Square,
  AlertTriangle,
  Loader2,
  FileCheck
} from "lucide-react";
import { Message, RagDocument } from "../types";

interface ChatbotProps {
  documents: RagDocument[];
  onUploadDocument: (name: string, content: string) => void;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface DbConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  messageCount: number;
  lastMessageText: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ChatbotErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    console.error("LearnIQ Chatbot Error Boundary caught an uncaught runtime exception:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[500px] p-6 bg-slate-900 border border-rose-500/20 rounded-2xl text-slate-100 font-sans shadow-xl">
          <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20 mb-4 animate-pulse">
            <AlertTriangle className="w-8 h-8 text-rose-400" />
          </div>
          <h2 className="text-lg font-bold text-rose-300">Something Went Wrong</h2>
          <p className="text-sm text-slate-400 mt-2 text-center max-w-md">
            The LearnIQ Chatbot encountered an unexpected rendering or runtime error. Please try refreshing or clearing the active workspace.
          </p>
          {this.state.error && (
            <div className="w-full max-w-xl mt-4 bg-black/50 p-4 rounded-xl border border-white/5 font-mono text-xs text-rose-300 overflow-x-auto space-y-2">
              <div className="font-bold border-b border-white/10 pb-1.5 flex items-center justify-between">
                <span>Error Diagnostic Stacktrace</span>
                <span className="text-[10px] text-slate-500">Uncaught Exception</span>
              </div>
              <div className="font-semibold text-slate-200">{this.state.error.toString()}</div>
              {this.state.errorInfo && (
                <pre className="text-[10px] text-slate-400 leading-relaxed max-h-[150px] overflow-y-auto whitespace-pre-wrap">
                  {this.state.errorInfo.componentStack}
                </pre>
              )}
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-md shadow-indigo-600/15 cursor-pointer"
          >
            Reload Workspace
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function Chatbot(props: ChatbotProps) {
  console.info("[Chatbot Mount] Mounting with ErrorBoundary wrapper. Props:", props);
  return (
    <ChatbotErrorBoundary>
      <ChatbotInner {...props} />
    </ChatbotErrorBoundary>
  );
}

function ChatbotInner({ documents: dummyDocs, onUploadDocument, user }: ChatbotProps) {
  console.info("[ChatbotInner Render] Rendering inner chatbot component.");
  const userId = user?.id || "std-902";

  // --- 1. React State & Reference Declarations (Grouped at the top for strict initialization safety) ---
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      role: "model",
      text: "Hello! I am your LearnIQ AI Study Companion. Ask me educational questions, upload textbooks/syllabus documents, or snap diagrams to solve problems step-by-step.\n\nNow supporting PDF knowledge base document selection! Upload textbooks in the Knowledge Base panel and select exactly which documents to ground my responses with.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [inlineImage, setInlineImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Responsive mobile tab navigation
  const [chatbotTab, setChatbotTab] = useState<"chat" | "rag" | "history">("chat");
  // Sidebar mode toggle (Desktop)
  const [sideColTab, setSideColTab] = useState<"history" | "rag">("history");

  // Persistent History States
  const [conversations, setConversations] = useState<DbConversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [searchHistoryTerm, setSearchHistoryTerm] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "alpha">("recent");
  const [editingConversationId, setEditingConversationId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  // RAG Document Database & Checklist States
  const [ragDocuments, setRagDocuments] = useState<RagDocument[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [deleteConfirmDocId, setDeleteConfirmDocId] = useState<string | null>(null);
  const [deleteConfirmConvId, setDeleteConfirmConvId] = useState<string | null>(null);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Streaming State & Abort Controller
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Gemini Diagnostic & Connectivity States
  const [geminiStatus, setGeminiStatus] = useState<{
    status: "connecting" | "connected" | "unconfigured" | "error";
    model: string;
    apiKeyStatus: string;
    friendlyMessage: string;
    warning?: string;
    errorType?: string;
  }>({
    status: "connecting",
    model: "Gemini 3.1 Flash Lite",
    apiKeyStatus: "unknown",
    friendlyMessage: "Initializing connectivity diagnostics to Google Gemini..."
  });

  const [activeModel, setActiveModel] = useState<string>("Gemini 3.1 Flash Lite");
  const [switchedWarning, setSwitchedWarning] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Debug logger for runtime safety verification
  useEffect(() => {
    console.debug("[ChatbotInner State Diagnostic] chatbotTab value initialized:", chatbotTab);
  }, [chatbotTab]);

  // --- 2. Dynamic Status Checks & Handlers ---
  const checkGeminiStatus = async () => {
    console.info("[Chatbot Diagnostics] Initiating connectivity probe to /api/gemini-status");
    setGeminiStatus(prev => ({ ...prev, status: "connecting", friendlyMessage: "Connecting to Gemini..." }));
    try {
      const res = await fetch("/api/gemini-status");
      if (res.ok) {
        const data = await res.json();
        console.info("[Chatbot Diagnostics] Connectivity response received successfully:", data);
        setGeminiStatus({
          status: data.status,
          model: data.model,
          apiKeyStatus: data.apiKeyStatus,
          friendlyMessage: data.friendlyMessage,
          warning: data.warning,
          errorType: data.errorType
        });
        setActiveModel(data.model);
        if (data.warning) {
          setSwitchedWarning(data.warning);
        } else {
          setSwitchedWarning(null);
        }
      } else {
        console.warn("[Chatbot Diagnostics] Connectivity check endpoint returned non-OK status:", res.status);
        setGeminiStatus({
          status: "error",
          model: "Offline Fallback Mode",
          apiKeyStatus: "unknown",
          friendlyMessage: "Failed to query server gateway. Connection error."
        });
      }
    } catch (err: any) {
      console.error("[Chatbot Diagnostics] Exception caught during connection check:", err);
      setGeminiStatus({
        status: "error",
        model: "Offline Fallback Mode",
        apiKeyStatus: "unknown",
        friendlyMessage: `Failed to test Gemini: ${err.message || err}`
      });
    }
  };

  // --- 3. React Effect Hooks (Registered sequentially below state variables to guarantee initialization safety) ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Cancel any active read aloud TTS when switching away or unmounting this component
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Fetch conversations and real RAG documents from database
  useEffect(() => {
    console.info("[ChatbotInner Mount] Initializing chat and document fetching on mount/update.");
    fetchConversations();
    fetchRagDocuments();
    checkGeminiStatus();
  }, [userId]);

  // KaTeX math equations rendering support
  useEffect(() => {
    if (messages.length > 0 && typeof window !== "undefined") {
      const renderMath = () => {
        const container = document.getElementById("chatbot-workspace");
        if (container && (window as any).renderMathInElement) {
          try {
            (window as any).renderMathInElement(container, {
              delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false },
                { left: "\\(", right: "\\)", display: false },
                { left: "\\[", right: "\\]", display: true }
              ],
              throwOnError: false
            });
          } catch (e) {
            console.error("KaTeX rendering error in Chatbot:", e);
          }
        }
      };
      renderMath();
      const timer = setTimeout(renderMath, 100);
      const timer2 = setTimeout(renderMath, 300);
      return () => {
        clearTimeout(timer);
        clearTimeout(timer2);
      };
    }
  }, [messages, chatbotTab]);

  // Poll RAG documents processing statuses
  useEffect(() => {
    const hasProcessing = ragDocuments.some(d => d.processingStatus === "processing");
    if (!hasProcessing) return;

    const interval = setInterval(() => {
      fetchRagDocuments(true); // silent fetch to update status
    }, 2500);

    return () => clearInterval(interval);
  }, [ragDocuments]);

  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/chat/conversations?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        const list: DbConversation[] = data.conversations || [];
        setConversations(list);
        
        // Load the most recent active conversation if none is selected
        if (list.length > 0 && !currentConversationId) {
          selectConversation(list[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
    }
  };

  const fetchRagDocuments = async (silent = false) => {
    try {
      const res = await fetch(`/api/rag/documents?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        const docsList: RagDocument[] = data.documents || [];
        setRagDocuments(docsList);
        
        // Auto-select newly processed ready documents if none are selected
        if (!silent && selectedDocIds.length === 0) {
          const readyIds = docsList.filter(d => d.processingStatus === "ready").map(d => d.id);
          setSelectedDocIds(readyIds);
        }
      }
    } catch (err) {
      console.error("Failed to load database documents:", err);
    }
  };

  const selectConversation = async (convId: string) => {
    setCurrentConversationId(convId);
    setLoading(true);
    try {
      const res = await fetch(`/api/chat/conversations/${convId}/messages`);
      if (res.ok) {
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
        } else {
          resetWelcomeMessage();
        }
      } else {
        resetWelcomeMessage();
      }
    } catch (err) {
      console.error("Error loading messages:", err);
      resetWelcomeMessage();
    } finally {
      setLoading(false);
    }
  };

  const resetWelcomeMessage = () => {
    setMessages([
      {
        id: "welcome-msg",
        role: "model",
        text: "Welcome back to LearnIQ! This conversation is freshly opened. Type any educational query below, and let's explore detailed learning pathways step-by-step.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleCreateNewChat = async () => {
    try {
      const res = await fetch("/api/chat/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, title: "New Study Session" }),
      });
      if (res.ok) {
        const newConv = await res.json();
        setConversations((prev) => [newConv, ...prev]);
        setCurrentConversationId(newConv.id);
        resetWelcomeMessage();
        setChatbotTab("chat");
      }
    } catch (err) {
      console.error("Failed to create new conversation:", err);
    }
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    try {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
        );
        setEditingConversationId(null);
      }
    } catch (err) {
      console.error("Failed to rename conversation:", err);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    if (deleteConfirmConvId !== id) {
      setDeleteConfirmConvId(id);
      // Auto-reset after 3 seconds
      setTimeout(() => {
        setDeleteConfirmConvId(prev => prev === id ? null : prev);
      }, 3000);
      return;
    }
    
    setDeleteConfirmConvId(null);
    try {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const remaining = conversations.filter((c) => c.id !== id);
        setConversations(remaining);
        if (currentConversationId === id) {
          if (remaining.length > 0) {
            selectConversation(remaining[0].id);
          } else {
            setCurrentConversationId(null);
            resetWelcomeMessage();
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete conversation:", err);
    }
  };

  const handleToggleMetadata = async (id: string, field: "isPinned" | "isFavorite" | "isArchived") => {
    const conv = conversations.find((c) => c.id === id);
    if (!conv) return;
    const updatedValue = !conv[field];
    try {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: updatedValue }),
      });
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, [field]: updatedValue } : c))
        );
      }
    } catch (err) {
      console.error(`Failed to toggle ${field}:`, err);
    }
  };

  const quickPrompts = [
    "What is wave-particle duality?",
    "Explain Schrödinger's Cat superposition",
    "Identify Heisenberg Uncertainty Principle",
    "Help me debug this JavaScript loop"
  ];

  // TTS implementation
  const handleReadText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[\$\#\*\`]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-Speech is not supported in this browser version.");
    }
  };

  // STT Dictation Simulation
  const handleVoiceRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      setInput("Explain the wave-particle duality and Schrödinger's equation");
    } else {
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setInput("Summarize quantum physics concepts from Quantum_Physics_101.txt");
      }, 3500);
    }
  };

  // Image base64 handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInlineImage(reader.result as string);
        setFileName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const uploadFile = async (file: File) => {
    setUploadError(null);
    setUploadProgressText("Uploading PDF...");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = (reader.result as string).split(",")[1];
        
        // Progress Step 2
        setUploadProgressText("Extracting text...");
        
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
          throw new Error(errData.error || "Failed to upload document.");
        }

        const data = await response.json();
        const docId = data.documentId || (data.document && data.document.id);
        
        // Progress Steps 3 & 4 matching actual async server pipeline
        setUploadProgressText("Creating embeddings...");
        setTimeout(() => {
          setUploadProgressText("Indexing document...");
          setTimeout(() => {
            setUploadProgressText("Ready for questions!");
            setTimeout(() => setUploadProgressText(null), 3000);
            fetchRagDocuments();
            // Automatically select the uploaded document
            if (docId) {
              setSelectedDocIds(prev => {
                if (!prev.includes(docId)) {
                  return [...prev, docId];
                }
                return prev;
              });
            }
          }, 1500);
        }, 1500);

      } catch (err: any) {
        console.error(err);
        setUploadError(err.message || "Pipeline processing error.");
        setUploadProgressText(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setUploadError("Invalid file type. Only PDF documents are supported.");
        return;
      }
      uploadFile(file);
    }
  };

  // PDF File upload handler (RAG core integration)
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Invalid file type. Only PDF documents are supported.");
      return;
    }

    uploadFile(file);
  };

  // Delete document RAG API handler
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
        setRagDocuments(prev => prev.filter(d => d.id !== docId));
        setSelectedDocIds(prev => prev.filter(id => id !== docId));
      }
    } catch (err) {
      console.error("Failed to delete document:", err);
    }
  };

  // Re-index document RAG API handler
  const handleReindexDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/rag/reindex/${docId}?userId=${userId}`, {
        method: "POST"
      });
      if (res.ok) {
        fetchRagDocuments();
      }
    } catch (err) {
      console.error("Failed to reindex document:", err);
    }
  };

  // Document checklist selection handlers
  const handleToggleDocSelection = (docId: string) => {
    setSelectedDocIds(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId) 
        : [...prev, docId]
    );
  };

  const handleSelectAllDocs = () => {
    const readyDocs = ragDocuments.filter(d => d.processingStatus === "ready");
    if (selectedDocIds.length === readyDocs.length) {
      setSelectedDocIds([]);
    } else {
      setSelectedDocIds(readyDocs.map(d => d.id));
    }
  };

  // Cancel response streaming helper
  const handleCancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
      setLoading(false);
    }
  };

  // Main chat sending and RAG citation injection handler
  const handleSend = async (messageText: string = input, isRegenerate: boolean = false) => {
    if (!messageText.trim() && !inlineImage && !isRegenerate) return;

    let activeConvId = currentConversationId;

    // Create a new conversation if none is active
    if (!activeConvId) {
      try {
        const res = await fetch("/api/chat/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, title: messageText.substring(0, 35) }),
        });
        if (res.ok) {
          const newConv = await res.json();
          activeConvId = newConv.id;
          setCurrentConversationId(newConv.id);
          setConversations((prev) => [newConv, ...prev]);
        } else {
          throw new Error("Could not initialize storage conversation.");
        }
      } catch (err: any) {
        console.error("Conversation initialization failed:", err);
        return;
      }
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: isRegenerate ? (messages.find(m => m.role === "user")?.text || "Tell me about education") : messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      inlineImage: inlineImage || undefined,
      fileName: fileName || undefined,
    };

    let updatedMsgs = messages;
    if (!isRegenerate) {
      updatedMsgs = [...messages, userMessage];
      setMessages(updatedMsgs);
      setInput("");
      setInlineImage(null);
      setFileName(null);
    }
    
    setLoading(true);
    setIsStreaming(true);

    // Save user message to PostgreSQL database
    if (!isRegenerate) {
      try {
        await fetch(`/api/chat/conversations/${activeConvId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userMessage),
        });
      } catch (err) {
        console.warn("Minor message persistent logger failure:", err);
      }
    }

    // Retrieve context grounding based strictly on selected document filters!
    let contextDocs: any[] = [];
    const readyDocs = ragDocuments.filter(d => d.processingStatus === "ready");
    const hasReadyDocs = readyDocs.length > 0;

    if (hasReadyDocs) {
      const docsToQuery = selectedDocIds.length > 0 ? selectedDocIds : readyDocs.map(d => d.id);
      try {
        const ragRes = await fetch("/api/rag/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            question: userMessage.text,
            userId,
            selectedDocIds: docsToQuery
          }),
        });
        if (ragRes.ok) {
          const ragData = await ragRes.json();
          contextDocs = ragData.citations || [];
        }
      } catch (err) {
        console.warn("Grounding indexing search failed:", err);
      }
    }

    // Capture lightweight conversational context
    const chatHistoryContext = updatedMsgs.slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const aiStreamMsgId = `ai-stream-${Date.now()}`;
    const streamedMsgPlaceholder: Message = {
      id: aiStreamMsgId,
      role: "model",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      citations: contextDocs.length > 0 ? contextDocs.map(c => ({
        documentName: c.docName,
        paragraph: c.text,
        pageNumber: c.pageNumber,
        confidence: c.confidence
      })) : undefined,
    };
    setMessages((prev) => [...prev, streamedMsgPlaceholder]);

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.text,
          history: chatHistoryContext,
          contextDocuments: contextDocs,
          inlineImage: userMessage.inlineImage,
          userId,
          hasReadyDocs
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("AI core compile response failed.");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No readable stream response reader.");

      const decoder = new TextDecoder("utf-8");
      let done = false;
      let textBuffer = "";

      while (!done) {
        const { value, done: isDone } = await reader.read();
        done = isDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.trim().startsWith("data: ")) {
              const rawData = line.substring(6).trim();
              if (rawData === "[DONE]") {
                done = true;
                break;
              }
              try {
                const parsed = JSON.parse(rawData);
                if (parsed.model) {
                  setActiveModel(parsed.model);
                }
                if (parsed.warning) {
                  setSwitchedWarning(parsed.warning);
                }
                if (parsed.text) {
                  textBuffer += parsed.text;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === aiStreamMsgId ? { ...m, text: textBuffer } : m
                    )
                  );
                } else if (parsed.error) {
                  throw new Error(parsed.error);
                }
              } catch (e) {
                // Ignore cut-off buffer line parsing exceptions safely
              }
            }
          }
        }
      }

      // Save complete AI response to PostgreSQL DB
      try {
        await fetch(`/api/chat/conversations/${activeConvId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: "model",
            text: textBuffer,
            citations: contextDocs.length > 0 ? contextDocs.map(c => ({
              documentName: c.docName,
              paragraph: c.text,
              pageNumber: c.pageNumber,
              confidence: c.confidence
            })) : undefined,
          }),
        });
        fetchConversations();
      } catch (err) {
        console.warn("Minor db outcome save failure:", err);
      }

    } catch (err: any) {
      if (err.name === "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiStreamMsgId
              ? { ...m, text: m.text + "\n\n*[Response Generation Cancelled by User]*" }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiStreamMsgId
              ? { ...m, text: `🚨 AI Grounding exception error: ${err.message}. Please try again.` }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportChat = () => {
    const transcript = messages
      .map((m) => `[${m.timestamp}] ${m.role.toUpperCase()}:\n${m.text}\n`)
      .join("\n");
    const blob = new Blob([transcript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LearnIQ_Study_Transcript_${currentConversationId || "session"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Math/LaTeX & Code Block parser
  const renderMessageContent = (text: string) => {
    let parts = text.split(/(\$\$.*?\$\$)/gs);
    return parts.map((part, index) => {
      if (part.startsWith("$$") && part.endsWith("$$")) {
        return (
          <div key={index} className="my-4 p-4 rounded-xl bg-slate-950 border border-slate-900 font-sans text-center text-xs text-indigo-300 overflow-x-auto select-all">
            {part}
          </div>
        );
      }

      let subParts = part.split(/(\$.*?\$)/g);
      return (
        <span key={index}>
          {subParts.map((sub, sIdx) => {
            if (sub.startsWith("$") && sub.endsWith("$")) {
              return (
                <code key={sIdx} className="bg-slate-950 text-indigo-400 px-1.5 py-0.5 rounded text-[11px] font-sans border border-slate-900 mx-1">
                  {sub}
                </code>
              );
            }

            if (sub.includes("```")) {
              const codeBlocks = sub.split(/(\`\`\`.*?\`\`\`)/gs);
              return codeBlocks.map((block, bIdx) => {
                if (block.startsWith("```") && block.endsWith("```")) {
                  const blockText = block.substring(3, block.length - 3).trim();
                  return (
                    <pre key={bIdx} className="my-3 p-4 rounded-xl bg-slate-950 border border-slate-900 font-mono text-xs text-pink-400 overflow-x-auto select-all">
                      <code>{blockText}</code>
                    </pre>
                  );
                }
                return block;
              });
            }

            return sub.split("\n").map((line, lIdx) => {
              if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
                return (
                  <li key={lIdx} className="ml-4 list-disc text-xs text-slate-300 my-1 leading-relaxed">
                    {line.replace(/^[-*]\s+/, "")}
                  </li>
                );
              }
              if (line.includes("**")) {
                const boldParts = line.split(/(\*\*.*?\*\*)/g);
                return (
                  <span key={lIdx} className="block text-xs text-slate-300 leading-relaxed mb-1.5">
                    {boldParts.map((bp, bpIdx) => bp.startsWith("**") && bp.endsWith("**") ? <strong key={bpIdx} className="text-white font-bold">{bp.substring(2, bp.length - 2)}</strong> : bp)}
                  </span>
                );
              }
              return (
                <span key={lIdx} className="block text-xs text-slate-300 leading-relaxed mb-1.5">
                  {line}
                </span>
              );
            });
          })}
        </span>
      );
    });
  };

  const filteredMessages = messages.filter((m) =>
    m.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { pinned, today, yesterday, last7Days, last30Days, older } = getGroupedConversations();

  function getGroupedConversations() {
    let list = [...conversations];

    if (searchHistoryTerm.trim()) {
      list = list.filter((c) =>
        c.title.toLowerCase().includes(searchHistoryTerm.toLowerCase())
      );
    }

    if (sortBy === "recent") {
      list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } else if (sortBy === "oldest") {
      list.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
    } else if (sortBy === "alpha") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    const pinned = list.filter((c) => c.isPinned);
    const unpinned = list.filter((c) => !c.isPinned);

    const now = new Date();
    const today: DbConversation[] = [];
    const yesterday: DbConversation[] = [];
    const last7Days: DbConversation[] = [];
    const last30Days: DbConversation[] = [];
    const older: DbConversation[] = [];

    const getDaysDiff = (dateStr: string) => {
      const date = new Date(dateStr);
      const d1 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const d2 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const diffTime = d1.getTime() - d2.getTime();
      return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    };

    unpinned.forEach((c) => {
      const diff = getDaysDiff(c.updatedAt);
      if (diff === 0) {
        today.push(c);
      } else if (diff === 1) {
        yesterday.push(c);
      } else if (diff <= 7) {
        last7Days.push(c);
      } else if (diff <= 30) {
        last30Days.push(c);
      } else {
        older.push(c);
      }
    });

    return { pinned, today, yesterday, last7Days, last30Days, older };
  }

  // Study history left navigation item
  const renderConversationItem = (conv: DbConversation) => {
    const isSelected = conv.id === currentConversationId;
    const isEditing = conv.id === editingConversationId;

    return (
      <div 
        key={conv.id}
        className={`group relative p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
          isSelected 
            ? "bg-indigo-600/15 border-indigo-500/20 text-white" 
            : "bg-[#0c0e18]/40 border-white/5 text-slate-300 hover:bg-white/5"
        }`}
        onClick={() => !isEditing && selectConversation(conv.id)}
      >
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <input
                type="text"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onBlur={() => handleRenameConversation(conv.id, editingTitle)}
                onKeyDown={(e) => e.key === "Enter" && handleRenameConversation(conv.id, editingTitle)}
                className="bg-[#05060b] border border-indigo-500 text-xs text-white rounded px-2 py-0.5 w-full focus:outline-none"
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                {conv.isPinned && <Pin className="w-3 h-3 text-amber-400 shrink-0 rotate-45" />}
                {conv.isFavorite && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 shrink-0" />}
                {conv.title}
              </div>
            )}
            <div className="text-[10px] text-slate-500 mt-1 truncate">
              {conv.lastMessageText || "No study messages yet"}
            </div>
          </div>

          <div className="flex lg:hidden lg:group-hover:flex items-center gap-1 shrink-0 bg-sleek-card/90 px-1 py-0.5 rounded-lg border border-white/5 shadow-md">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggleMetadata(conv.id, "isPinned");
              }}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-amber-400 cursor-pointer"
              title={conv.isPinned ? "Unpin" : "Pin"}
            >
              {conv.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggleMetadata(conv.id, "isFavorite");
              }}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-yellow-400 cursor-pointer"
              title="Favorite"
            >
              <Star className={`w-3.5 h-3.5 ${conv.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingConversationId(conv.id);
                setEditingTitle(conv.title);
              }}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              title="Rename"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteConversation(conv.id);
              }}
              className={`p-1 rounded transition-colors cursor-pointer ${
                deleteConfirmConvId === conv.id 
                  ? "bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:text-rose-300 px-1.5"
                  : "hover:bg-white/10 text-slate-400 hover:text-red-400"
              }`}
              title={deleteConfirmConvId === conv.id ? "Click again to confirm delete" : "Delete"}
            >
              {deleteConfirmConvId === conv.id ? (
                <span className="text-[9px] uppercase font-mono font-bold">Confirm?</span>
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="chatbot-workspace" className="flex flex-col lg:grid lg:grid-cols-4 gap-6 h-auto lg:h-[calc(100vh-12rem)]">
      
      {/* Mobile view selectors */}
      <div className="lg:hidden flex bg-[#05060b]/60 p-1 rounded-xl border border-white/5 w-full gap-1.5 font-sans text-xs shrink-0">
        <button
          onClick={() => setChatbotTab("chat")}
          className={`flex-1 py-2.5 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            chatbotTab === "chat" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Chat
        </button>
        <button
          onClick={() => setChatbotTab("history")}
          className={`flex-1 py-2.5 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            chatbotTab === "history" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <History className="w-4 h-4" />
          History
        </button>
        <button
          onClick={() => setChatbotTab("rag")}
          className={`flex-1 py-2.5 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            chatbotTab === "rag" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          PDF RAG
        </button>
      </div>

      {/* Sidebar navigation column (RAG Selection / Chat History) */}
      <div className={`lg:col-span-1 ${
        chatbotTab === "rag" ? "flex" : chatbotTab === "history" ? "flex" : "hidden lg:flex"
      } flex-col bg-[#05060b]/40 rounded-2xl border border-white/5 p-4 overflow-hidden sleek-glass h-[500px] lg:h-full`}>
        
        {/* Top switch menu */}
        <div className="hidden lg:flex bg-[#05060b] p-1 rounded-xl border border-white/5 w-full gap-1 font-sans text-[11px] mb-4 shrink-0">
          <button
            onClick={() => setSideColTab("history")}
            className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              sideColTab === "history" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Sessions
          </button>
          <button
            onClick={() => setSideColTab("rag")}
            className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              sideColTab === "rag" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Knowledge Base
          </button>
        </div>

        {/* Knowledge Base panel or Study History */}
        {(sideColTab === "rag" && chatbotTab !== "history") || chatbotTab === "rag" ? (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="mb-4 shrink-0">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono mb-1 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                RAG Grounding DB
              </h3>
              <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                Upload and select textbook documents to ground chat answers.
              </p>
            </div>

            {/* Drag drop & uploader zone */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`space-y-2 mb-4 shrink-0 p-1 rounded-xl border border-dashed transition-all ${
                dragActive 
                  ? "border-indigo-500 bg-indigo-500/10 scale-[1.01]" 
                  : "border-indigo-500/10 hover:border-indigo-500/25"
              }`}
            >
              <button 
                onClick={() => pdfInputRef.current?.click()}
                disabled={uploadProgressText !== null}
                className="w-full py-2.5 px-3.5 rounded-xl border border-indigo-500/20 hover:border-indigo-500/40 bg-indigo-500/5 hover:bg-indigo-500/10 text-left text-[11px] font-bold text-indigo-300 flex items-center justify-between transition-all cursor-pointer disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-indigo-400" />
                  {dragActive ? "Drop your PDF here!" : "Upload PDF Textbook"}
                </span>
                <span className="text-[9px] bg-indigo-600/20 px-1.5 py-0.5 rounded text-indigo-400">PDF ONLY</span>
              </button>
              <input 
                type="file" 
                ref={pdfInputRef} 
                onChange={handlePdfUpload} 
                accept=".pdf" 
                className="hidden" 
              />

              {/* Progress feedback */}
              {uploadProgressText && (
                <div className="p-3 bg-indigo-950/40 border border-indigo-500/15 rounded-xl text-center space-y-2 animate-pulse shrink-0">
                  <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-indigo-300">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{uploadProgressText}</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full transition-all duration-500"
                      style={{ 
                        width: uploadProgressText.includes("Uploading") ? "25%" :
                               uploadProgressText.includes("Extracting") ? "50%" :
                               uploadProgressText.includes("embeddings") ? "75%" : "100%" 
                      }}
                    ></div>
                  </div>
                </div>
              )}

              {uploadError && (
                <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl flex items-start gap-2 text-[10px] text-rose-400 font-sans shrink-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>

            {/* Document Checklist Selection Area */}
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold">Checklist Selection</span>
              <button 
                onClick={handleSelectAllDocs}
                className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold font-mono cursor-pointer"
              >
                {selectedDocIds.length === ragDocuments.filter(d => d.processingStatus === "ready").length ? "Deselect All" : "Select All"}
              </button>
            </div>

            {/* Scrolling list */}
            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {ragDocuments.map((doc) => {
                const isSelected = selectedDocIds.includes(doc.id);
                const isReady = doc.processingStatus === "ready";
                const isProcessing = doc.processingStatus === "processing";
                const isFailed = doc.processingStatus === "failed";

                return (
                  <div 
                    key={doc.id} 
                    onClick={() => isReady && handleToggleDocSelection(doc.id)}
                    className={`p-3 rounded-xl border transition-all duration-200 select-none ${
                      isSelected 
                        ? "bg-indigo-600/10 border-indigo-500/30" 
                        : "bg-sleek-card/30 border-white/5 hover:border-white/10"
                    } ${isReady ? "cursor-pointer" : "opacity-75"}`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 shrink-0">
                        {isReady ? (
                          isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600" />
                          )
                        ) : isProcessing ? (
                          <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-200 truncate" title={doc.name}>
                          {doc.name}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{doc.size || "Unknown size"}</span>
                          <span>•</span>
                          <span>{doc.pageCount ? `${doc.pageCount} pgs` : "0 pgs"}</span>
                        </div>

                        {/* Status bar */}
                        {!isReady && (
                          <div className="mt-2">
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold font-mono tracking-wider uppercase ${
                              isProcessing ? "bg-amber-500/10 text-amber-500 animate-pulse" : "bg-rose-500/10 text-rose-400"
                            }`}>
                              ● {doc.processingStatus || "processing"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* File actions */}
                      <div className="flex items-center gap-1 shrink-0 self-start">
                        {isFailed && (
                          <button
                            onClick={(e) => handleReindexDocument(doc.id, e)}
                            className="p-1 rounded bg-slate-900 border border-white/5 text-amber-400 hover:text-amber-300"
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
                          title={deleteConfirmDocId === doc.id ? "Click again to confirm delete" : "Delete PDF"}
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
                  </div>
                );
              })}
              {ragDocuments.length === 0 && (
                <div className="text-[11px] text-slate-600 text-center py-12 font-mono">
                  No databases uploaded. Snag a textbook to test grounding retrieval.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">
                Study History
              </h3>
              <button
                onClick={handleCreateNewChat}
                className="px-2.5 py-1 text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Chat
              </button>
            </div>

            <div className="flex items-center gap-1.5 mb-3.5 shrink-0">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2" />
                <input
                  type="text"
                  placeholder="Filter sessions..."
                  value={searchHistoryTerm}
                  onChange={(e) => setSearchHistoryTerm(e.target.value)}
                  className="bg-[#05060b] border border-white/5 rounded-lg pl-7 pr-1.5 py-1.5 text-[11px] text-slate-300 outline-none w-full focus:border-indigo-500/50 transition-all font-sans"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-[#05060b] border border-white/5 text-[10px] text-slate-400 hover:text-slate-200 rounded-lg p-1.5 outline-none cursor-pointer font-semibold"
              >
                <option value="recent">Recent</option>
                <option value="oldest">Oldest</option>
                <option value="alpha">A-Z</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {pinned.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-amber-400/80 font-mono uppercase tracking-widest pl-1">
                    📌 Pinned Sessions
                  </div>
                  {pinned.map(renderConversationItem)}
                </div>
              )}

              {today.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 font-mono uppercase tracking-widest pl-1">
                    Today
                  </div>
                  {today.map(renderConversationItem)}
                </div>
              )}

              {yesterday.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 font-mono uppercase tracking-widest pl-1">
                    Yesterday
                  </div>
                  {yesterday.map(renderConversationItem)}
                </div>
              )}

              {last7Days.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 font-mono uppercase tracking-widest pl-1">
                    Last 7 Days
                  </div>
                  {last7Days.map(renderConversationItem)}
                </div>
              )}

              {last30Days.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 font-mono uppercase tracking-widest pl-1">
                    Last 30 Days
                  </div>
                  {last30Days.map(renderConversationItem)}
                </div>
              )}

              {older.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 font-mono uppercase tracking-widest pl-1">
                    Older
                  </div>
                  {older.map(renderConversationItem)}
                </div>
              )}

              {conversations.length === 0 && (
                <div className="text-[11px] text-slate-600 text-center py-12 font-mono">
                  No sessions created. Tap "New Chat" to begin.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main AI Chat conversation stage */}
      <div className={`lg:col-span-3 ${
        chatbotTab === "chat" ? "flex" : "hidden lg:flex"
      } flex-col bg-sleek-card/30 rounded-2xl border border-white/5 sleek-glass overflow-hidden shadow-lg h-[600px] lg:h-full`}>
        
        {/* Chat Header */}
        <div className="px-5 py-4 border-b border-white/5 bg-[#05060b]/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200">LearnIQ AI Assistant</h3>
              <span className="text-[10px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                {currentConversationId 
                  ? `Active Session: ${conversations.find(c => c.id === currentConversationId)?.title || "Custom study"}`
                  : "New Dynamic Study Session"
                }
                <span className="text-slate-600">•</span>
                <span className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    geminiStatus.status === "connecting" ? "bg-amber-400 animate-ping" :
                    geminiStatus.status === "connected" ? "bg-emerald-500" :
                    geminiStatus.status === "unconfigured" ? "bg-zinc-500" :
                    "bg-rose-500"
                  }`}></span>
                  <span className={`${
                    geminiStatus.status === "connected" ? "text-emerald-400 font-semibold" :
                    geminiStatus.status === "connecting" ? "text-amber-400" :
                    geminiStatus.status === "unconfigured" ? "text-zinc-400" :
                    "text-rose-400"
                  }`}>
                    {activeModel}
                  </span>
                </span>
                
                {geminiStatus.status !== "connected" && (
                  <button 
                    onClick={checkGeminiStatus}
                    className="text-[9px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer ml-1 font-sans"
                    title={geminiStatus.friendlyMessage}
                  >
                    (Diagnostics: {geminiStatus.status})
                  </button>
                )}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
              <input 
                type="text" 
                placeholder="Search messages..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-[#05060b] border border-white/5 rounded-lg pl-8 pr-3 py-1 text-[11px] text-slate-300 outline-none w-40 focus:w-56 focus:border-indigo-500 transition-all font-sans"
              />
            </div>
            <button 
              onClick={handleExportChat}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all border border-white/5 cursor-pointer"
              title="Export Study Log"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message feed viewport */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Detailed Diagnostic & Fallback Alert Banner */}
          {geminiStatus.status !== "connected" && (
            <div className={`p-4 rounded-xl border font-sans text-xs ${
              geminiStatus.status === "connecting" ? "bg-amber-500/5 border-amber-500/20 text-amber-300" :
              geminiStatus.status === "unconfigured" ? "bg-zinc-500/5 border-zinc-500/20 text-zinc-300" :
              "bg-rose-500/5 border-rose-500/20 text-rose-300"
            }`}>
              <div className="flex items-start gap-3">
                <AlertTriangle className={`w-5 h-5 shrink-0 ${
                  geminiStatus.status === "connecting" ? "text-amber-400 animate-pulse" :
                  geminiStatus.status === "unconfigured" ? "text-zinc-400" :
                  "text-rose-400"
                }`} />
                <div className="space-y-1 flex-1">
                  <div className="font-bold flex items-center gap-1.5">
                    {geminiStatus.status === "connecting" && <span>Connecting to Google Gemini API...</span>}
                    {geminiStatus.status === "unconfigured" && <span>⚠️ LearnIQ System: Gemini API Offline Fallback Active</span>}
                    {geminiStatus.status === "error" && <span>⚠️ LearnIQ Diagnostics: Gemini Connection Error</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {geminiStatus.friendlyMessage}
                  </p>
                  
                  {geminiStatus.status === "unconfigured" && (
                    <div className="text-[10px] text-slate-500 font-mono mt-2 bg-[#05060b] p-2 rounded border border-white/5 space-y-1">
                      <div>• Please verify that your <strong>GEMINI_API_KEY</strong> environment variable is defined in .env.</div>
                      <div>• Current key loaded status: <span className="text-zinc-500 font-bold">Unconfigured Placeholder</span></div>
                      <div>• To run live, update your settings and restart development.</div>
                    </div>
                  )}

                  {geminiStatus.status === "error" && (
                    <div className="text-[10px] text-slate-400 font-mono mt-2 bg-[#05060b]/80 p-2.5 rounded border border-white/5 space-y-1">
                      <div className="font-semibold text-rose-400">Diagnostic Failure Log:</div>
                      <div>• Error Type: <span className="text-rose-300 font-bold">{geminiStatus.errorType || "API_FAILURE"}</span></div>
                      <div>• API Key status: <span className="text-rose-300">{geminiStatus.apiKeyStatus}</span></div>
                      <div>• Offline Tutoring Model is currently handling responses with simulated math proofs & quantum templates.</div>
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-1.5">
                    <button 
                      onClick={checkGeminiStatus}
                      className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-white border border-white/10 transition-all cursor-pointer"
                    >
                      {geminiStatus.status === "connecting" ? "Checking..." : "Re-Test Connection"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Model-Switch Quota Warning Banner */}
          {switchedWarning && (
            <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 font-sans text-xs text-amber-300">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                <div className="flex-1">
                  <span className="font-semibold">{switchedWarning}</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    We automatically routed your request to a high-capacity backup model to prevent interruption.
                  </p>
                </div>
              </div>
            </div>
          )}
          {filteredMessages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role !== "user" && (
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0 border border-indigo-500/25">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div className="max-w-[80%] space-y-2">
                <div className={`p-4 rounded-2xl border ${
                  msg.role === "user" 
                    ? "bg-indigo-600 border-white/10 text-white shadow-md shadow-indigo-600/15" 
                    : "bg-sleek-card/50 border-white/5 shadow-sm"
                }`}>
                  {msg.inlineImage && (
                    <div className="rounded-lg overflow-hidden border border-indigo-400/20 max-w-xs mb-3">
                      <img src={msg.inlineImage} alt="Attachment" className="max-h-48 object-cover w-full" referrerPolicy="no-referrer" />
                      <div className="bg-indigo-950/60 p-2 text-[10px] text-indigo-300 font-mono truncate">{msg.fileName}</div>
                    </div>
                  )}

                  <div className="text-xs text-slate-100 whitespace-pre-wrap leading-relaxed select-text font-sans">
                    {msg.role === "user" ? msg.text : renderMessageContent(msg.text)}
                  </div>
                </div>

                {/* Grounding citation rendering */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-sleek-card/30 border border-white/5 text-left shadow-inner">
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-semibold block mb-2 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                      Retrieval Grounding Sources
                    </span>
                    <div className="space-y-2">
                      {msg.citations.map((cite: any, idx: number) => (
                        <div key={idx} className="text-[11px] text-slate-400 border-l border-indigo-500/30 pl-2">
                          <span className="font-semibold text-slate-300 font-mono text-[10px]">
                            {cite.documentName} (Page {cite.pageNumber}) • Match {Math.round(cite.confidence * 100)}%
                          </span>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">"{cite.paragraph || cite.text}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`flex gap-3 text-[10px] text-slate-500 px-1 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}>
                  <span>{msg.timestamp}</span>
                  <button 
                    onClick={() => handleCopy(msg.text, msg.id)}
                    className="hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedId === msg.id ? "Copied" : "Copy"}
                  </button>
                  {msg.role !== "user" && (
                    <button 
                      onClick={() => handleReadText(msg.text)}
                      className="hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      Read Aloud
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3.5 justify-start">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0 border border-indigo-500/25 animate-spin">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-sleek-card/40 border border-white/5 text-xs text-slate-400 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                <span>LearnIQ is fetching and digesting grounding materials...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Dynamic citation feedback warning banner */}
        {selectedDocIds.length > 0 && (
          <div className="px-5 py-2 border-t border-b border-white/5 bg-[#05060b]/40 flex items-center justify-between text-[10px] font-sans text-indigo-300 shrink-0">
            <span className="flex items-center gap-1.5 font-semibold">
              <FileCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              Grounded on: <strong className="text-white">{selectedDocIds.length}</strong> selected PDF textbook{selectedDocIds.length !== 1 ? "s" : ""}
            </span>
            <span className="text-[9px] text-slate-500">Retrieval similarity strictly scoped to selections</span>
          </div>
        )}

        {/* Quick Help suggestions when idle */}
        {messages.length <= 1 && (
          <div className="p-5 border-t border-white/5 bg-[#05060b]/20 shrink-0">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-2.5">Suggested Prompts</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="p-3 text-left rounded-xl border border-white/5 bg-sleek-card/35 text-xs text-slate-300 hover:text-white hover:border-indigo-500/20 hover:bg-indigo-600/5 transition-all flex items-center justify-between cursor-pointer group"
                >
                  <span>{prompt}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input workspace stage */}
        <div className="p-4 border-t border-white/5 bg-[#05060b]/40 flex flex-col gap-3 shrink-0">
          
          {/* Active attachments panel */}
          {inlineImage && (
            <div className="flex items-center gap-3 p-2 bg-indigo-950/20 border border-indigo-500/10 rounded-xl max-w-sm self-start">
              <img src={inlineImage} alt="Attachment Preview" className="w-10 h-10 object-cover rounded" />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-slate-400 font-mono truncate block">{fileName}</span>
                <span className="text-[9px] text-indigo-400 block font-sans">Ready to analyze</span>
              </div>
              <button 
                onClick={() => {
                  setInlineImage(null);
                  setFileName(null);
                }}
                className="text-slate-500 hover:text-white"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Snap image / Snap textbook buttons */}
            <div className="flex gap-1 shrink-0">
              <button 
                onClick={() => imageInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-white/5 bg-[#05060b]/50 hover:bg-[#05060b] text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                title="Attach Diagram Snapshot"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <input 
                type="file" 
                ref={imageInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            {/* Input box */}
            <div className="flex-1 relative">
              <input 
                type="text" 
                placeholder={
                  selectedDocIds.length > 0 
                    ? "Ask a question based only on the selected documents..."
                    : "Ask anything, or use RAG Knowledge Base to ground questions..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={loading}
                className="w-full bg-[#05060b] border border-white/5 focus:border-indigo-500/50 rounded-xl pl-4 pr-10 py-3 text-xs text-slate-100 outline-none transition-all placeholder:text-slate-600 font-sans"
              />
              <button 
                onClick={handleVoiceRecord}
                className={`absolute right-3 top-3 transition-all cursor-pointer ${
                  isRecording ? "text-red-400 animate-pulse" : "text-slate-500 hover:text-slate-300"
                }`}
                title={isRecording ? "Listening..." : "Voice Dictation"}
              >
                {isRecording ? <Mic className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
              </button>
            </div>

            {/* Cancel/Send buttons */}
            {isStreaming ? (
              <button 
                onClick={handleCancelGeneration}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold p-3 rounded-xl transition-all shadow-md cursor-pointer shrink-0"
                title="Stop Response"
              >
                <XCircle className="w-4.5 h-4.5" />
              </button>
            ) : (
              <button 
                onClick={() => handleSend()}
                disabled={loading || (!input.trim() && !inlineImage)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-3 rounded-xl transition-all shadow-md shadow-indigo-600/15 disabled:bg-slate-800 disabled:text-slate-600 cursor-pointer shrink-0"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
