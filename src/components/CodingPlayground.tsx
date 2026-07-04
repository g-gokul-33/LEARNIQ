import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Terminal, 
  Cpu, 
  Sparkles, 
  RotateCcw, 
  Code2, 
  Copy, 
  Check, 
  Bug, 
  Flame,
  Trash2,
  Download,
  Maximize2,
  Minimize2,
  Activity,
  Layers,
  Info,
  X,
  Upload,
  Sun,
  Moon,
  Type
} from "lucide-react";

type CodeLanguage = "javascript" | "python" | "cpp" | "c" | "java" | "html";

interface RunResult {
  stdout: string;
  stderr: string;
  compileError?: string;
  runtimeError?: string;
  exitCode: number;
  execTime: string;
  memoryUsage: string;
  complexity: string;
  optimizationTips: string;
  debuggingInfo: string;
}

export default function CodingPlayground() {
  const [language, setLanguage] = useState<CodeLanguage>("javascript");
  const [code, setCode] = useState<string>(`// Write your JavaScript code here
const findFactorial = (n) => {
  if (n <= 1) return 1;
  return n * findFactorial(n - 1);
};

console.log(findFactorial(5));`);
  
  const [running, setRunning] = useState(false);
  const [preserveLogs, setPreserveLogs] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  
  // High-fidelity compiler metric states
  const [status, setStatus] = useState<"idle" | "running" | "completed" | "failed">("idle");
  const [execTime, setExecTime] = useState<string>("");
  const [memoryUsage, setMemoryUsage] = useState<string>("");
  const [exitCode, setExitCode] = useState<number | null>(null);

  const [complexity, setComplexity] = useState("Time: $O(1)$, Space: $O(1)$");
  const [optimizationTips, setOptimizationTips] = useState("No optimization analysis active. Click 'Compile & Execute' to run audit.");
  const [debuggingInfo, setDebuggingInfo] = useState("Status: Ready to compile.");
  
  const [copied, setCopied] = useState(false);
  const [logsCopied, setLogsCopied] = useState(false);
  
  // Custom interactive layout states
  const [isMobile, setIsMobile] = useState(false);
  const [splitWidth, setSplitWidth] = useState(50); // percentage for the left panel on desktop
  const [editorTheme, setEditorTheme] = useState<"dark" | "light">("dark");
  const [fontSize, setFontSize] = useState<number>(13);
  const [activeTab, setActiveTab] = useState<"console" | "diagnostics">("console");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-loaded template maps
  const languageTemplates: Record<CodeLanguage, string> = {
    javascript: `// Write your JavaScript code here
const findFactorial = (n) => {
  if (n <= 1) return 1;
  return n * findFactorial(n - 1);
};

console.log(findFactorial(5));`,
    python: `# Write your Python script here
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print(fibonacci(6))`,
    cpp: `// Write your C++ program here
#include <iostream>
using namespace std;

int main() {
    int sum = 0;
    for(int i = 1; i <= 10; i++) {
        sum += i;
    }
    cout << "Sum is " << sum << endl;
    return 0;
}`,
    c: `// Write your C program here
#include <stdio.h>

int main() {
    printf("Hello LearnIQ from C Sandbox!\\n");
    int sum = 0;
    for(int i = 1; i <= 10; i++) {
        sum += i;
    }
    printf("Sum is %d\\n", sum);
    return 0;
}`,
    java: `// Write your Java program here
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello LearnIQ from Java Sandbox!");
        int num = 5;
        System.out.println("Factorial of " + num + " is " + factorial(num));
    }
    
    public static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
}`,
    html: `<!-- Write your HTML template here -->
<div class="card p-5 bg-indigo-950/60 rounded-2xl border border-white/5">
  <h1 class="text-white font-bold text-xl">Hello LearnIQ!</h1>
  <p class="text-indigo-200 mt-2 text-xs">Interactive sandbox compiler environment live.</p>
</div>`
  };

  // Sync mobile checks and resize events
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-scroll terminal logs to bottom when updated
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  const handleLanguageChange = (lang: CodeLanguage) => {
    setLanguage(lang);
    setCode(languageTemplates[lang]);
    if (!preserveLogs) {
      setLogs([]);
      setStatus("idle");
      setExecTime("");
      setMemoryUsage("");
      setExitCode(null);
    }
    setComplexity("Time: $O(1)$, Space: $O(1)$");
    setOptimizationTips("No optimization analysis active. Click 'Compile & Execute' to run audit.");
    setDebuggingInfo("Status: Ready to compile.");
  };

  const handleRun = async () => {
    setRunning(true);
    setStatus("running");
    setActiveTab("console");
    
    const newLogs = [];
    if (!preserveLogs) {
      newLogs.push(`[${new Date().toLocaleTimeString()}] > Initializing sandbox container...`);
      newLogs.push(`[${new Date().toLocaleTimeString()}] > Compiling ${language.toUpperCase()} environment dependencies...`);
    } else {
      newLogs.push(...logs);
      newLogs.push(`\n[${new Date().toLocaleTimeString()}] > Running new execution session...`);
    }
    setLogs(newLogs);

    try {
      const response = await fetch("/api/code/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      if (!response.ok) {
        throw new Error("Sandbox service offline.");
      }

      const data: RunResult = await response.json();
      
      const finishedLogs = [...newLogs];
      finishedLogs.push(`[${new Date().toLocaleTimeString()}] > Execution finished with exit code: ${data.exitCode}`);
      
      if (data.compileError) {
        finishedLogs.push(`\n=== COMPILATION ERROR ===\n${data.compileError}`);
        setStatus("failed");
      } else if (data.runtimeError) {
        finishedLogs.push(`\n=== RUNTIME ERROR ===\n${data.runtimeError}`);
        setStatus("failed");
      } else {
        if (data.stdout) {
          finishedLogs.push(`\n=== STANDARD OUTPUT (stdout) ===\n${data.stdout}`);
        }
        if (data.stderr) {
          finishedLogs.push(`\n=== STANDARD ERROR (stderr) ===\n${data.stderr}`);
        }
        setStatus(data.exitCode === 0 ? "completed" : "failed");
      }

      setLogs(finishedLogs);
      setExecTime(data.execTime);
      setMemoryUsage(data.memoryUsage);
      setExitCode(data.exitCode);
      
      setComplexity(data.complexity || "Complexity Analysis Unavailable");
      setOptimizationTips(data.optimizationTips || "No suggestions flagged.");
      setDebuggingInfo(data.debuggingInfo || "No bugs detected.");
      setRunning(false);

    } catch (err: any) {
      setLogs([
        ...newLogs,
        `\n[${new Date().toLocaleTimeString()}] > CRITICAL FAILURE: Sandbox connection failed or timed out.`,
        `Error details: ${err.message}`
      ]);
      setStatus("failed");
      setRunning(false);
    }
  };

  // Draggable slider mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    if (newWidth > 25 && newWidth < 75) {
      setSplitWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  // Keyboard and autocomplete triggers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    const val = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // Run code shortcut: Ctrl+Enter / Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRun();
      return;
    }

    // Clear logs: Ctrl+L / Cmd+L
    if ((e.ctrlKey || e.metaKey) && e.key === "l") {
      e.preventDefault();
      setLogs([]);
      setStatus("idle");
      return;
    }

    // Download code: Ctrl+S / Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      handleDownloadCode();
      return;
    }

    // Tab spacing override (inserts 4 spaces)
    if (e.key === "Tab") {
      e.preventDefault();
      const newVal = val.substring(0, start) + "    " + val.substring(end);
      setCode(newVal);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }, 0);
      return;
    }

    // Auto indentation on Enter key
    if (e.key === "Enter") {
      e.preventDefault();
      const lines = val.substring(0, start).split("\n");
      const currentLine = lines[lines.length - 1];
      const match = currentLine.match(/^(\s*)/);
      const indent = match ? match[1] : "";
      
      const newVal = val.substring(0, start) + "\n" + indent + val.substring(end);
      setCode(newVal);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length;
      }, 0);
      return;
    }

    // Interactive bracket / quote auto completion
    const pairs: Record<string, string> = {
      "(": ")",
      "[": "]",
      "{": "}",
      '"': '"',
      "'": "'",
      "`": "`",
    };

    const closingChars = new Set([")", "]", "}", '"', "'", "`"]);

    // Professional bypass: If typing a closing character that is already there at the cursor, just skip it!
    if (closingChars.has(e.key) && start === end && val[start] === e.key) {
      e.preventDefault();
      textarea.selectionStart = textarea.selectionEnd = start + 1;
      return;
    }

    // Backspace auto-delete matching pair
    if (e.key === "Backspace" && start === end && start > 0) {
      const charBefore = val[start - 1];
      const charAfter = val[start];
      const matchingPair = pairs[charBefore];
      if (matchingPair && matchingPair === charAfter) {
        e.preventDefault();
        const newVal = val.substring(0, start - 1) + val.substring(start + 1);
        setCode(newVal);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start - 1;
        }, 0);
        return;
      }
    }

    if (pairs[e.key] !== undefined) {
      e.preventDefault();
      const closing = pairs[e.key];
      if (start !== end) {
        // Wrap selection
        const newVal = val.substring(0, start) + e.key + val.substring(start, end) + closing + val.substring(end);
        setCode(newVal);
        setTimeout(() => {
          textarea.selectionStart = start + 1;
          textarea.selectionEnd = end + 1;
        }, 0);
      } else {
        // Insert pair
        const newVal = val.substring(0, start) + e.key + closing + val.substring(end);
        setCode(newVal);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        }, 0);
      }
    }
  };

  // Scroll synchronization for custom line numbers
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = target.scrollTop;
    }
    if (highlightRef.current) {
      highlightRef.current.scrollTop = target.scrollTop;
      highlightRef.current.scrollLeft = target.scrollLeft;
    }
  };

  // File Upload Code Reader
  const handleUploadCode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCode(content || "");
      
      // Language auto-detection from file extension
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext === "js") setLanguage("javascript");
      else if (ext === "py") setLanguage("python");
      else if (ext === "cpp" || ext === "cc") setLanguage("cpp");
      else if (ext === "c") setLanguage("c");
      else if (ext === "java") setLanguage("java");
      else if (ext === "html") setLanguage("html");
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // File Download Generator
  const handleDownloadCode = () => {
    const extMap: Record<CodeLanguage, string> = {
      javascript: "js",
      python: "py",
      cpp: "cpp",
      c: "c",
      java: "java",
      html: "html",
    };
    const filename = `learniq_playground.${extMap[language]}`;
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(logs.join("\n"));
    setLogsCopied(true);
    setTimeout(() => setLogsCopied(false), 2000);
  };

  const handleDownloadLogs = () => {
    const file = new Blob([logs.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(file);
    const element = document.createElement("a");
    element.href = url;
    element.download = `playground_stdout_${language}_${Date.now()}.txt`;
    element.click();
    URL.revokeObjectURL(url);
  };

  // Live syntax highligher parser
  const highlightCode = (text: string, lang: string): string => {
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const isDark = editorTheme === "dark";

    // Theme based color definitions
    const kwClass = isDark ? "text-indigo-400 font-semibold" : "text-blue-600 font-semibold";
    const strClass = isDark ? "text-emerald-400" : "text-green-600";
    const numClass = isDark ? "text-amber-400 font-medium" : "text-amber-600 font-medium";
    const commentClass = isDark ? "text-slate-500 italic" : "text-slate-400 italic";
    const fnClass = isDark ? "text-pink-400 font-medium" : "text-purple-600 font-medium";

    if (lang === "html") {
      const htmlRegex = /(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?[a-zA-Z0-9:-]+)|(\s[a-zA-Z0-9:-]+=)|("[^"]*")/g;
      return html.replace(htmlRegex, (match, g1, g2, g3, g4) => {
        if (g1) return `<span class="${commentClass}">${match}</span>`;
        if (g2) return `<span class="${kwClass}">${match}</span>`;
        if (g3) return `<span class="${fnClass}">${match}</span>`;
        if (g4) return `<span class="${strClass}">${match}</span>`;
        return match;
      });
    }

    const keywordPatterns: Record<string, string> = {
      javascript: "const|let|var|function|return|if|else|for|while|do|class|import|export|new|typeof|await|async|try|catch|finally|throw|default|switch|case|break|continue|in|of|instanceof",
      python: "def|return|if|elif|else|for|while|try|except|finally|import|from|as|class|in|not|and|or|is|lambda|with|global|nonlocal|pass|break|continue",
      cpp: "int|double|float|char|void|bool|class|struct|public|private|protected|return|if|else|for|while|do|switch|case|break|continue|new|delete|namespace|using|std|include|const|static",
      c: "int|double|float|char|void|long|short|unsigned|signed|struct|union|return|if|else|for|while|do|switch|case|break|continue|const|static|typedef|sizeof",
      java: "public|private|protected|class|interface|enum|extends|implements|return|if|else|for|while|do|switch|case|break|continue|new|this|super|void|int|double|float|char|boolean|static|final|package|import|try|catch|finally"
    };

    const kwPatternStr = keywordPatterns[lang] || "return|if|else|for|while";

    const combinedRegex = new RegExp(
      `(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|#[^\\n]*)|` + // g1: comments
      `("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|` + // g2: strings
      `(\\b\\d+\\b)|` + // g3: numbers
      `(\\b[a-zA-Z_][a-zA-Z0-9_]*(?=\\s*\\())|` + // g4: functions
      `\\b(${kwPatternStr})\\b`, // g5: keywords
      "g"
    );

    return html.replace(combinedRegex, (match, g1, g2, g3, g4, g5) => {
      if (g1) return `<span class="${commentClass}">${match}</span>`;
      if (g2) return `<span class="${strClass}">${match}</span>`;
      if (g3) return `<span class="${numClass}">${match}</span>`;
      if (g4) return `<span class="${fnClass}">${match}</span>`;
      if (g5) return `<span class="${kwClass}">${match}</span>`;
      return match;
    });
  };

  return (
    <div 
      id="coding-playground-root" 
      className={`relative flex flex-col gap-4 ${
        isFullscreen ? "fixed inset-0 z-50 p-6 bg-[#030408] h-screen" : "h-auto md:h-[calc(100vh-12rem)] md:min-h-[550px]"
      }`}
    >
      
      {/* 1. Global Toolbar */}
      <div className="flex px-5 py-3.5 border border-white/5 bg-[#05060b]/40 sleek-glass rounded-2xl items-center justify-between gap-4 flex-wrap shadow-sm">
        <div className="flex items-center gap-3">
          <Code2 className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Interactive Workspace</h2>
            <p className="text-[10px] text-slate-500 font-sans hidden sm:block">Build, execute, and analyze algorithms safely</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Language selection toggles */}
          <div className="flex bg-[#05060b] p-0.5 rounded-xl border border-white/5 gap-0.5 font-mono text-[10px]">
            {(["javascript", "python", "cpp", "c", "java", "html"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => handleLanguageChange(lang)}
                className={`px-2.5 py-1.5 rounded-lg capitalize font-semibold transition-all cursor-pointer shrink-0 ${
                  language === lang ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {lang === "cpp" ? "C++" : lang === "c" ? "C" : lang}
              </button>
            ))}
          </div>

          <div className="h-5 w-[1px] bg-white/10 mx-1 hidden md:block"></div>

          {/* Upload, Download, Compile Buttons */}
          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl border border-white/5 bg-[#05060b]/50 hover:bg-[#05060b] text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              title="Upload Local File"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleUploadCode} 
              className="hidden" 
              accept=".js,.py,.cpp,.cc,.c,.java,.html"
            />

            <button 
              onClick={handleDownloadCode}
              className="p-2 rounded-xl border border-white/5 bg-[#05060b]/50 hover:bg-[#05060b] text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              title="Download Code File"
            >
              <Download className="w-4 h-4" />
            </button>

            <button 
              onClick={handleRun}
              disabled={running}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 transition-all ml-1"
            >
              <Play className="w-3.5 h-3.5" />
              {running ? "Compiling..." : "Compile & Run"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Side-by-Side Split Workspace Layout */}
      <div 
        ref={containerRef} 
        className="flex-1 flex flex-col md:flex-row min-h-0 border border-white/5 rounded-3xl overflow-hidden bg-sleek-card/30 sleek-glass relative shadow-inner"
      >
        
        {/* Left Side: Code Editor Panel */}
        <div 
          style={{ width: isMobile ? "100%" : `${splitWidth}%` }}
          className="flex flex-col h-[380px] md:h-full border-b md:border-b-0 md:border-r border-white/5 bg-[#05060b]/35 relative"
        >
          {/* Mini Editor Toolbar */}
          <div className="px-5 py-2.5 border-b border-white/5 bg-[#05060b]/60 flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Editor Workspace</span>
            
            {/* Editor Customizer Buttons */}
            <div className="flex items-center gap-3">
              {/* Theme Selector */}
              <button 
                onClick={() => setEditorTheme(prev => prev === "dark" ? "light" : "dark")}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-slate-200 cursor-pointer"
                title="Toggle Theme"
              >
                {editorTheme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
              </button>

              {/* Font Size Adjuster */}
              <div className="flex items-center gap-1 bg-[#05060b] px-2 py-0.5 rounded border border-white/5 text-[10px] text-slate-400 font-mono">
                <Type className="w-3 h-3 text-slate-500" />
                <button onClick={() => setFontSize(f => Math.max(f - 1, 12))} className="hover:text-white font-bold px-1 select-none cursor-pointer">-</button>
                <span>{fontSize}px</span>
                <button onClick={() => setFontSize(f => Math.min(f + 1, 20))} className="hover:text-white font-bold px-1 select-none cursor-pointer">+</button>
              </div>

              {/* Copy code button */}
              <button 
                onClick={handleCopyCode}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-slate-200 cursor-pointer"
                title="Copy Editor Code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Scrolling synced editor canvas */}
          <div 
            onClick={() => textareaRef.current?.focus()}
            className="flex-1 relative font-mono overflow-hidden cursor-text"
          >
            {/* Real-time styled mock line numbers */}
            <div 
              ref={lineNumbersRef}
              className={`absolute left-0 top-0 bottom-0 w-11 select-none text-right pr-2.5 py-4 flex flex-col gap-0 border-r overflow-hidden ${
                editorTheme === "dark" ? "bg-[#030408]/60 border-white/5 text-slate-600" : "bg-slate-100/60 border-slate-200 text-slate-400"
              }`}
            >
              {Array.from({ length: Math.max(code.split("\n").length, 1) }, (_, i) => i + 1).map((n) => (
                <span 
                  key={n} 
                  style={{ fontSize: `${fontSize}px`, lineHeight: "1.6", height: `${fontSize * 1.6}px` }}
                >
                  {n}
                </span>
              ))}
            </div>

            {/* Editing space */}
            <div 
              onClick={(e) => {
                e.stopPropagation();
                textareaRef.current?.focus();
              }}
              className="absolute left-11 right-0 top-0 bottom-0"
            >
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onScroll={handleScroll}
                onKeyDown={handleKeyDown}
                className={`absolute inset-0 w-full h-full p-4 font-mono outline-none resize-none overflow-y-auto leading-relaxed z-10 bg-transparent whitespace-pre leading-[1.6] ${
                  editorTheme === "dark" 
                    ? "text-transparent caret-indigo-400 selection:bg-indigo-500/30" 
                    : "text-transparent caret-black selection:bg-blue-200"
                }`}
                style={{ 
                  fontSize: `${fontSize}px`,
                  tabSize: 4,
                  lineHeight: "1.6",
                }}
                spellCheck={false}
              />
              <pre
                ref={highlightRef}
                className={`absolute inset-0 w-full h-full p-4 font-mono pointer-events-none overflow-auto whitespace-pre leading-[1.6] ${
                  editorTheme === "dark" ? "bg-[#030408] text-slate-100" : "bg-white text-slate-800"
                }`}
                style={{ 
                  fontSize: `${fontSize}px`,
                  lineHeight: "1.6",
                }}
                dangerouslySetInnerHTML={{ __html: highlightCode(code, language) }}
              />
            </div>
          </div>
        </div>

        {/* Draggable vertical divider (Desktop only) */}
        <div 
          onMouseDown={handleMouseDown}
          className="hidden md:flex w-1.5 hover:w-2 bg-indigo-500/10 hover:bg-indigo-500/40 cursor-col-resize transition-all items-center justify-center z-20 relative"
          title="Drag to resize compiler split workspace"
        >
          <div className="w-[1px] h-10 bg-white/10 hover:bg-white/40"></div>
        </div>

        {/* Right Side: Tabbed Output Panel & Diagnostics Console */}
        <div 
          style={{ width: isMobile ? "100%" : `${100 - splitWidth}%` }}
          className="flex flex-col h-[280px] md:h-full bg-[#030408]/60 relative"
        >
          {/* Tab Selector Buttons */}
          <div className="px-5 py-2.5 border-b border-white/5 bg-[#05060b]/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex bg-[#05060b] p-0.5 rounded-lg border border-white/5 gap-0.5 font-mono text-[10px]">
              <button
                onClick={() => setActiveTab("console")}
                className={`px-3 py-1.5 rounded-md capitalize font-semibold transition-all cursor-pointer ${
                  activeTab === "console" ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/25" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Console Output
              </button>
              <button
                onClick={() => setActiveTab("diagnostics")}
                className={`px-3 py-1.5 rounded-md capitalize font-semibold transition-all cursor-pointer ${
                  activeTab === "diagnostics" ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/25" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                AI Diagnostics
              </button>
            </div>

            {/* Console Toolbar Controls */}
            <div className="flex items-center gap-1.5">
              {status !== "idle" && (
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wider uppercase ${
                  status === "running" ? "bg-amber-500/10 text-amber-500 animate-pulse" :
                  status === "completed" ? "bg-emerald-500/10 text-emerald-400" :
                  "bg-rose-500/10 text-rose-400"
                }`}>
                  ● {status}
                </span>
              )}

              {/* Log Preservation Option */}
              <label className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500 select-none cursor-pointer hover:text-slate-300 mr-1">
                <input 
                  type="checkbox" 
                  checked={preserveLogs} 
                  onChange={(e) => setPreserveLogs(e.target.checked)}
                  className="rounded bg-[#05060b] border-white/5 text-indigo-600 focus:ring-0 focus:ring-offset-0 w-3 h-3 cursor-pointer"
                />
                Preserve Logs
              </label>

              <div className="h-4 w-[1px] bg-white/10 mx-1"></div>

              {/* Utility actions */}
              <button
                onClick={handleCopyLogs}
                disabled={logs.length === 0}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-slate-200 transition-all cursor-pointer disabled:opacity-50"
                title="Copy Console Logs"
              >
                {logsCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
              
              <button
                onClick={handleDownloadLogs}
                disabled={logs.length === 0}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-slate-200 transition-all cursor-pointer disabled:opacity-50"
                title="Download Logs"
              >
                <Download className="w-3 h-3" />
              </button>

              <button
                onClick={() => {
                  setLogs([]);
                  setStatus("idle");
                  setExecTime("");
                  setMemoryUsage("");
                  setExitCode(null);
                }}
                disabled={logs.length === 0}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-rose-400 transition-all cursor-pointer disabled:opacity-50"
                title="Clear Output Console"
              >
                <Trash2 className="w-3 h-3" />
              </button>

              <button
                onClick={() => setIsFullscreen(f => !f)}
                className="p-1 rounded bg-[#05060b] border border-white/5 text-slate-400 hover:text-slate-200 transition-all cursor-pointer ml-1"
                title="Toggle Fullscreen Workspace"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Tab Viewport contents */}
          <div className="flex-1 overflow-y-auto select-text">
            {activeTab === "console" ? (
              <div 
                ref={terminalRef}
                className="p-5 font-mono text-[11px] leading-relaxed overflow-y-auto bg-[#030408]/45 text-slate-300 h-full scroll-smooth"
              >
                {logs.length > 0 ? (
                  <div className="space-y-1.5">
                    {/* Diagnostic Metrics Quick Bar */}
                    {(execTime || memoryUsage || exitCode !== null) && (
                      <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400 bg-[#05060b] px-3 py-1.5 rounded-xl border border-white/5 mb-3">
                        {execTime && (
                          <span className="flex items-center gap-1">
                            <Activity className="w-3.5 h-3.5 text-indigo-400" />
                            Time: <strong className="text-slate-200">{execTime}</strong>
                          </span>
                        )}
                        {memoryUsage && (
                          <span className="flex items-center gap-1 border-l border-white/10 pl-2.5">
                            <Layers className="w-3.5 h-3.5 text-purple-400" />
                            Memory: <strong className="text-slate-200">{memoryUsage}</strong>
                          </span>
                        )}
                        {exitCode !== null && (
                          <span className="flex items-center gap-1 border-l border-white/10 pl-2.5">
                            <Info className="w-3.5 h-3.5 text-slate-400" />
                            Exit: <strong className={exitCode === 0 ? "text-emerald-400" : "text-rose-400"}>{exitCode}</strong>
                          </span>
                        )}
                      </div>
                    )}

                    {logs.map((log, idx) => {
                      let colorClass = "text-slate-300";
                      if (log.startsWith("===") || log.includes("RUNNING") || log.includes("running")) {
                        colorClass = "text-indigo-400 font-semibold border-b border-white/5 pb-1 block mt-2";
                      } else if (log.toLowerCase().includes("error") || log.toLowerCase().includes("failed") || log.toLowerCase().includes("critical")) {
                        colorClass = "text-rose-400 font-semibold bg-rose-500/5 p-2 rounded border border-rose-500/10 block my-1 whitespace-pre-wrap";
                      } else if (log.toLowerCase().includes("success") || log.toLowerCase().includes("finished with exit code: 0")) {
                        colorClass = "text-emerald-400 font-semibold";
                      } else if (log.startsWith("[")) {
                        colorClass = "text-slate-500 text-[10px]";
                      }
                      
                      return (
                        <pre key={idx} className={`${colorClass} whitespace-pre-wrap font-mono`}>
                          {log}
                        </pre>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center h-full py-10 text-slate-600">
                    <Terminal className="w-10 h-10 text-slate-800 mb-2" />
                    <p className="text-xs font-semibold font-mono">Terminal Console Idle</p>
                    <p className="text-[10px] text-slate-700 mt-1 max-w-xs font-sans">Modify your program parameters, then select Run above to process output streams.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-5 space-y-4 h-full overflow-y-auto">
                {/* Big O Complexity analysis card */}
                <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/30">
                  <h3 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    Complexity Index
                  </h3>
                  <div className="p-3 rounded-lg bg-[#05060b] border border-white/5 text-center text-xs font-mono">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1 font-sans">Asymptotic Time & Space bounds</span>
                    <span className="text-indigo-400 font-bold">{complexity}</span>
                  </div>
                </div>

                {/* Compiler Debugger Log */}
                <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/30">
                  <h3 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Bug className="w-4 h-4 text-purple-400" />
                    Debugger Diagnostics
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed bg-[#05060b] p-3 rounded-lg border border-white/5 font-mono select-text min-h-12">
                    {debuggingInfo}
                  </p>
                </div>

                {/* AI Suggestions tips */}
                <div className="p-4 rounded-xl border border-white/5 bg-sleek-card/30">
                  <h3 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-pink-400" />
                    AI Optimization Advice
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-sans bg-[#05060b]/40 p-3.5 rounded-lg border border-white/5 select-text">
                    {optimizationTips}
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
