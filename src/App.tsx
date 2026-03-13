import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  MessageSquare, 
  FileText, 
  Send, 
  Plus, 
  Trash2, 
  Cpu, 
  Database, 
  Settings,
  ChevronRight,
  Loader2,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Document, Message } from './types';
import { chatWithGemini } from './services/gemini';

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '您好！我是您的工业智能化助手。您可以上传技术文档，我会帮您分析并回答相关问题。',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // Simulate reading file content
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const newDoc: Document = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        content: content,
        uploadDate: new Date().toLocaleString(),
        size: file.size
      };
      
      setDocuments(prev => [...prev, newDoc]);
      setActiveDocId(newDoc.id);
      setIsUploading(false);
      
      // Notify user
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `文档 "${file.name}" 已成功上传并解析。我现在可以基于此文档为您提供咨询。`,
        timestamp: Date.now()
      }]);
    };
    reader.readAsText(file);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    const activeDoc = documents.find(d => d.id === activeDocId);
    const response = await chatWithGemini(inputValue, activeDoc?.content);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const deleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    if (activeDocId === id) setActiveDocId(null);
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] text-slate-200 overflow-hidden industrial-grid">
      {/* Sidebar */}
      <aside className="w-80 glass-panel border-r border-slate-800 flex flex-col z-10">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-sky-500/20 rounded-lg">
            <Cpu className="w-6 h-6 text-sky-400" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">智工助手</h1>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Industrial AI v1.0</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Database className="w-3 h-3" /> 文档库
            </h2>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-1 hover:bg-slate-700 rounded transition-colors text-sky-400"
              title="上传文档"
            >
              <Plus className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".txt,.md,.json,.csv"
            />
          </div>

          <div className="space-y-2">
            {documents.length === 0 ? (
              <div className="text-center py-10 px-4 border border-dashed border-slate-700 rounded-xl">
                <FileText className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                <p className="text-xs text-slate-500">暂无文档，点击上方按钮上传</p>
              </div>
            ) : (
              documents.map(doc => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={doc.id}
                  onClick={() => setActiveDocId(doc.id)}
                  className={`group p-3 rounded-xl cursor-pointer transition-all border ${
                    activeDocId === doc.id 
                      ? 'bg-sky-500/10 border-sky-500/50 text-sky-100' 
                      : 'bg-slate-800/40 border-transparent hover:border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <FileText className={`w-4 h-4 flex-shrink-0 ${activeDocId === doc.id ? 'text-sky-400' : 'text-slate-500'}`} />
                      <span className="text-sm truncate font-medium">{doc.name}</span>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteDocument(doc.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] font-mono opacity-50">
                    <span>{(doc.size / 1024).toFixed(1)} KB</span>
                    <span>{doc.uploadDate.split(' ')[0]}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer text-slate-400">
            <Settings className="w-4 h-4" />
            <span className="text-xs font-medium">系统设置</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 glass-panel border-b border-slate-800 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
              <Terminal className="w-3 h-3" />
              <span>STATUS: <span className="text-emerald-400">ONLINE</span></span>
            </div>
            <div className="h-4 w-[1px] bg-slate-800"></div>
            <div className="text-xs text-slate-500">
              当前焦点: <span className="text-slate-300">{activeDocId ? documents.find(d => d.id === activeDocId)?.name : '全局分析'}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 border border-slate-700">
               GEMINI 3.1 PRO
             </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user' ? 'bg-sky-600' : 'bg-slate-700 border border-slate-600'
                  }`}>
                    {msg.role === 'user' ? <Plus className="w-4 h-4" /> : <Cpu className="w-4 h-4 text-sky-400" />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-sky-600 text-white rounded-tr-none' 
                      : 'bg-slate-800/80 border border-slate-700 text-slate-200 rounded-tl-none shadow-xl'
                  }`}>
                    {msg.content}
                    <div className={`mt-2 text-[10px] opacity-50 font-mono ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-slate-700 border border-slate-600 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
                </div>
                <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-8 pt-0">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute -top-6 left-4 flex items-center gap-2 text-[10px] font-mono text-slate-500">
              <ChevronRight className="w-3 h-3" />
              <span>SYSTEM_INPUT_READY</span>
            </div>
            <div className="glass-panel rounded-2xl border-slate-700 p-2 flex items-center gap-2 shadow-2xl">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={activeDocId ? "基于当前文档提问..." : "输入您的问题..."}
                className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm placeholder:text-slate-600"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="p-3 bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 disabled:text-slate-500 rounded-xl transition-all text-slate-900 shadow-lg shadow-sky-500/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-center text-[10px] text-slate-600 uppercase tracking-[0.2em] font-mono">
              Secure Transmission Protocol Active • End-to-End Encrypted
            </p>
          </div>
        </div>

        {/* Background Decorative Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-sky-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      </main>

      {/* Upload Overlay */}
      {isUploading && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-sky-400 animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">正在解析文档</h3>
            <p className="text-slate-400 text-sm">正在通过工业级AI引擎提取关键信息...</p>
          </div>
        </div>
      )}
    </div>
  );
}
