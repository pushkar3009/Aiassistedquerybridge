import { useState } from 'react';
import { History, ChevronDown, ChevronRight, RefreshCw, Clock, Database, Code2, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HistoryPanel({ history, onReload, onClose }) {
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = history.filter(h =>
    h.nativeQuery?.toLowerCase().includes(search.toLowerCase()) ||
    h.schemaName?.toLowerCase().includes(search.toLowerCase()) ||
    h.generatedSQL?.toLowerCase().includes(search.toLowerCase())
  );

  const formatTime = (dateStr) => {
    if (!dateStr) return 'Unknown';
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', { 
      month: 'short', day: 'numeric', 
      hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-dark-900/60 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-brand-400" />
          <h2 className="text-sm font-bold text-white m-0">Query History</h2>
          {history.length > 0 && (
            <span className="text-[10px] bg-brand-600/20 text-brand-400 px-1.5 py-0.5 rounded font-bold">
              {history.length}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/5 text-dark-400 hover:text-white transition-all"
          title="Close history"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-white/5 bg-dark-950/20">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-dark-500 absolute left-3 top-2" />
          <input
            type="text"
            placeholder="Search queries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-dark-950/60 border border-white/5 rounded-xl py-1.5 pl-8 pr-3 text-xs text-white placeholder-dark-500 focus:outline-none focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-dark-500 py-10">
            <History className="w-8 h-8 mb-3 text-dark-700" />
            <p className="text-xs font-bold text-dark-600">
              {search ? 'No matching queries found.' : 'No history yet.'}
            </p>
            <p className="text-[10px] text-dark-700 mt-1">
              {!search && 'Your past AI translations will appear here.'}
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isExpanded = expandedId === idx;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`rounded-xl border overflow-hidden transition-all cursor-pointer ${
                  isExpanded
                    ? 'bg-dark-900/80 border-brand-500/30 shadow-md'
                    : 'bg-dark-900/20 border-white/5 hover:border-white/10'
                }`}
              >
                {/* Summary Row */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : idx)}
                  className="w-full px-3 py-2.5 text-left flex items-start justify-between gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {item.nativeQuery || 'Unnamed query'}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-[10px] text-dark-500">
                        <Database className="w-2.5 h-2.5 text-brand-500" />
                        {item.schemaName || 'Unknown'}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-dark-500">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime(item.createdAt)}
                      </span>
                      {item.executionSuccess !== null && (
                        <span className={`text-[9px] font-bold uppercase px-1 rounded ${
                          item.executionSuccess
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {item.executionSuccess ? 'Executed' : 'Failed'}
                        </span>
                      )}
                    </div>
                  </div>
                  {isExpanded
                    ? <ChevronDown className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                    : <ChevronRight className="w-3.5 h-3.5 text-dark-500 shrink-0 mt-0.5" />
                  }
                </button>

                {/* Expanded Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/5 bg-dark-950/40 p-3 space-y-3">
                        {/* SQL Code */}
                        <div>
                          <label className="text-[9px] font-bold text-dark-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                            <Code2 className="w-2.5 h-2.5" /> Generated SQL
                          </label>
                          <pre className="text-[10px] font-mono text-fuchsia-300 bg-dark-950/60 border border-white/5 p-2.5 rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed">
                            {item.generatedSQL}
                          </pre>
                        </div>

                        {/* Explanation */}
                        {item.explanation && (
                          <div>
                            <label className="text-[9px] font-bold text-dark-400 uppercase tracking-wider mb-1 block">
                              Explanation
                            </label>
                            <p className="text-[10px] text-dark-300 leading-relaxed">
                              {item.explanation}
                            </p>
                          </div>
                        )}

                        {/* Reload Button */}
                        <button
                          onClick={() => onReload(item)}
                          className="w-full py-1.5 text-[11px] font-bold text-brand-400 hover:text-white bg-brand-600/10 hover:bg-brand-600/20 border border-brand-500/20 hover:border-brand-500/40 rounded-lg flex items-center justify-center gap-1.5 transition-all"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Reload this Query
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
