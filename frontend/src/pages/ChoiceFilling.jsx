import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Sparkles, RefreshCw, ArrowUp, ArrowDown,
  Copy, Check, Printer, AlertTriangle, Info, BookOpen
} from 'lucide-react';

const tierColors = {
  Safe: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40',
  Moderate: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40',
  Dream: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40',
  'AI Suggested': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-900/40',
};

// Simple inline markdown renderer
const renderMarkdown = (text) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      const t = trimmed.replace(/^#+\s+/, '');
      return <h3 key={i} className="text-sm font-black text-purple-600 dark:text-purple-400 mt-4 mb-1.5">{t}</h3>;
    }
    if (trimmed.startsWith('# ')) {
      const t = trimmed.replace(/^#\s+/, '');
      return <h2 key={i} className="text-base font-black text-purple-600 dark:text-purple-400 mt-4 mb-1.5">{t}</h2>;
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
      const t = trimmed.replace(/^[\*\-]\s+/, '').replace(/^\d+\.\s+/, '');
      const bold = t.split(/\*\*([^*]+)\*\*/g).map((p, j) =>
        j % 2 === 1 ? <strong key={j} className="text-slate-800 dark:text-slate-100">{p}</strong> : p
      );
      return (
        <li key={i} className="ml-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-1.5">
          {bold}
        </li>
      );
    }
    const bold = trimmed.split(/\*\*([^*]+)\*\*/g).map((p, j) =>
      j % 2 === 1 ? <strong key={j} className="text-slate-800 dark:text-slate-100">{p}</strong> : p
    );
    return <p key={i} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-1.5">{bold}</p>;
  });
};

const ChoiceFilling = () => {
  const { user } = useAuth();
  const [choices, setChoices] = useState([]);
  const [aiText, setAiText] = useState('');       // Gemini markdown response
  const [hasTable, setHasTable] = useState(false); // whether DB returned structured rows
  const [aiLoading, setAiLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchAIChoices();
  }, []);

  const fetchAIChoices = async () => {
    setAiLoading(true);
    setError('');
    setAiText('');
    setChoices([]);
    setHasTable(false);
    try {
      const response = await api.post('/predictions/ai-choice-optimizer');
      const rawOptions = response.data.rawOptions || [];
      const suggestions = response.data.suggestions || '';

      setAiText(suggestions);

      if (rawOptions.length > 0) {
        setHasTable(true);
        setChoices(rawOptions.map((opt, i) => ({
          id: i,
          college: opt.college,
          branchName: opt.branchName,
          quota: opt.quota,
          closingRank: opt.closingRank,
          expectedRound: opt.expectedRound,
          tier: opt.closingRank
            ? (opt.closingRank > (user?.crlRank || 0) * 1.1 ? 'Dream'
              : opt.closingRank > (user?.crlRank || 0) * 0.9 ? 'Moderate' : 'Safe')
            : 'AI Suggested'
        })));
      }
    } catch (err) {
      console.error('AI choice fetch error:', err);
      setError(err.response?.data?.message || 'Failed to generate AI suggestions. Make sure your CRL Rank is set in your Profile.');
    } finally {
      setAiLoading(false);
    }
  };

  const moveUp = (index) => {
    if (index === 0) return;
    const next = [...choices];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setChoices(next);
  };

  const moveDown = (index) => {
    if (index === choices.length - 1) return;
    const next = [...choices];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    setChoices(next);
  };

  const handleCopy = (code, index) => {
    navigator.clipboard.writeText(code || '');
    setCopiedId(index);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 print:p-0">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 dark:border-darkBorder pb-5 print:hidden">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 shadow-md shadow-purple-500/20">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Choice Filling Preference Optimizer
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              AI-generated preferences for CRL Rank
              {user?.crlRank ? ` #${user.crlRank.toLocaleString()}` : ' (not set)'}
              {user?.category && user?.category !== 'OPEN' && user?.categoryRank
                ? ` · ${user.category} Category Rank #${user.categoryRank.toLocaleString()}`
                : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0 print:hidden">
          <button
            onClick={fetchAIChoices}
            disabled={aiLoading}
            className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
          >
            <RefreshCw size={14} className={aiLoading ? 'animate-spin' : ''} />
            <span>{aiLoading ? 'Loading...' : 'Regenerate'}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-all shadow-md"
          >
            <Printer size={14} />
            <span>Print Slip</span>
          </button>
        </div>
      </div>

      {/* ── Loading ── */}
      {aiLoading && (
        <div className="flex flex-col items-center justify-center py-24 space-y-5">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Sparkles size={28} className="text-white animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-purple-400/30 animate-ping" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-base font-bold text-slate-700 dark:text-slate-200">Advit is building your preference list...</p>
            <p className="text-xs text-slate-400">
              Analyzing CRL {user?.crlRank ? `#${user.crlRank.toLocaleString()}` : ''}
              {user?.category ? ` · ${user.category}` : ''}
              {user?.categoryRank ? ` · Cat. Rank #${user.categoryRank.toLocaleString()}` : ''}
              {user?.homeState ? ` · ${user.homeState}` : ''}
            </p>
          </div>
        </div>
      )}

      {/* ── Hard error ── */}
      {!aiLoading && error && (
        <div className="flex items-start space-x-3 p-5 rounded-2xl border border-rose-200 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-950/10">
          <AlertTriangle size={20} className="text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-rose-700 dark:text-rose-400">Could not generate AI suggestions</p>
            <p className="text-xs text-rose-600/80 dark:text-rose-400/70 mt-1">{error}</p>
            <button onClick={fetchAIChoices} className="mt-3 text-xs font-bold text-rose-600 dark:text-rose-400 underline">Try again</button>
          </div>
        </div>
      )}

      {/* ── AI Text Suggestions (shown when DB has no records but Gemini responded) ── */}
      {!aiLoading && !error && aiText && !hasTable && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 p-3 rounded-xl border border-purple-100 dark:border-purple-900/30 bg-purple-50/30 dark:bg-purple-950/10 print:hidden">
            <Info size={15} className="text-purple-500 flex-shrink-0" />
            <p className="text-xs text-purple-700 dark:text-purple-300">
              <strong>Advit (Gemini AI)</strong> generated these suggestions based on your rank profile from its training knowledge.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-purple-200 dark:border-purple-900/30 bg-white dark:bg-darkCard shadow-sm">
            <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-slate-100 dark:border-darkBorder">
              <BookOpen size={16} className="text-purple-500" />
              <h2 className="text-sm font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wide">
                Advit's Choice Filling Strategy
              </h2>
            </div>
            <ul className="space-y-0">
              {renderMarkdown(aiText)}
            </ul>
          </div>
        </div>
      )}

      {/* ── Structured Table (shown when DB returned matched rows) ── */}
      {!aiLoading && !error && hasTable && choices.length > 0 && (
        <>
          <div className="flex items-center space-x-3 p-3 rounded-xl border border-purple-100 dark:border-purple-900/30 bg-purple-50/30 dark:bg-purple-950/10 print:hidden">
            <Info size={15} className="text-purple-500 flex-shrink-0" />
            <p className="text-xs text-purple-700 dark:text-purple-300">
              <strong>Advit</strong> ranked these {choices.length} seats from your eligible DB cutoff matches. Re-order using ↑↓, then print your preference slip.
            </p>
          </div>

          {/* AI reasoning card above table */}
          {aiText && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard shadow-sm">
              <div className="flex items-center space-x-2 mb-3 pb-2 border-b border-slate-100 dark:border-darkBorder">
                <Sparkles size={14} className="text-purple-500" />
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Advit's Strategic Reasoning</span>
              </div>
              <ul className="space-y-0 max-h-48 overflow-y-auto pr-1">{renderMarkdown(aiText)}</ul>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/60 text-slate-400 uppercase font-extrabold text-2xs tracking-wider">
                  <th className="p-4 w-10">#</th>
                  <th className="p-4">Institute</th>
                  <th className="p-4">Branch / Programme</th>
                  <th className="p-4 text-center">Quota</th>
                  <th className="p-4 text-right">Closing Rank</th>
                  <th className="p-4 text-center">Round</th>
                  <th className="p-4 text-center">Tier</th>
                  <th className="p-4 text-center print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
                {choices.map((item, index) => (
                  <tr key={item.id ?? index} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="p-4">
                      <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-sm">
                        {index + 1}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-slate-900 dark:text-white text-xs">{item.college?.name || '—'}</div>
                      <div className="flex items-center space-x-1.5 mt-1">
                        <span className="text-3xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">{item.college?.type || '—'}</span>
                        <span className="text-3xs text-slate-400 font-mono">{item.college?.code || '—'}</span>
                      </div>
                    </td>
                    <td className="p-4 max-w-[220px]">
                      <span className="font-semibold text-brand-600 dark:text-brand-400 line-clamp-2">{item.branchName || '—'}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-3xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{item.quota || '—'}</span>
                    </td>
                    <td className="p-4 text-right font-mono font-black text-indigo-600 dark:text-indigo-400">
                      {item.closingRank ? item.closingRank.toLocaleString() : '—'}
                    </td>
                    <td className="p-4 text-center font-bold text-slate-500">R{item.expectedRound || '?'}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-3xs font-extrabold ${tierColors[item.tier] || tierColors['AI Suggested']}`}>
                        {item.tier}
                      </span>
                    </td>
                    <td className="p-4 print:hidden">
                      <div className="flex items-center justify-center space-x-1">
                        <button onClick={() => handleCopy(item.college?.code, index)} className="p-1.5 rounded-lg border border-slate-200 dark:border-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 transition-colors">
                          {copiedId === index ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                        </button>
                        <button onClick={() => moveUp(index)} disabled={index === 0} className="p-1.5 rounded-lg border border-slate-200 dark:border-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 disabled:opacity-30 transition-colors">
                          <ArrowUp size={12} />
                        </button>
                        <button onClick={() => moveDown(index)} disabled={index === choices.length - 1} className="p-1.5 rounded-lg border border-slate-200 dark:border-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 disabled:opacity-30 transition-colors">
                          <ArrowDown size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── Print layout ── */}
      <div className="hidden print:block">
        <div className="text-center mb-6 border-b-2 border-slate-900 pb-4">
          <h1 className="text-2xl font-bold">JoSAA Choice Filling Preference Slip</h1>
          <p className="text-xs mt-1">Candidate: {user?.name} · CRL Rank: #{user?.crlRank}{user?.categoryRank ? ` · Category Rank: #${user.categoryRank}` : ''}</p>
          <p className="text-xs italic text-slate-500">Generated by Advit — JoSAA AI Counsellor</p>
        </div>
        {hasTable ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-slate-400 bg-slate-100">
                <th className="p-2">Pref.</th><th className="p-2">Code</th><th className="p-2">Institute</th>
                <th className="p-2">Programme</th><th className="p-2">Quota</th><th className="p-2">Closing Rank</th>
              </tr>
            </thead>
            <tbody>
              {choices.map((item, i) => (
                <tr key={i} className="border-b border-slate-200">
                  <td className="p-2 font-bold">{i + 1}</td>
                  <td className="p-2 font-mono">{item.college?.code || '—'}</td>
                  <td className="p-2 font-bold">{item.college?.name || '—'}</td>
                  <td className="p-2">{item.branchName}</td>
                  <td className="p-2">{item.quota}</td>
                  <td className="p-2 font-mono">{item.closingRank?.toLocaleString() || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-xs whitespace-pre-wrap">{aiText}</div>
        )}
      </div>

    </div>
  );
};

export default ChoiceFilling;
