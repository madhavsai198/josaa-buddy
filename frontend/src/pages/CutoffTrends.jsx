import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, BarChart2, BookOpen, AlertCircle, HelpCircle, Bot, Sparkles, Loader2 
} from 'lucide-react';

const CutoffTrends = () => {
  const { user } = useAuth();
  
  // Selection States
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [category, setCategory] = useState(user?.category || 'OPEN');
  const [quota, setQuota] = useState('AI');
  const [gender, setGender] = useState(user?.gender || 'Gender-Neutral');

  // Operational States
  const [loading, setLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [trendsData, setTrendsData] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // AI Counsellor Explanation
  const [aiLoading, setAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState('');

  // Fetch initial colleges list
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await api.get('/colleges');
        setColleges(response.data.colleges || []);
        if (response.data.colleges?.length > 0) {
          setSelectedCollege(response.data.colleges[0]._id);
        }
      } catch (err) {
        setErrorMsg('Failed to load colleges database.');
      }
    };
    fetchColleges();
  }, []);

  // Fetch branches dynamically based on college selection
  useEffect(() => {
    if (!selectedCollege) return;

    const fetchBranches = async () => {
      setBranchesLoading(true);
      try {
        const response = await api.get(`/predictions/branches?collegeId=${selectedCollege}`);
        setBranches(response.data.branches || []);
        if (response.data.branches?.length > 0) {
          setSelectedBranch(response.data.branches[0]);
        } else {
          setSelectedBranch('');
        }
      } catch (err) {
        console.error('Failed to load branches.');
      } finally {
        setBranchesLoading(false);
      }
    };
    fetchBranches();

    // Auto-adjust default quota (IITs only use All India quota)
    const college = colleges.find(c => c._id === selectedCollege);
    if (college) {
      if (college.type === 'IIT') {
        setQuota('AI');
      } else {
        setQuota('OS'); // NITs default to OS
      }
    }
  }, [selectedCollege, colleges]);

  const handleFetchTrends = async (e) => {
    e.preventDefault();
    if (!selectedCollege || !selectedBranch) {
      setErrorMsg('Please select a college and program branch first.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setAiExplanation('');
    setHasSearched(true);

    try {
      const response = await api.get('/predictions/trends', {
        params: {
          collegeId: selectedCollege,
          branchName: selectedBranch,
          category,
          quota,
          gender,
          round: 6
        }
      });
      setTrendsData(response.data.trends || []);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error fetching cutoff trend records.');
    } finally {
      setLoading(false);
    }
  };

  const handleAskAdvit = async () => {
    if (trendsData.length === 0) return;
    setAiLoading(true);
    setAiExplanation('');

    const collegeObj = colleges.find(c => c._id === selectedCollege);

    try {
      const response = await api.post('/chat/explain-trends', {
        collegeName: collegeObj?.name || 'Selected Institute',
        branchName: selectedBranch,
        category,
        quota,
        gender,
        trends: trendsData
      });
      setAiExplanation(response.data.explanation);
    } catch (err) {
      setAiExplanation('Advit could not analyze this trend right now. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  // Compute Year over Year changes
  const getTableRows = () => {
    return trendsData.map((curr, idx) => {
      let shift = '-';
      let shiftColor = 'text-slate-500';

      if (idx > 0) {
        const prev = trendsData[idx - 1];
        const diff = curr.closingRank - prev.closingRank;
        if (diff > 0) {
          shift = `+${diff} (Easier)`;
          shiftColor = 'text-emerald-600 dark:text-emerald-400 font-medium';
        } else if (diff < 0) {
          shift = `${diff} (Harder)`;
          shiftColor = 'text-rose-600 dark:text-rose-400 font-medium';
        } else {
          shift = '0 (Unchanged)';
        }
      }

      return {
        ...curr,
        shift,
        shiftColor
      };
    });
  };

  const selectedCollegeObj = colleges.find(c => c._id === selectedCollege);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center">
          <TrendingUp className="mr-2 text-brand-500 animate-pulse" />
          <span>10-Year JoSAA Cutoff Trends Analytics</span>
        </h1>
        <p className="text-sm text-slate-400">
          Track and analyze opening and closing ranks from 2016 to 2025 to structure a smarter choice-filling strategy.
        </p>
      </div>

      {/* Filter Card */}
      <form onSubmit={handleFetchTrends} className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* College Selection */}
          <div className="flex flex-col space-y-1">
            <label className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">College</label>
            <select
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {colleges.map(c => (
                <option key={c._id} value={c._id}>{c.name} ({c.type})</option>
              ))}
            </select>
          </div>

          {/* Branch Selection */}
          <div className="flex flex-col space-y-1">
            <label className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">Branch / Program</label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              disabled={branchesLoading || branches.length === 0}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-50"
            >
              {branchesLoading ? (
                <option>Loading branches...</option>
              ) : branches.length === 0 ? (
                <option>No programs found</option>
              ) : (
                branches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))
              )}
            </select>
          </div>

          {/* Category */}
          <div className="flex flex-col space-y-1">
            <label className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {['OPEN', 'OBC-NCL', 'SC', 'ST', 'EWS'].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Quota */}
          <div className="flex flex-col space-y-1">
            <label className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">Quota</label>
            <select
              value={quota}
              onChange={(e) => setQuota(e.target.value)}
              disabled={selectedCollegeObj?.type === 'IIT'}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-55"
            >
              {selectedCollegeObj?.type === 'IIT' ? (
                <option value="AI">AI (All India)</option>
              ) : (
                <>
                  <option value="OS">OS (Other State)</option>
                  <option value="HS">HS (Home State)</option>
                  <option value="AI">AI (All India)</option>
                </>
              )}
            </select>
          </div>

          {/* Gender */}
          <div className="flex flex-col space-y-1">
            <label className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">Gender Pool</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="Gender-Neutral">Gender-Neutral</option>
              <option value="Female-only">Female-only</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-1 py-2 px-6 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 focus:outline-none disabled:opacity-50 transition-all duration-150 shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin h-3 w-3" />
                <span>Querying Database...</span>
              </>
            ) : (
              <>
                <BarChart2 className="h-3 w-3" />
                <span>Fetch Historical Trends</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results View */}
      {hasSearched && (
        <div className="space-y-6">
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs flex items-center">
              <AlertCircle className="mr-2" size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {trendsData.length === 0 ? (
            <div className="p-12 text-center border border-slate-200 dark:border-darkBorder rounded-2xl bg-white dark:bg-darkCard">
              <HelpCircle className="mx-auto text-slate-300 dark:text-slate-700 h-10 w-10 mb-2" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No cutoffs found for this combination</h3>
              <p className="text-xs text-slate-400 mt-1">
                JoSAA may not have had allocations for this category, gender pool, or quota in the database.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Chart & Table Card (Spans 2 columns) */}
              <div className="lg:col-span-2 space-y-6 min-w-0">
                
                {/* Visual Chart */}
                <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
                    <TrendingUp size={16} className="text-brand-500 mr-1.5" />
                    <span>Cutoff Rank History (2016 - 2025)</span>
                  </h2>

                  <div className="h-72 w-full text-2xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={trendsData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-darkBorder/40" />
                        <XAxis dataKey="year" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" reversed />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            border: 'none', 
                            borderRadius: '8px', 
                            color: '#fff',
                            fontSize: '11px'
                          }} 
                        />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Line 
                          name="Closing Rank" 
                          type="monotone" 
                          dataKey="closingRank" 
                          stroke="#6366f1" 
                          strokeWidth={3} 
                          activeDot={{ r: 8 }} 
                        />
                        <Line 
                          name="Opening Rank" 
                          type="monotone" 
                          dataKey="openingRank" 
                          stroke="#06b6d4" 
                          strokeWidth={2} 
                          strokeDasharray="4 4"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-3xs text-center text-slate-400">
                    *Note: Ranks are plotted on a reversed scale. Higher peaks represent lower numeric ranks (more competitive).
                  </p>
                </div>

                {/* Comparative Grid Table */}
                <div className="rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm overflow-hidden">
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-darkBorder">
                    <h2 className="text-xs font-bold text-slate-900 dark:text-white">Comparative Table Summary</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50/50 dark:bg-darkCard text-slate-400 font-semibold">
                          <th className="p-3">Year</th>
                          <th className="p-3">Round</th>
                          <th className="p-3">Opening Rank</th>
                          <th className="p-3">Closing Rank</th>
                          <th className="p-3">YoY Shift (Closing)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-darkBorder/50">
                        {getTableRows().map((row) => (
                          <tr key={row._id} className="text-slate-700 dark:text-slate-300 hover:bg-slate-50/50 dark:hover:bg-darkBorder/10 transition-colors">
                            <td className="p-3 font-extrabold">{row.year}</td>
                            <td className="p-3 text-slate-500">Round {row.round}</td>
                            <td className="p-3 font-mono">{row.openingRank}</td>
                            <td className="p-3 font-mono font-bold text-brand-600 dark:text-brand-400">{row.closingRank}</td>
                            <td className={`p-3 text-2xs ${row.shiftColor}`}>{row.shift}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* AI Counselor Trends Interpreter Drawer (Spans 1 column) */}
              <div className="p-6 rounded-2xl border border-indigo-100 dark:border-darkBorder/80 bg-gradient-to-br from-white to-slate-50/50 dark:from-darkCard dark:to-slate-900/10 shadow-sm space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-lg">
                    <Bot size={18} className="animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">Advit's Trend Analysis</h3>
                    <p className="text-3xs text-slate-400">Generative AI counselor explanation</p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Let Advit evaluate this 10-year trend history against your category quotas and CRL rank to formulate an admissions tactic.
                </p>

                {aiExplanation ? (
                  <div className="p-4 rounded-xl border border-indigo-50 dark:border-indigo-950/40 bg-indigo-50/20 dark:bg-indigo-950/5 text-xs text-slate-600 dark:text-slate-300 space-y-2 whitespace-pre-line leading-relaxed max-h-96 overflow-y-auto">
                    {aiExplanation}
                  </div>
                ) : (
                  <button
                    onClick={handleAskAdvit}
                    disabled={aiLoading}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-md hover:shadow-indigo-500/20"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="animate-spin h-3.5 w-3.5" />
                        <span>Generating counseling logs...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>Analyze Trend with Advit</span>
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CutoffTrends;
