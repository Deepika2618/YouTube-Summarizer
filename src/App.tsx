import { useState } from "react";
import { Youtube, Loader2, Send, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";

export default function App() {
  const [youtubeLink, setYoutubeLink] = useState("");
  const [model, setModel] = useState("gemini-3-flash-preview");
  const [additionalPrompt, setAdditionalPrompt] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeLink) return;

    setIsLoading(true);
    setError("");
    setSummary("");

    try {
      // Initialize Gemini directly in the frontend
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `Summarize this YouTube video: ${youtubeLink}. ${additionalPrompt || ""}`;
      
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          tools: [{ urlContext: {} }],
        },
      });

      if (!response.text) {
        throw new Error("No summary generated. Please check the YouTube link.");
      }

      setSummary(response.text);
    } catch (err: any) {
      console.error("Summarization error:", err);
      // Handle specific "API key not valid" error with a helpful message
      if (err.message?.includes("API key not valid")) {
        setError("API Key Error: Please ensure your Gemini API key is correctly configured in the AI Studio Secrets panel.");
      } else {
        setError(err.message || "Failed to generate summary. Make sure the YouTube link is valid and public.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] font-sans selection:bg-indigo-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-red-600 p-1.5 rounded-lg">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">TubeSum</h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>Gemini Powered</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12">
          {/* Left Column: Form */}
          <section className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Summarize any video in seconds.
              </h2>
              <p className="text-slate-500 text-lg">
                Paste a YouTube link and get a concise summary of the key takeaways.
              </p>
            </div>

            <form onSubmit={handleSummarize} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  YouTube Link
                </label>
                <div className="relative">
                  <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={youtubeLink}
                    onChange={(e) => setYoutubeLink(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all shadow-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  AI Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm appearance-none cursor-pointer"
                >
                  <option value="gemini-3-flash-preview">Gemini 3 Flash (Fast)</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Detailed)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  Additional Prompt (Optional)
                </label>
                <textarea
                  value={additionalPrompt}
                  onChange={(e) => setAdditionalPrompt(e.target.value)}
                  placeholder="e.g. Explain like I'm five, focus on technical details, etc."
                  className="w-full px-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm min-h-[120px] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-200 active:scale-[0.98]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing Video...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Generate Summary</span>
                  </>
                )}
              </button>
            </form>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium"
              >
                {error}
              </motion.div>
            )}
          </section>

          {/* Right Column: Result */}
          <section className="relative min-h-[400px]">
            <AnimatePresence mode="wait">
              {!summary && !isLoading ? (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-white/50"
                >
                  <div className="bg-slate-100 p-4 rounded-full mb-4">
                    <Sparkles className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">No summary yet</h3>
                  <p className="text-slate-500 max-w-[280px]">
                    Enter a YouTube link and click generate to see the magic happen.
                  </p>
                </motion.div>
              ) : isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center space-y-6"
                >
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-600" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xl font-bold text-slate-900">AI is watching...</p>
                    <p className="text-slate-500">This usually takes 10-20 seconds</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 h-full overflow-auto"
                >
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
                    <h3 className="text-xl font-bold text-slate-900">Summary</h3>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(summary);
                      }}
                      className="text-xs font-bold uppercase tracking-widest text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      Copy Text
                    </button>
                  </div>
                  <div className="prose prose-slate max-w-none prose-headings:font-bold prose-p:leading-relaxed prose-li:my-1">
                    <ReactMarkdown>{summary}</ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-slate-200 mt-12 text-center">
        <p className="text-slate-400 text-sm">
          Built with Gemini 3 & React. For educational purposes.
        </p>
      </footer>
    </div>
  );
}
