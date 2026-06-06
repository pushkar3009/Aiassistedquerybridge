import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, Settings, Key, AlertCircle, CheckCircle, History, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import logo from '../assets/logo.svg';

export default function Header({ 
  schemas, 
  activeSchema, 
  onSchemaChange, 
  settings, 
  onSettingsChange,
  historyCount = 0,
  onToggleHistory,
  showHistory = false
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  const [provider, setProvider] = useState(settings.provider || 'gemini');
  const [status, setStatus] = useState('idle'); // idle, saved

  const openSettings = () => {
    setApiKey(settings.apiKey || '');
    setProvider(settings.provider || 'gemini');
    setShowSettings(true);
  };

  const handleSignOut = () => {
    logout();
    navigate('/signin', { replace: true });
  };

  const handleSaveSettings = () => {
    onSettingsChange({ apiKey, provider });
    setStatus('saved');
    setTimeout(() => {
      setStatus('idle');
      setShowSettings(false);
    }, 1500);
  };

  return (
    <header className="glass-panel sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-lg border-b border-white/5">
      {/* Branding */}
      <div className="flex items-center gap-3">
        <img src={logo} alt="Query Bridge Logo" className="w-8 h-8 animate-pulse-slow" />
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5 m-0">
            Query<span className="text-gradient">Bridge</span>
          </h1>
          <p className="text-[10px] text-dark-400 font-medium tracking-wide uppercase">AI Agent SQL Translator</p>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex items-center gap-3">
        {/* Schema Selector */}
        <div className="flex items-center gap-2 bg-dark-900/60 border border-white/10 rounded-xl px-3 py-1.5">
          <Database className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold text-dark-300">Database:</span>
          <select 
            value={activeSchema?.name || ''} 
            onChange={(e) => onSchemaChange(e.target.value)}
            className="bg-transparent text-xs text-white font-bold focus:outline-none cursor-pointer"
          >
            {schemas.map((s) => (
              <option key={s.name} value={s.name} className="bg-dark-900 text-white font-medium">
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* History Toggle */}
        {onToggleHistory && (
          <button
            onClick={onToggleHistory}
            className={`p-2 rounded-xl border transition-all flex items-center gap-2 relative ${
              showHistory
                ? 'bg-amber-600/20 border-amber-500 text-amber-400'
                : 'bg-dark-900/60 border-white/10 text-dark-300 hover:text-white hover:border-white/20'
            }`}
            title="Toggle Query History"
          >
            <History className="w-4 h-4" />
            <span className="text-xs font-bold hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>
        )}

        {/* User & Sign Out */}
        {user && (
          <div className="flex items-center gap-2 bg-dark-900/60 border border-white/10 rounded-xl px-3 py-1.5">
            <User className="w-4 h-4 text-brand-400" />
            <span className="text-xs font-bold text-white hidden sm:inline max-w-[100px] truncate">
              {user.name}
            </span>
            <button
              onClick={handleSignOut}
              className="p-1 rounded-lg hover:bg-white/5 text-dark-400 hover:text-red-400 transition-all"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Settings Toggle */}
        <div className="relative">
          <button 
            onClick={() => showSettings ? setShowSettings(false) : openSettings()}
            className={`p-2 rounded-xl border transition-all flex items-center gap-2 ${
              showSettings 
                ? 'bg-brand-600/20 border-brand-500 text-brand-400' 
                : 'bg-dark-900/60 border-white/10 text-dark-300 hover:text-white hover:border-white/20'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="text-xs font-bold hidden sm:inline">AI Settings</span>
          </button>

          {/* Settings Dropdown Box */}
          {showSettings && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-white/10 rounded-2xl p-5 shadow-2xl animate-slide-up">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4 text-brand-400" />
                AI Agent Configuration
              </h3>
              
              <div className="space-y-4">
                {/* AI Provider */}
                <div>
                  <label className="text-[11px] font-bold text-dark-400 uppercase tracking-wider block mb-1.5">
                    API Provider
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setProvider('gemini')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        provider === 'gemini' 
                          ? 'bg-brand-600/20 border-brand-500 text-brand-400' 
                          : 'bg-dark-900 border-white/5 text-dark-400 hover:text-white'
                      }`}
                    >
                      Gemini AI
                    </button>
                    <button
                      type="button"
                      onClick={() => setProvider('openai')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        provider === 'openai' 
                          ? 'bg-brand-600/20 border-brand-500 text-brand-400' 
                          : 'bg-dark-900 border-white/5 text-dark-400 hover:text-white'
                      }`}
                    >
                      OpenAI (GPT)
                    </button>
                  </div>
                </div>

                {/* API Key */}
                <div>
                  <label className="text-[11px] font-bold text-dark-400 uppercase tracking-wider block mb-1.5 flex justify-between items-center">
                    <span>API Key</span>
                    <span className="text-[9px] text-dark-500 font-normal normal-case">Stored locally in browser</span>
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder={provider === 'gemini' ? 'Enter Gemini API Key...' : 'Enter OpenAI API Key...'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="w-full bg-dark-950/80 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-dark-500 focus:outline-none focus:border-brand-500"
                    />
                    <Key className="w-3.5 h-3.5 text-dark-500 absolute left-3 top-2.5" />
                  </div>
                </div>

                {/* Status alerts */}
                <div className="text-[10px] text-dark-400 flex items-start gap-1.5 bg-dark-950/50 p-2.5 rounded-lg border border-white/5">
                  <AlertCircle className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                  <span>
                    If no API key is specified, Query Bridge will run in <b>Demo Mode</b> using local mock responses.
                  </span>
                </div>

                {/* Save button */}
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="w-full bg-gradient-to-r from-brand-600 to-fuchsia-600 hover:from-brand-500 hover:to-fuchsia-500 text-white font-bold py-2 rounded-xl text-xs shadow-lg shadow-brand-600/10 flex items-center justify-center gap-1.5 transition-all"
                >
                  {status === 'saved' ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Settings Saved!
                    </>
                  ) : (
                    'Save Configuration'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
