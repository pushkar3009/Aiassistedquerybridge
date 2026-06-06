import { useState, useEffect, useRef } from 'react';
import { Mic, Send, HelpCircle, ArrowRightLeft, Languages } from 'lucide-react';
import { motion } from 'framer-motion';

const SUPPORTED_LANGUAGES = [
  { code: 'en-US', name: 'English' },
  { code: 'hi-IN', name: 'Hindi (हिंदी)' },
  { code: 'es-ES', name: 'Spanish (Español)' },
  { code: 'fr-FR', name: 'French (Français)' },
  { code: 'de-DE', name: 'German (Deutsch)' },
  { code: 'pt-BR', name: 'Portuguese (Português)' },
  { code: 'ja-JP', name: 'Japanese (日本語)' },
  { code: 'zh-CN', name: 'Chinese (中文)' },
  { code: 'ar-SA', name: 'Arabic (العربية)' },
  { code: 'ru-RU', name: 'Russian (Русский)' }
];

const SUGGESTIONS = {
  'E-Commerce Store': [
    'Show all customers from Delhi in alphabetical order.',
    'List products that are low in stock (less than 10 units).',
    'Get total revenue earned from orders in the last 30 days.'
  ],
  'Company HR Database': [
    'Show employees in Engineering department with salary above 90,000.',
    'Count employees in each department and show average salaries.',
    'List all performance reviews with rating equal to 5.'
  ],
  'University Library': [
    'Show all books available for borrowing with their author names.',
    'List members who have overdue books.',
    'Find all books published after 2000 sorted by year.'
  ],
  'default': [
    'Show all active records.',
    'Find items created this month.'
  ]
};

export default function QueryInput({ activeSchema, onSubmit, isLoading }) {
  const [query, setQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('English');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery((prev) => prev ? `${prev} ${transcript}` : transcript);
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleMicClick = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      alert('Speech Recognition is not supported in this browser. Please try Google Chrome.');
      return;
    }

    if (isRecording) {
      recognition.stop();
    } else {
      const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.name.includes(selectedLang));
      recognition.lang = currentLangObj ? currentLangObj.code : 'en-US';
      recognition.start();
    }
  };

  const handleSend = () => {
    if (!query.trim()) return;
    onSubmit(query, selectedLang);
  };

  const loadSuggestion = (sug) => {
    setQuery(sug);
  };

  const currentSuggestions = SUGGESTIONS[activeSchema?.name] || SUGGESTIONS['default'];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel border border-white/5 rounded-2xl p-5 shadow-xl space-y-4"
    >
      {/* Label and Language Selector */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-brand-400" />
          <h2 className="text-sm font-bold text-white m-0">Write Query in your Native Language</h2>
        </div>
        
        {/* Language select */}
        <div className="flex items-center gap-1.5 bg-dark-900 border border-white/5 px-2.5 py-1 rounded-xl">
          <Languages className="w-3.5 h-3.5 text-dark-400" />
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-transparent text-xs text-dark-300 font-bold focus:outline-none cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.name} className="bg-dark-900 text-white font-medium">
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Textarea input */}
      <div className="relative">
        <textarea
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Describe what you want to fetch in ${selectedLang}... e.g. "${currentSuggestions[0]}"`}
          className="w-full bg-dark-950/80 border border-white/10 rounded-2xl py-3.5 pl-4 pr-14 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 resize-none transition-all"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        {/* Microphone / Record Button */}
        <button
          onClick={handleMicClick}
          className={`absolute right-4 bottom-4 p-2.5 rounded-xl border transition-all flex items-center justify-center ${
            isRecording
              ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
              : 'bg-dark-900 border-white/10 text-dark-300 hover:text-white hover:border-white/20'
          }`}
          title="Click to speak your query"
        >
          {isRecording ? (
            <div className="flex items-center gap-1 px-0.5">
              <span className="recording-bar"></span>
              <span className="recording-bar"></span>
              <span className="recording-bar"></span>
            </div>
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-1">
        {/* Suggestion tags */}
        <div className="flex flex-wrap items-center gap-1.5 max-w-[75%]">
          <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-dark-500" /> Suggestions:
          </span>
          {currentSuggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => loadSuggestion(sug)}
              className="text-[10px] font-medium text-dark-400 hover:text-brand-400 bg-dark-900 border border-white/5 hover:border-brand-500/20 px-2 py-1 rounded-lg transition-all text-left truncate max-w-[220px] sm:max-w-[300px]"
              title={sug}
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Submit */}
        <button
          onClick={handleSend}
          disabled={isLoading || !query.trim()}
          className="bg-gradient-to-r from-brand-600 to-fuchsia-600 hover:from-brand-500 hover:to-fuchsia-500 disabled:from-dark-800 disabled:to-dark-800 disabled:text-dark-500 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-brand-600/10 transition-all shrink-0 cursor-pointer"
        >
          <span>{isLoading ? 'Translating...' : 'Translate to SQL'}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
