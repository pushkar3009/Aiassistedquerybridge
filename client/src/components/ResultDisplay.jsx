import { Table, ServerCrash, Clock, ListCollapse, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Loading skeleton component
function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gradient-to-r from-dark-800/50 via-dark-700/30 to-dark-800/50 bg-[length:200%_100%] rounded ${className}`}
      style={{
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite linear',
      }}
    />
  );
}

function TableSkeleton() {
  return (
    <div className="p-4 space-y-2">
      {/* Header row */}
      <div className="flex gap-4 pb-2 border-b border-white/5">
        {[35, 25, 20, 20].map((w, i) => (
          <Skeleton key={i} className={`h-3 rounded`} style={{ width: `${w}%` }} />
        ))}
      </div>
      {/* Data rows */}
      {[1, 2, 3].map((row) => (
        <div key={row} className="flex gap-4 py-1.5">
          {[35, 25, 20, 20].map((w, i) => (
            <Skeleton
              key={i}
              className="h-3 rounded opacity-60"
              style={{ width: `${w - Math.random() * 10}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ResultDisplay({ result, isLoading }) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full"
      >
        <div className="px-4 py-3 bg-dark-900/60 border-b border-white/5 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-400 animate-spin" />
          <h2 className="text-sm font-bold text-white m-0">Executing Query...</h2>
        </div>
        <TableSkeleton />
      </motion.div>
    );
  }

  if (!result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl flex flex-col items-center justify-center text-center h-full"
      >
        <div className="w-14 h-14 rounded-2xl bg-dark-800/50 border border-white/5 flex items-center justify-center mb-4">
          <Table className="w-7 h-7 text-dark-600" />
        </div>
        <h3 className="text-sm font-bold text-white mb-1">No Query Executed</h3>
        <p className="text-xs text-dark-500 max-w-sm">
          Run your translated SQL query to see live database records and timings in this console grid.
        </p>
      </motion.div>
    );
  }

  const { success, columns, rows, error, executionTimeMs, simulated, note } = result;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={success ? 'success' : 'error'}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full"
      >
        {/* Execution Stats Header */}
        <div className="px-4 py-3 bg-dark-900/60 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-400" />
            <h2 className="text-sm font-bold text-white m-0">Query Console Outputs</h2>
          </div>
          
          {success && (
            <div className="flex items-center gap-3 text-[10px] text-dark-400">
              <span className="flex items-center gap-1 font-semibold">
                Rows: <strong className="text-white">{rows.length}</strong>
              </span>
              <span className="flex items-center gap-1 font-semibold">
                Time: <strong className={executionTimeMs < 50 ? 'text-emerald-400' : 'text-amber-400'}>{executionTimeMs}ms</strong>
              </span>
              {simulated && (
                <span className="bg-brand-500/10 text-brand-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider text-[8px]">
                  Simulated
                </span>
              )}
            </div>
          )}
        </div>

        {/* Warning/Note if fallback active */}
        {note && (
          <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/10 text-[9px] text-amber-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{note}</span>
          </div>
        )}

        {/* Main Panel Content */}
        <div className="flex-1 overflow-auto">
          {!success ? (
            /* Error State */
            <div className="p-6 flex flex-col items-center justify-center text-center h-full">
              <ServerCrash className="w-8 h-8 text-red-400 mb-2" />
              <h4 className="text-xs font-bold text-white mb-1">SQL Execution Failed</h4>
              <pre className="text-[10px] text-red-300 bg-red-950/20 border border-red-500/10 px-3 py-2 rounded-xl max-w-lg font-mono overflow-auto text-left">
                {error || 'Unknown syntax error during SQL compile.'}
              </pre>
            </div>
          ) : rows.length === 0 ? (
            /* Empty Dataset */
            <div className="flex flex-col items-center justify-center text-center h-full py-8 text-dark-500">
              <ListCollapse className="w-7 h-7 mb-2 text-dark-600" />
              <span className="text-xs font-bold">Query returned 0 rows.</span>
              <span className="text-[10px] text-dark-600 mt-1">No database records matched your criteria.</span>
            </div>
          ) : (
            /* Data Grid with styled header */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-dark-900/40 border-b border-white/5 text-[10px] font-bold text-dark-400 uppercase tracking-wider select-none sticky top-0 z-10 backdrop-blur">
                  <th className="px-3 py-2.5 text-dark-600 font-bold w-10">#</th>
                  {columns.map((col) => (
                    <th key={col} className="px-4 py-2.5 font-bold">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-dark-200">
                {rows.map((row, idx) => (
                  <motion.tr
                    key={idx}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-3 py-2.5 text-dark-600 font-mono text-[10px]">{idx + 1}</td>
                    {columns.map((col) => {
                      const value = row[col];
                      const isNum = typeof value === 'number';
                      const isNull = value === null || value === undefined;
                      return (
                        <td
                          key={col}
                          className={`px-4 py-2.5 font-mono truncate max-w-[200px] ${isNum ? 'text-amber-400' : ''}`}
                          title={isNull ? 'NULL' : String(value)}
                        >
                          {isNull ? (
                            <span className="text-dark-600 italic font-sans text-[10px]">NULL</span>
                          ) : typeof value === 'object' ? (
                            JSON.stringify(value)
                          ) : (
                            String(value)
                          )}
                        </td>
                      );
                    })}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
