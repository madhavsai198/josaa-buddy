import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Send, Bot, User, Sparkles, Trash2, ArrowRight, HelpCircle, Loader2 } from 'lucide-react';

const Counsellor = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    "Explain JoSAA vs CSAB rounds",
    "How does Home State Quota work?",
    "Difference between CSE, AI/ML, and IT",
    "Explain Float vs Slide options"
  ];

  // Fetch chat history on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/chat/history');
        // Structure backend messages array
        const formatted = [];
        res.data.history.forEach(item => {
          formatted.push({ sender: 'user', text: item.message });
          formatted.push({ sender: 'bot', text: item.response });
        });
        setMessages(formatted);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setLoading(true);

    try {
      const res = await api.post('/chat', { message: text });
      setMessages(prev => [...prev, { sender: 'bot', text: res.data.chat.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { 
          sender: 'bot', 
          text: `Error: ${err.response?.data?.message || 'Failed to contact your counsellor. Please check your network connection.'}` 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChatLocal = () => {
    setMessages([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Top Header info */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-2 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 mb-3">
          <Bot className="h-8 w-8 animate-pulse" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          AI Admissions Counsellor
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-lg text-slate-500 dark:text-slate-400">
          Meet Advit, your expert guide for Indian engineering admissions. Ask about quotas, strategies, or college life.
        </p>
      </div>

      {/* Main chat interface grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-500" />
              Counsellor Rules
            </h2>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <span className="text-brand-500 mt-0.5">•</span>
                <span><strong>No predictions here:</strong> Head to the Seat Predictor to run rank algorithms.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-500 mt-0.5">•</span>
                <span><strong>Expertise:</strong> Advit explains category pools, seat matrix changes, and choice priorities.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-500 mt-0.5">•</span>
                <span><strong>Accuracy:</strong> All answers are grounded in validated educational structures. No cutoff guessing!</span>
              </li>
            </ul>

            <button
              onClick={clearChatLocal}
              className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition"
            >
              <Trash2 className="h-4 w-4" />
              Clear Local View
            </button>
          </div>

          {/* Quick FAQ info widget */}
          <div className="p-6 rounded-3xl bg-gradient-to-tr from-brand-600 to-blue-500 text-white shadow-md">
            <HelpCircle className="h-7 w-7 mb-3 text-brand-100" />
            <h3 className="font-bold text-lg mb-1">Quick Term Guide</h3>
            <p className="text-xs text-brand-100 mb-3 leading-relaxed">
              JoSAA processes IITs, NITs, and IIITs. CSAB acts as a spot round to fill vacant seats with relaxed cutoff rules.
            </p>
            <a 
              href="/learning-hub"
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline text-white"
            >
              Go to Learning Hub <ArrowRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col h-[600px] rounded-3xl bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder shadow-sm overflow-hidden">
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {historyLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-2" />
                <span>Loading your advisor session...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <Bot className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Start Your Counseling Conversation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                  Select a suggested topic below or type your question in the box to get started.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
                  {suggestedPrompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt)}
                      className="p-3 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-brand-500 dark:hover:text-brand-400 bg-slate-50 dark:bg-slate-800/50 hover:bg-brand-50 dark:hover:bg-brand-500/10 border border-slate-200 dark:border-slate-800 rounded-2xl transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="h-8 w-8 rounded-full bg-brand-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-brand-500 text-white rounded-br-none'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/50 dark:border-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.sender === 'user' && (
                      <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0 shadow-sm font-semibold text-xs uppercase">
                        {user?.name ? user.name[0] : 'U'}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-3 justify-start">
                    <div className="h-8 w-8 rounded-full bg-brand-500 flex items-center justify-center text-white shrink-0">
                      <Bot className="h-4 w-4 animate-bounce" />
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl rounded-bl-none px-4 py-3 text-sm border border-slate-200/50 dark:border-slate-800 flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                      <span>Advit is thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Chat input panel */}
          <div className="p-4 border-t border-slate-200 dark:border-darkBorder bg-slate-50/50 dark:bg-slate-800/20">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about reservation quotas, documents, Freeze/Float/Slide strategy..."
                className="flex-1 px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm text-slate-850 dark:text-white"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-3 bg-brand-500 text-white rounded-2xl hover:bg-brand-600 active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-sm transition"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Counsellor;
