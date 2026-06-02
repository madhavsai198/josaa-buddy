import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Tooltip from '../components/Tooltip';
import { 
  Search, Sliders, CheckCircle2, Bookmark, Download, Printer, 
  HelpCircle, AlertCircle, ChevronDown, CheckSquare, Square, X, Bot, Loader2 
} from 'lucide-react';

const Predictor = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const savedId = searchParams.get('load');

  // Query/filter states
  const [inputs, setInputs] = useState({
    crlRank: user?.crlRank || 10000,
    jeeMainRank: user?.jeeMainRank || '',
    jeeAdvancedRank: user?.jeeAdvancedRank || '',
    category: user?.category || 'OPEN',
    categoryRank: user?.categoryRank || '',
    gender: user?.gender || 'Gender-Neutral',
    pwd: user?.pwd || 'NO',
    homeState: user?.homeState || 'Andhra Pradesh',
    instituteTypes: ['IIT', 'NIT', 'IIIT', 'GFTI'],
    branches: [],
  });

  const [branchInput, setBranchInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [results, setResults] = useState({
    dream: [],
    moderate: [],
    safe: []
  });
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'dream', 'moderate', 'safe'
  const [modalContent, setModalContent] = useState({ isOpen: false, title: '', text: '', loading: false });

  const handleExplainRec = async (item) => {
    setModalContent({ isOpen: true, title: `Why was this recommended?`, text: '', loading: true });
    try {
      const res = await api.post('/chat/explain-recommendation', { prediction: item });
      setModalContent(prev => ({ ...prev, text: res.data.explanation, loading: false }));
    } catch (err) {
      setModalContent(prev => ({ ...prev, text: 'Failed to retrieve explanation from Counsellor.', loading: false }));
    }
  };

  const handleExplainDecision = async (item) => {
    setModalContent({ isOpen: true, title: `Seat Action Strategy (Freeze, Float, or Slide)`, text: '', loading: true });
    try {
      const res = await api.post('/chat/explain-decision', { seat: item });
      setModalContent(prev => ({ ...prev, text: res.data.explanation, loading: false }));
    } catch (err) {
      setModalContent(prev => ({ ...prev, text: 'Failed to retrieve seat selection counselling advice.', loading: false }));
    }
  };

  useEffect(() => {
    if (savedId) {
      loadSavedSession(savedId);
    } else if (user) {
      setInputs({
        crlRank: user.crlRank || 10000,
        jeeMainRank: user.jeeMainRank || '',
        jeeAdvancedRank: user.jeeAdvancedRank || '',
        category: user.category || 'OPEN',
        categoryRank: user.categoryRank || '',
        gender: user.gender || 'Gender-Neutral',
        pwd: user.pwd || 'NO',
        homeState: user.homeState || 'Andhra Pradesh',
        instituteTypes: ['IIT', 'NIT', 'IIIT', 'GFTI'],
        branches: [],
      });
    }
  }, [user, savedId]);

  const loadSavedSession = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(`/predictions/saved/${id}`);
      const savedData = response.data.prediction;
      if (savedData) {
        setInputs(savedData.inputs);
        // Pre-loaded results
        if (savedData.recommendations) {
          categorizeResults(savedData.recommendations);
        } else {
          // If only inputs were saved, execute query
          executeQuery(savedData.inputs);
        }
      }
    } catch (err) {
      setErrorMsg('Failed to load saved session details.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'crlRank') {
        updated.jeeMainRank = value;
        updated.jeeAdvancedRank = value;
      }
      return updated;
    });
  };

  const toggleInstType = (type) => {
    setInputs((prev) => {
      const types = prev.instituteTypes.includes(type)
        ? prev.instituteTypes.filter((t) => t !== type)
        : [...prev.instituteTypes, type];
      return { ...prev, instituteTypes: types };
    });
  };

  const handleAddBranch = (e) => {
    e.preventDefault();
    if (branchInput.trim() && !inputs.branches.includes(branchInput.trim().toUpperCase())) {
      setInputs((prev) => ({
        ...prev,
        branches: [...prev.branches, branchInput.trim().toUpperCase()]
      }));
      setBranchInput('');
    }
  };

  const handleRemoveBranch = (branch) => {
    setInputs((prev) => ({
      ...prev,
      branches: prev.branches.filter((b) => b !== branch)
    }));
  };

  const executeQuery = async (queryInputs = inputs) => {
    setErrorMsg('');
    setSuccessMsg('');

    // Logical check: Category Rank must be less than CRL Rank
    if (queryInputs.category !== 'OPEN' && queryInputs.categoryRank) {
      const catRankNum = parseInt(queryInputs.categoryRank, 10);
      const crlRankNum = parseInt(queryInputs.crlRank, 10);

      if (catRankNum >= crlRankNum) {
        setErrorMsg('Category Rank must be strictly smaller than CRL Rank.');
        return;
      }
    }

    setLoading(true);
    try {
      // Ensure jeeMainRank and jeeAdvancedRank are synchronized with the crlRank inputted on this form
      const payload = {
        ...queryInputs,
        jeeMainRank: queryInputs.crlRank ? parseInt(queryInputs.crlRank, 10) : undefined,
        jeeAdvancedRank: queryInputs.crlRank ? parseInt(queryInputs.crlRank, 10) : undefined,
      };
      const response = await api.post('/predictions/predict', payload);
      categorizeResults(response.data.recommendations);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error occurred while running algorithm.');
    } finally {
      setLoading(false);
    }
  };

  const categorizeResults = (recommendations) => {
    const dream = recommendations.filter((r) => r.type === 'Dream');
    const moderate = recommendations.filter((r) => r.type === 'Moderate');
    const safe = recommendations.filter((r) => r.type === 'Safe');
    setResults({ dream, moderate, safe });
  };

  const handleSavePrediction = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const allRecs = [
        ...results.dream.map(r => ({ ...r, type: 'Dream' })),
        ...results.moderate.map(r => ({ ...r, type: 'Moderate' })),
        ...results.safe.map(r => ({ ...r, type: 'Safe' }))
      ];
      
      const payload = {
        inputs,
        recommendations: allRecs
      };

      await api.post('/predictions/save', payload);
      setSuccessMsg('Session and recommendations saved successfully to your dashboard!');
    } catch (err) {
      setErrorMsg('Failed to save counselling run.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const allRecommendations = [
    ...results.dream,
    ...results.moderate,
    ...results.safe
  ];

  const getActiveList = () => {
    if (activeTab === 'dream') return results.dream;
    if (activeTab === 'moderate') return results.moderate;
    if (activeTab === 'safe') return results.safe;
    return allRecommendations;
  };

  const statesList = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:p-0">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 dark:border-darkBorder/60 pb-5 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            AI College Prediction Engine
          </h1>
          <p className="text-sm text-slate-400">
            Historical Cutoffs Analyzer for JoSAA and CSAB Spot Rounds.
          </p>
        </div>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0">
          {allRecommendations.length > 0 && (
            <>
              <button
                onClick={handleSavePrediction}
                className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-xl transition-all"
              >
                <Bookmark size={15} />
                <span>Save Run</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-all shadow-md"
              >
                <Printer size={15} />
                <span>Download Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Forms & Inputs panel (Hidden in Print) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 print:hidden">
        {/* Left Side: Filter Form */}
        <div className="lg:col-span-1 p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-md space-y-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 flex items-center">
            <Sliders size={15} className="mr-1.5 text-brand-500" />
            <span>Search Parameters</span>
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">CRL Rank</label>
                <Tooltip title="CRL Rank" definition="Your Common Rank List rank" importance="Determines baseline eligibility" example="10000" />
              </div>
              <input
                type="number"
                name="crlRank"
                value={inputs.crlRank}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Category</label>
                <Tooltip title="Social Category" definition="OPEN, OBC-NCL, SC, ST, EWS" importance="Applies correct cutoff bounds" example="OBC-NCL" />
              </div>
              <select
                name="category"
                value={inputs.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-sm text-slate-900 dark:text-white"
              >
                <option value="OPEN">OPEN</option>
                <option value="OBC-NCL">OBC-NCL</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            {inputs.category !== 'OPEN' && (
              <div className="space-y-1">
                <div className="flex items-center">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Category Rank</label>
                </div>
                <input
                  type="number"
                  name="categoryRank"
                  value={inputs.categoryRank}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-sm text-slate-900 dark:text-white"
                  placeholder="Category Rank"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Gender</label>
                <select
                  name="gender"
                  value={inputs.gender}
                  onChange={handleInputChange}
                  className="w-full px-2 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-900 dark:text-white"
                >
                  <option value="Gender-Neutral">Gender-Neutral</option>
                  <option value="Female-only">Female-only</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">PwD Status</label>
                <select
                  name="pwd"
                  value={inputs.pwd}
                  onChange={handleInputChange}
                  className="w-full px-2 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-900 dark:text-white"
                >
                  <option value="NO">NO</option>
                  <option value="YES">YES</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Home State</label>
              <select
                name="homeState"
                value={inputs.homeState}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-sm text-slate-900 dark:text-white"
              >
                {statesList.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Institute Type Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-darkBorder/60">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide block">Preferred Institutes</label>
              <div className="grid grid-cols-2 gap-2">
                {['IIT', 'NIT', 'IIIT', 'GFTI'].map((type) => {
                  const isChecked = inputs.instituteTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleInstType(type)}
                      className={`flex items-center space-x-2 p-2 rounded-lg border text-xs font-semibold transition-all ${
                        isChecked 
                          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400' 
                          : 'border-slate-200 dark:border-darkBorder hover:bg-slate-50 dark:hover:bg-darkBorder/40 text-slate-500'
                      }`}
                    >
                      {isChecked ? <CheckCircle2 size={13} className="text-brand-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-darkBorder"></div>}
                      <span>{type}s</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branches Filter */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-darkBorder/60">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide block">Preferred Branches</label>
              <form onSubmit={handleAddBranch} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. CSE, ME"
                  value={branchInput}
                  onChange={(e) => setBranchInput(e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold"
                >
                  Add
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {inputs.branches.map((b) => (
                  <span
                    key={b}
                    onClick={() => handleRemoveBranch(b)}
                    className="cursor-pointer px-2 py-1 bg-slate-100 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-950/30 text-slate-700 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 text-2xs rounded-full border border-slate-200/50 dark:border-darkBorder flex items-center space-x-1"
                  >
                    <span>{b}</span>
                    <span>×</span>
                  </span>
                ))}
                {inputs.branches.length === 0 && (
                  <span className="text-2xs text-slate-400 italic">All branches selected</span>
                )}
              </div>
            </div>

            <button
              onClick={() => executeQuery()}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex justify-center items-center space-x-1"
            >
              <Search size={14} />
              <span>{loading ? 'Analyzing data...' : 'Run Prediction Engine'}</span>
            </button>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="lg:col-span-3 space-y-6 min-w-0">
          {successMsg && (
            <div className="p-3 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400 rounded-lg border border-red-100 dark:border-red-900/30">
              {errorMsg}
            </div>
          )}

          {/* Probability Explanation Widget */}
          <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-950/10 flex items-start space-x-3 text-xs text-indigo-700 dark:text-indigo-300">
            <AlertCircle size={16} className="mt-0.5 text-indigo-500 flex-shrink-0" />
            <div>
              <span className="font-extrabold uppercase text-2xs tracking-wide block mb-1">Counsellor Insights</span>
              <p className="leading-relaxed">
                We compare your CRL & Category ranks against historical opening-closing bounds. 
                <strong> Dream</strong> = Very tough, requires cutoffs to shift. 
                <strong> Moderate</strong> = Balanced chance, likely rounds 3-6. 
                <strong> Safe</strong> = Highly probable seat.
              </p>
            </div>
          </div>

          {/* Tabs */}
          {allRecommendations.length > 0 && (
            <div className="flex border-b border-slate-200 dark:border-darkBorder/60">
              {[
                { id: 'all', label: `All Recommendations (${allRecommendations.length})` },
                { id: 'dream', label: `Dream (${results.dream.length})`, color: 'text-amber-500 border-amber-500' },
                { id: 'moderate', label: `Moderate (${results.moderate.length})`, color: 'text-brand-500 border-brand-500' },
                { id: 'safe', label: `Safe (${results.safe.length})`, color: 'text-emerald-500 border-emerald-500' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-all mr-4 focus:outline-none ${
                    activeTab === tab.id
                      ? tab.id === 'all'
                        ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                        : tab.color
                      : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Results Table/Cards */}
          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-sm font-semibold">Running statistical matching algorithm...</p>
            </div>
          ) : getActiveList().length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-darkBorder rounded-2xl bg-white dark:bg-darkCard">
              <p className="text-sm text-slate-400">No predictions matching filters yet. Click "Run Prediction Engine".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getActiveList().map((item, index) => {
                let probColor = 'bg-red-500/10 text-red-600 dark:text-red-400';
                let probLabel = 'Dream';
                if (item.type === 'Moderate') {
                  probColor = 'bg-brand-500/10 text-brand-600 dark:text-brand-400';
                  probLabel = 'Moderate';
                } else if (item.type === 'Safe') {
                  probColor = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
                  probLabel = 'Safe';
                }

                return (
                  <div
                    key={index}
                    className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-2xs font-extrabold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md">
                          {item.college?.type || 'IIT'} Code: {item.college?.code || '101'}
                        </span>
                        <span className={`text-2xs font-bold px-2 py-0.5 rounded-md ${probColor}`}>
                          {probLabel} ({item.probability}%)
                        </span>
                      </div>
                      
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base leading-snug">
                        {item.college?.name || 'Indian Institute of Technology'}
                      </h3>
                      <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold mt-1">
                        {item.branchName || 'Computer Science and Engineering'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-darkBorder/40 grid grid-cols-3 gap-2 text-2xs text-slate-500 dark:text-slate-400">
                      <div>
                        <span className="block text-slate-400">Expected Round</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Round {item.expectedRound || '6'}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Quota Applied</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{item.quota || 'OS'}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Closing Rank</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">#{item.closingRank || '12000'}</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-darkBorder/40 flex gap-2 print:hidden">
                      <button
                        onClick={() => handleExplainRec(item)}
                        className="flex-1 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-2xs font-bold rounded-lg transition"
                      >
                        Why Recommended?
                      </button>
                      <button
                        onClick={() => handleExplainDecision(item)}
                        className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-850/60 text-slate-700 dark:text-slate-300 text-2xs font-bold rounded-lg border border-slate-200/50 dark:border-slate-800 transition"
                      >
                        Action Advisor
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Print View Only (Hidden in screen) */}
      <div className="hidden print:block">
        <div className="text-center mb-8 border-b-2 border-slate-900 pb-4">
          <h1 className="text-2xl font-black">JoSAA AI Counselling Prediction Report</h1>
          <p className="text-xs">Generated for {user?.name} on {new Date().toLocaleDateString()}</p>
          <div className="mt-4 text-xs grid grid-cols-4 gap-2 text-left">
            <div><strong>CRL Rank:</strong> #{inputs.crlRank}</div>
            <div><strong>Category:</strong> {inputs.category}</div>
            <div><strong>Home State:</strong> {inputs.homeState}</div>
            <div><strong>Gender Pool:</strong> {inputs.gender}</div>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-slate-300 bg-slate-100">
              <th className="p-2">College Name</th>
              <th className="p-2">Academic Program</th>
              <th className="p-2">Quota</th>
              <th className="p-2">Expected Round</th>
              <th className="p-2">Closing Rank</th>
              <th className="p-2">Chance</th>
            </tr>
          </thead>
          <tbody>
            {allRecommendations.map((item, index) => (
              <tr key={index} className="border-b border-slate-200">
                <td className="p-2 font-bold">{item.college?.name}</td>
                <td className="p-2">{item.branchName}</td>
                <td className="p-2">{item.quota}</td>
                <td className="p-2">Round {item.expectedRound}</td>
                <td className="p-2">#{item.closingRank}</td>
                <td className="p-2">{item.type} ({item.probability}%)</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Advisor Explanation Modal */}
      {modalContent.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-darkBorder/60 flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-650 dark:text-brand-400">
                <Bot className="h-6 w-6 animate-pulse" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {modalContent.title}
                </h3>
              </div>
              <button
                onClick={() => setModalContent(prev => ({ ...prev, isOpen: false }))}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBorder transition focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {modalContent.loading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-2" />
                  <span>Consulting Advit, our AI Counselor...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {modalContent.text}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-darkBorder/40 flex justify-end">
              <button
                onClick={() => setModalContent(prev => ({ ...prev, isOpen: false }))}
                className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-sm transition focus:outline-none"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Predictor;
