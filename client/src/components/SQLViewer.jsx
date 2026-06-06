import { useState } from 'react';
import { Copy, Check, Play, FileCode, Lightbulb, MessageSquareCode, Download } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SQLViewer({ sqlData, onRun, isRunning }) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('explanation'); // explanation, optimization

  const handleCopy = () => {
    if (!sqlData?.sql) return;
    navigator.clipboard.writeText(cleanSQL(sqlData.sql));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    if (!sqlData?.sql) return;
    const blob = new Blob([cleanSQL(sqlData.sql)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'query_bridge_export.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  const cleanSQL = (text) =>
    text
      .trim()
      .replace(/^```(?:sql)?\s*\n?/i, '')
      .replace(/\n?```\s*$/, '');

  const lineCount = sqlData?.sql ? cleanSQL(sqlData.sql).split('\n').length : 0;

  // Render SQL as React nodes (avoids dangerouslySetInnerHTML breaking on nested quotes)
  const renderHighlightedSQL = (text) => {
    if (!text) return null;

    const cleaned = cleanSQL(text);

    if (cleaned.startsWith('-- ERROR:')) {
      return <span className="text-red-400 font-mono">{cleaned}</span>;
    }

    const tokenPattern =
      /('[^']*'|"[^"]*"|`[^`]*`|\b\d+\.?\d*\b|\b(?:SELECT|FROM|JOIN|ON|WHERE|AND|OR|ORDER\s+BY|LIMIT|GROUP\s+BY|HAVING|SUM|COUNT|AVG|AS|LEFT|RIGHT|INNER|OUTER|DATE|LIKE|DESC|ASC|DISTINCT|NOT|NULL|IS|IN|BETWEEN|SET|INTO|VALUES|INSERT|UPDATE|DELETE)\b)/gi;

    const nodes = [];
    let lastIndex = 0;
    let match;

    while ((match = tokenPattern.exec(cleaned)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(cleaned.slice(lastIndex, match.index));
      }

      const token = match[0];
      if (/^['"`]/.test(token)) {
        nodes.push(
          <span key={match.index} className="text-emerald-400">
            {token}
          </span>
        );
      } else if (/^\d/.test(token)) {
        nodes.push(
          <span key={match.index} className="text-amber-400">
            {token}
          </span>
        );
      } else {
        nodes.push(
          <span key={match.index} className="text-fuchsia-400 font-bold">
            {token}
          </span>
        );
      }

      lastIndex = tokenPattern.lastIndex;
    }

    if (lastIndex < cleaned.length) {
      nodes.push(cleaned.slice(lastIndex));
    }

    return nodes;
  };

  const hasError = sqlData?.sql?.startsWith('-- ERROR:');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full"
    >
      {/* Header bar */}
      <div className="px-4 py-3 bg-dark-900/60 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-brand-400" />
          <h2 className="text-sm font-bold text-white m-0">Generated SQL Query</h2>
          {lineCount > 0 && (
            <span className="text-[9px] bg-dark-800 text-dark-400 px-1.5 py-0.5 rounded font-mono">
              {lineCount} line{lineCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        {sqlData?.sql && !hasError && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-dark-900 hover:bg-white/5 border border-white/5 text-dark-300 hover:text-white transition-all flex items-center gap-1 text-[11px] font-semibold"
              title="Copy Query"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleExport}
              className="p-1.5 rounded-lg bg-dark-900 hover:bg-white/5 border border-white/5 text-dark-300 hover:text-cyan-400 transition-all flex items-center gap-1 text-[11px] font-semibold"
              title="Export as .sql file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              onClick={() => onRun(cleanSQL(sqlData.sql))}
              disabled={isRunning}
              className="p-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-fuchsia-600 hover:from-brand-500 hover:to-fuchsia-500 text-white font-bold transition-all flex items-center gap-1 text-[11px]"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isRunning ? 'Running...' : 'Run Query'}</span>
            </button>
          </div>
        )}
      </div>

      {/* SQL Output Box */}
      <div className="p-4 bg-dark-950/80 border-b border-white/5 overflow-x-auto min-h-[100px] max-h-[160px] flex items-center">
        {sqlData?.sql ? (
          <pre className="w-full text-xs font-mono leading-relaxed code-editor text-dark-100 select-all whitespace-pre-wrap">
            {renderHighlightedSQL(sqlData.sql)}
          </pre>
        ) : (
          <div className="w-full text-center text-xs text-dark-500 py-6 italic font-medium">
            Generate a query to view the SQL layout here.
          </div>
        )}
      </div>

      {/* SQL Explanation Tabs (DBA Agent results) */}
      <div className="flex-1 flex flex-col min-h-[220px]">
        {sqlData?.sql && !hasError ? (
          <>
            {/* Tabs */}
            <div className="flex bg-dark-900/40 border-b border-white/5">
              <button
                onClick={() => setActiveTab('explanation')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'explanation' 
                    ? 'border-brand-500 text-brand-400 bg-white/5' 
                    : 'border-transparent text-dark-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <MessageSquareCode className="w-3.5 h-3.5" />
                Query Explanation
              </button>
              <button
                onClick={() => setActiveTab('optimization')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'optimization' 
                    ? 'border-brand-500 text-brand-400 bg-white/5' 
                    : 'border-transparent text-dark-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                DBA Optimization Tips
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-4 flex-1 overflow-y-auto bg-dark-950/20 text-xs text-dark-300 leading-relaxed font-medium">
              {activeTab === 'explanation' ? (
                <div className="space-y-2 animate-fade-in">
                  <p>{sqlData.explanation || 'No explanation loaded.'}</p>
                </div>
              ) : (
                <div className="space-y-2 animate-fade-in">
                  <div className="bg-brand-500/5 border border-brand-500/10 p-3 rounded-xl mb-3 text-[11px] text-brand-400 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0" />
                    <span>These performance suggestions are generated by the Optimizer agent based on your database schema indexes.</span>
                  </div>
                  <pre className="font-sans whitespace-pre-wrap leading-relaxed text-dark-300 text-xs">
                    {sqlData.optimization || 'No optimization recommendations returned.'}
                  </pre>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-dark-500 italic p-6 text-center text-xs">
            {hasError ? (
              <span className="text-red-400 font-bold not-italic">
                The agent could not translate your query. Please adjust your keywords or schema.
              </span>
            ) : (
              'Query details and DBA instructions will be explained here.'
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
