import { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, Trash2 } from 'lucide-react';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_WELCOME_MESSAGE = {
  role: 'assistant',
  content: "👋 Hello! I am your **Query Bridge SQL Assistant**. Ask me anything about writing database queries, optimizing commands, or building tables!",
  timestamp: new Date()
};

const OFFLINE_WELCOME_MESSAGE = {
  role: 'assistant',
  content: "👋 Hello! I am your **Query Bridge SQL Assistant** running in offline mode. Configure your API keys in Settings to unlock agent chatbot details!",
  timestamp: new Date()
};

export default function Chatbot({ activeSchema, settings }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(() => {
    let storedSession = localStorage.getItem('querybridge_chat_session');
    if (!storedSession) {
      storedSession = 'sess_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('querybridge_chat_session', storedSession);
    }
    return storedSession;
  });
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await api.get(`/api/chat/session/${sessionId}`);
        if (cancelled) return;

        if (res.data?.messages?.length) {
          setMessages(res.data.messages);
        } else {
          setMessages([DEFAULT_WELCOME_MESSAGE]);
        }
      } catch {
        if (!cancelled) {
          setMessages([OFFLINE_WELCOME_MESSAGE]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user', content: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.post('/api/chat/message', {
        sessionId,
        message: input,
        schema: activeSchema,
        apiKey: settings.apiKey,
        apiProvider: settings.provider
      });

      if (res.data && res.data.reply) {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: res.data.reply,
          timestamp: new Date()
        }]);
      }
    } catch (err) {
      console.error('Chat failed:', err);
      // Mock Response for Demo Mode
      setTimeout(() => {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: `[Demo Mode] I received your message: "${input}". 

To start a live conversation with the AI Agent, make sure your backend server is running and you have configured a valid Gemini or OpenAI API Key in the Settings panel!

Here is a quick SQL tip:
* Use \`INNER JOIN\` when you only want matching records from both tables.
* Use \`LEFT JOIN\` when you want all records from the left table, even if there are no matches on the right.`,
          timestamp: new Date()
        }]);
      }, 800);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear this conversation history?')) {
      const newSession = 'sess_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('querybridge_chat_session', newSession);
      setSessionId(newSession);
      setMessages([
        {
          role: 'assistant',
          content: "Conversation cleared. Ask me any new SQL questions!",
          timestamp: new Date()
        }
      ]);
    }
  };

  // Helper to parse Markdown-like syntax for bold and inline code blocks
  const renderMessageContent = (content) => {
    // Escape HTML
    let text = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    
    // Bold markdown e.g. **text**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Code blocks e.g. ```sql ... ```
    text = text.replace(/```(sql|json)?\n([\s\S]*?)```/g, '<pre class="bg-dark-950/80 border border-white/5 p-3 rounded-xl font-mono text-[11px] text-dark-100 my-2 overflow-x-auto whitespace-pre-wrap">$2</pre>');
    
    // Inline code e.g. `code`
    text = text.replace(/`(.*?)`/g, '<code class="bg-dark-950/60 text-fuchsia-400 px-1 rounded font-mono text-[11px]">$1</code>');

    // Bullet points e.g. * text or - text
    text = text.replace(/^\s*[-*]\s+(.*?)$/gm, '<li class="ml-4 list-disc">$1</li>');

    return <div className="space-y-1.5 break-words" dangerouslySetInnerHTML={{ __html: text }} />;
  };

  return (
    <>
      {/* Floating Chat Bubble Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-brand-600 to-fuchsia-600 text-white shadow-2xl z-40 cursor-pointer glow-effect"
            title="Open SQL Chat Assistant"
          >
            <MessageSquare className="w-6 h-6" />
            <motion.span
              className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-dark-950"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Slide-out Chat Panel Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 h-screen w-full sm:w-[400px] bg-dark-950/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col z-50"
          >
        {/* Header */}
        <div className="px-4 py-4 bg-dark-900/80 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <Bot className="w-4 h-4 text-brand-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white m-0">SQL Chat Assistant</h3>
              <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-1">
                <motion.span
                  className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                Agent Active
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleClear}
              className="p-1.5 rounded-lg hover:bg-white/5 text-dark-400 hover:text-red-400 transition-all"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/5 text-dark-400 hover:text-white transition-all"
              title="Close Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages list */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-dark-950/20">
          {messages.map((msg, i) => {
            const isAssistant = msg.role === 'assistant' || msg.role === 'system';
            return (
              <div 
                key={i} 
                className={`flex gap-2.5 ${isAssistant ? '' : 'flex-row-reverse'}`}
              >
                {/* Icon */}
                <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center border ${
                  isAssistant 
                    ? 'bg-dark-900 border-white/10 text-brand-400' 
                    : 'bg-brand-600 border-brand-500 text-white'
                }`}>
                  {isAssistant ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>

                {/* Bubble content */}
                <div className={`p-3 rounded-2xl max-w-[80%] text-xs leading-relaxed ${
                  isAssistant 
                    ? 'bg-dark-900/60 border border-white/5 text-dark-200 shadow-sm' 
                    : 'bg-brand-600/10 border border-brand-500/20 text-white rounded-tr-none'
                }`}>
                  {renderMessageContent(msg.content)}
                </div>
              </div>
            );
          })}
          
          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-dark-900 border border-white/10 text-brand-400 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="p-3 bg-dark-900/60 border border-white/5 rounded-2xl text-dark-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Form Input */}
        <div className="p-4 bg-dark-900/80 border-t border-white/5 flex gap-2 pb-6 sm:pb-4">
          <input
            type="text"
            placeholder="Ask anything about SQL..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-dark-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-dark-500 focus:outline-none focus:border-brand-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2.5 bg-gradient-to-r from-brand-600 to-fuchsia-600 hover:from-brand-500 hover:to-fuchsia-500 disabled:from-dark-800 disabled:to-dark-800 text-white rounded-xl transition-all cursor-pointer shadow-lg shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
