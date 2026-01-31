import { useState, useEffect } from "react";
import {
  obfuscate,
  type ObfuscationOptions,
  type ObfuscationResult,
} from "@/utils/obfuscator";

interface HistoryItem {
  id: string;
  timestamp: number;
  name: string;
  code: string;
}

export default function Index() {
  const [inputCode, setInputCode] = useState("");
  const [result, setResult] = useState<ObfuscationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"code" | "stats" | "strings">(
    "code",
  );
  const [mobileSubTab, setMobileSubTab] = useState<"input" | "output">("input");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [options, setOptions] = useState<ObfuscationOptions>({
    minify: true,
    vm: false,
    numbers: true,
    numberCombine: false,
    nonsenseNumbers: false,
    booleans: true,
    functions: true,
    tableLookup: false,
    glookup: false,
    anonymdecls: true,
    globalsToLocals: true,
    callReturn: false,
    argToVararg: false,
    embedRuntime: false,
  });

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nova_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history:", e);
      }
    }
  }, []);

  const saveToHistory = (code: string) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      name: `Obfuscate ${new Date().toLocaleTimeString()}`,
      code,
    };
    const updated = [newItem, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem("nova_history", JSON.stringify(updated));
  };

  const handleObfuscate = async () => {
    if (!inputCode.trim()) {
      setError("Please enter Lua code to obfuscate");
      return;
    }

    setLoading(true);
    setError(null);
    setIsSidebarOpen(false);

    // Simulate processing
    setTimeout(() => {
      try {
        const obfResult = obfuscate(inputCode, options);
        setResult(obfResult);
        saveToHistory(inputCode);
        setActiveTab("code");
        setMobileSubTab("output");
      } catch (err: any) {
        setError("Failed to obfuscate code. Please check your Lua syntax.");
        console.error("Obfuscation error:", err);
      } finally {
        setLoading(false);
      }
    }, 400);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {
      setError("Failed to copy to clipboard");
    });
  };

  const toggleOption = (key: keyof ObfuscationOptions) => {
    setOptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInputCode(content);
      setError(null);
    };
    reader.onerror = () => {
      setError("Failed to read file");
    };
    reader.readAsText(file);
  };

  const clearInput = () => {
    setInputCode("");
    setError(null);
  };

  const clearOutput = () => {
    setResult(null);
  };

  const downloadFile = () => {
    if (!result?.obfuscatedCode) return;

    const element = document.createElement("a");
    const file = new Blob([result.obfuscatedCode], {
      type: "text/plain;charset=utf-8",
    });
    element.href = URL.createObjectURL(file);
    element.download = "obfuscated.lua";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-zinc-300 overflow-hidden relative">
      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 w-64 border-r border-zinc-800 bg-[#0a0a0a] z-50 transition-transform duration-300 transform
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        md:relative md:translate-x-0 flex flex-col p-4 space-y-6 overflow-y-auto
      `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center font-bold text-white text-sm">
              N
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              NovaLua
            </h1>
          </div>
          <button
            className="md:hidden text-zinc-500 hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Obfuscation Options */}
        <div className="space-y-3 border-b border-zinc-800 pb-4">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Features
          </label>
          <div className="space-y-2 text-sm max-h-64 overflow-y-auto">
            {[
              { key: "minify" as const, label: "Minify" },
              { key: "vm" as const, label: "VM" },
              { key: "numbers" as const, label: "Numbers" },
              { key: "numberCombine" as const, label: "Number Combine" },
              { key: "nonsenseNumbers" as const, label: "Nonsense Numbers" },
              { key: "booleans" as const, label: "Booleans" },
              { key: "functions" as const, label: "Functions" },
              { key: "tableLookup" as const, label: "Table Lookup" },
              { key: "glookup" as const, label: "GLookup" },
              { key: "anonymdecls" as const, label: "Anonym Decls" },
              { key: "globalsToLocals" as const, label: "Globals to Locals" },
              { key: "callReturn" as const, label: "Call/Return" },
              { key: "argToVararg" as const, label: "Arg to Vararg" },
              { key: "embedRuntime" as const, label: "Embed Runtime" },
            ].map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center space-x-2 cursor-pointer hover:bg-zinc-900/50 px-2 py-1 rounded transition"
              >
                <input
                  type="checkbox"
                  checked={options[key]}
                  onChange={() => toggleOption(key)}
                  className="w-3 h-3 rounded border-zinc-600 accent-blue-500"
                />
                <span className="text-xs text-zinc-300">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-zinc-800 text-[10px] text-zinc-500 leading-tight shrink-0">
          <p>Offline-capable static obfuscation.</p>
          <p className="mt-1">Lua 5.1 / Luau</p>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header Toolbar */}
        <header className="h-14 md:h-16 border-b border-zinc-800 flex items-center justify-between px-4 md:px-6 bg-[#0a0a0a] shrink-0">
          <div className="flex items-center space-x-2 md:space-x-4 min-w-0">
            <button
              className="md:hidden text-zinc-400 hover:text-white p-1 shrink-0"
              onClick={() => setIsSidebarOpen(true)}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              </svg>
            </button>

            <nav className="flex space-x-1 md:space-x-4">
              {[
                { id: "code", label: "Code" },
                { id: "stats", label: "Stats" },
                { id: "strings", label: "Strings" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-2 md:px-3 py-1 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? "text-zinc-100 border-b-2 border-zinc-200"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <button
            onClick={handleObfuscate}
            disabled={loading || !inputCode.trim()}
            className="bg-white hover:bg-zinc-100 disabled:bg-zinc-800 disabled:text-zinc-600 text-black px-4 md:px-6 py-1.5 md:py-2 rounded-lg font-bold text-xs md:text-sm transition-all shrink-0 ml-2"
          >
            {loading ? "..." : "Run"}
          </button>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {error && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30 bg-red-900/80 border border-red-700 text-red-100 px-4 py-2 rounded-md text-xs shadow-xl">
              {error}
            </div>
          )}

          {activeTab === "code" && (
            <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-800 overflow-hidden">
              {/* Mobile Sub-Tab Switcher */}
              <div className="flex md:hidden bg-zinc-900/50 p-1 shrink-0 border-b border-zinc-800">
                <button
                  className={`flex-1 py-2 text-xs font-bold rounded transition ${
                    mobileSubTab === "input"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500"
                  }`}
                  onClick={() => setMobileSubTab("input")}
                >
                  INPUT
                </button>
                <button
                  className={`flex-1 py-2 text-xs font-bold rounded transition ${
                    mobileSubTab === "output"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500"
                  }`}
                  onClick={() => setMobileSubTab("output")}
                >
                  OBFUSCATED
                </button>
              </div>

              {/* Input Section */}
              <div
                className={`
                flex-1 flex flex-col relative group overflow-hidden
                ${mobileSubTab === "output" ? "hidden md:flex" : "flex"}
              `}
              >
                <div className="hidden md:block absolute top-2 left-4 text-[10px] text-zinc-600 uppercase font-bold tracking-widest z-10 pointer-events-none">
                  Input
                </div>
                <div className="absolute top-2 right-4 flex gap-2 z-10">
                  <label className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-zinc-700 hover:text-white cursor-pointer transition">
                    UPLOAD
                    <input
                      type="file"
                      accept=".lua,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={clearInput}
                    className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-zinc-700 hover:text-white transition"
                  >
                    CLEAR
                  </button>
                </div>
                <textarea
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Paste Lua code here..."
                  className="flex-1 bg-transparent p-4 md:p-10 md:pt-12 mono text-xs md:text-sm outline-none resize-none text-zinc-300 placeholder:text-zinc-800 scroll-smooth w-full"
                  spellCheck={false}
                />
              </div>

              {/* Output Section */}
              <div
                className={`
                flex-1 flex flex-col relative bg-zinc-950/30 group overflow-hidden
                ${mobileSubTab === "input" ? "hidden md:flex" : "flex"}
              `}
              >
                <div className="hidden md:block absolute top-2 left-4 text-[10px] text-zinc-600 uppercase font-bold tracking-widest z-10 pointer-events-none">
                  Obfuscated
                </div>
                {result?.obfuscatedCode && (
                  <div className="absolute top-2 right-4 flex gap-2 z-10">
                    <button
                      onClick={() => copyToClipboard(result.obfuscatedCode)}
                      className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-zinc-700 hover:text-white transition"
                    >
                      COPY
                    </button>
                    <button
                      onClick={downloadFile}
                      className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-zinc-700 hover:text-white transition"
                    >
                      DOWNLOAD
                    </button>
                    <button
                      onClick={clearOutput}
                      className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-zinc-700 hover:text-white transition"
                    >
                      CLEAR
                    </button>
                  </div>
                )}
                <div className="flex-1 overflow-auto p-4 md:p-10 md:pt-12 relative">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-4">
                      <div className="w-6 h-6 md:w-8 md:h-8 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : result ? (
                    <pre className="mono text-xs md:text-sm text-zinc-100 whitespace-pre leading-relaxed min-w-full">
                      {result.obfuscatedCode}
                    </pre>
                  ) : (
                    <div className="flex items-center justify-center h-full text-zinc-700 italic text-xs md:text-sm text-center px-4">
                      Obfuscated code appears here after running.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "stats" && (
            <div className="flex-1 p-4 md:p-8 bg-[#0d0d0d] overflow-y-auto">
              <h2 className="text-lg md:text-xl font-bold mb-4 md:mb-6 text-white border-b border-zinc-800 pb-2">
                Processing Stats
              </h2>
              {result ? (
                <div className="space-y-4 md:space-y-6 max-w-2xl">
                  <div className="bg-zinc-900 p-4 md:p-6 rounded-lg border border-zinc-800 shadow-sm">
                    <p className="text-zinc-400 text-xs md:text-sm whitespace-pre-wrap font-mono leading-relaxed">
                      {result.analysis}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                    <div className="bg-zinc-900/50 p-4 rounded border border-zinc-800">
                      <div className="text-[10px] text-zinc-500 uppercase font-bold mb-1">
                        Original
                      </div>
                      <div className="text-base md:text-lg font-mono text-zinc-100">
                        {result.statistics.originalSize}
                      </div>
                      <div className="text-[9px] text-zinc-600">bytes</div>
                    </div>
                    <div className="bg-zinc-900/50 p-4 rounded border border-zinc-800">
                      <div className="text-[10px] text-zinc-500 uppercase font-bold mb-1">
                        Obfuscated
                      </div>
                      <div className="text-base md:text-lg font-mono text-zinc-100">
                        {result.statistics.obfuscatedSize}
                      </div>
                      <div className="text-[9px] text-zinc-600">bytes</div>
                    </div>
                    <div className="bg-zinc-900/50 p-4 rounded border border-zinc-800">
                      <div className="text-[10px] text-zinc-500 uppercase font-bold mb-1">
                        Compression
                      </div>
                      <div className="text-base md:text-lg font-mono text-zinc-100">
                        {result.statistics.compressionRatio}%
                      </div>
                      <div className="text-[9px] text-zinc-600">ratio</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
                  No obfuscation performed yet.
                </div>
              )}
            </div>
          )}

          {activeTab === "strings" && (
            <div className="flex-1 p-4 md:p-8 bg-[#0d0d0d] overflow-y-auto">
              <h2 className="text-lg md:text-xl font-bold mb-4 md:mb-6 text-white border-b border-zinc-800 pb-2">
                String References
              </h2>
              {result?.obfuscatedCode ? (
                <div className="max-w-2xl">
                  <p className="text-xs text-zinc-500 mb-4">
                    Extracted string literals from obfuscated code:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3">
                    {Array.from(
                      new Set(result.obfuscatedCode.match(/"[^"]*"/g) || []),
                    )
                      .slice(0, 20)
                      .map((str, idx) => (
                        <div
                          key={idx}
                          className="bg-zinc-900 border border-zinc-800 p-2 px-3 rounded flex items-center justify-between group min-w-0"
                        >
                          <code className="text-zinc-300 text-[10px] md:text-[11px] truncate mr-2 font-mono">
                            {str}
                          </code>
                          <button
                            onClick={() => copyToClipboard(str)}
                            className="text-[10px] text-zinc-500 hover:text-white shrink-0 transition"
                          >
                            COPY
                          </button>
                        </div>
                      ))}
                  </div>
                  {!result.obfuscatedCode.match(/"[^"]*"/g) && (
                    <p className="text-xs text-zinc-500 italic">
                      No string literals found.
                    </p>
                  )}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
                  No strings extracted yet.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="h-8 border-t border-zinc-800 bg-[#070707] px-4 flex items-center justify-between shrink-0">
          <div className="text-[9px] md:text-[10px] text-zinc-600 truncate">
            Ready • Local Analysis
          </div>
          <div className="flex space-x-2 md:space-x-4 text-[9px] md:text-[10px] text-zinc-600 shrink-0">
            <span className="hidden sm:inline">v1.1.0-obfuscator</span>
            <span>Lua 5.1 / Luau</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
