import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Tooltip from '../components/Tooltip';
import { 
  User, Award, MapPin, ShieldAlert, Sparkles, BookOpen, 
  ArrowRight, Heart, RefreshCw, BarChart2, CheckCircle2, Trash2, Bot, Loader2, X
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    crlRank: user?.crlRank || '',
    jeeMainRank: user?.jeeMainRank || '',
    jeeAdvancedRank: user?.jeeAdvancedRank || '',
    category: user?.category || 'OPEN',
    categoryRank: user?.categoryRank || '',
    gender: user?.gender || 'Gender-Neutral',
    pwd: user?.pwd || 'NO',
    homeState: user?.homeState || 'Andhra Pradesh',
  });

  const [savedPredictions, setSavedPredictions] = useState([]);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const [strategyOpen, setStrategyOpen] = useState(false);
  const [strategyLoading, setStrategyLoading] = useState(false);
  const [strategyText, setStrategyText] = useState('');

  const handleGetStrategy = async () => {
    setStrategyOpen(true);
    setStrategyLoading(true);
    try {
      const res = await api.post('/chat/explain-strategy', {
        branches: ['CSE', 'ECE', 'IT', 'EE'],
        instituteTypes: ['IIT', 'NIT', 'IIIT']
      });
      setStrategyText(res.data.explanation);
    } catch (err) {
      setStrategyText('Failed to generate counseling strategy report. Please update your profile ranks and try again.');
    } finally {
      setStrategyLoading(false);
    }
  };

  // Sample historical rank cutoffs data for visualization
  const trendData = [
    { year: '2021', IIT_CS: 1100, NIT_CS: 4500, IIIT_CS: 9800 },
    { year: '2022', IIT_CS: 1150, NIT_CS: 4700, IIIT_CS: 10200 },
    { year: '2023', IIT_CS: 1200, NIT_CS: 5100, IIIT_CS: 11500 },
    { year: '2024', IIT_CS: 1220, NIT_CS: 5250, IIIT_CS: 11900 },
    { year: '2025', IIT_CS: 1250, NIT_CS: 5400, IIIT_CS: 12300 },
  ];

  const fetchSavedPredictions = async () => {
    setLoadingPredictions(true);
    try {
      const response = await api.get('/predictions/saved');
      setSavedPredictions(response.data.predictions || []);
    } catch (err) {
      console.error('Error fetching saved predictions:', err);
    } finally {
      setLoadingPredictions(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSavedPredictions();
      setProfileData({
        name: user.name || '',
        crlRank: user.crlRank || '',
        jeeMainRank: user.jeeMainRank || '',
        jeeAdvancedRank: user.jeeAdvancedRank || '',
        category: user.category || 'OPEN',
        categoryRank: user.categoryRank || '',
        gender: user.gender || 'Gender-Neutral',
        pwd: user.pwd || 'NO',
        homeState: user.homeState || 'Andhra Pradesh',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');
    
    const processed = {
      ...profileData,
      crlRank: parseInt(profileData.crlRank, 10),
      jeeMainRank: profileData.jeeMainRank ? parseInt(profileData.jeeMainRank, 10) : undefined,
      jeeAdvancedRank: profileData.jeeAdvancedRank ? parseInt(profileData.jeeAdvancedRank, 10) : undefined,
      categoryRank: profileData.category !== 'OPEN' && profileData.categoryRank ? parseInt(profileData.categoryRank, 10) : null,
    };

    // Logical check: Category Rank must be less than CRL Rank
    if (processed.category !== 'OPEN' && processed.categoryRank) {
      if (processed.categoryRank >= processed.crlRank) {
        setErrorMsg('Category Rank must be strictly smaller than CRL Rank.');
        return;
      }
      if (processed.jeeMainRank && processed.categoryRank >= processed.jeeMainRank) {
        setErrorMsg('Category Rank must be strictly smaller than JEE Main Rank.');
        return;
      }
      if (processed.jeeAdvancedRank && processed.categoryRank >= processed.jeeAdvancedRank) {
        setErrorMsg('Category Rank must be strictly smaller than JEE Advanced Rank.');
        return;
      }
    }

    try {
      await updateProfile(processed);
      setMessage('Profile settings updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile');
    }
  };

  const handleDeleteSaved = async (id) => {
    try {
      await api.delete(`/predictions/saved/${id}`);
      setSavedPredictions((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error('Failed to delete saved prediction', err);
    }
  };

  const statesList = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Delhi', 'Jammu and Kashmir', 'Ladakh'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md">
            <Sparkles size={12} className="animate-spin-slow" />
            <span>AI Counseling Assistant Active</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Namaste, {user?.name}!
          </h1>
          <p className="max-w-2xl text-brand-100 text-sm sm:text-base">
            Get personalized reports, choice lists, and predict engineering colleges based on your CRL Rank <span className="font-bold underline text-white">#{user?.crlRank}</span>.
          </p>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/predictor"
              className="px-5 py-2.5 bg-white text-brand-600 rounded-xl text-sm font-bold shadow-md hover:bg-slate-50 transition-all flex items-center space-x-1"
            >
              <span>Predict Colleges</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/choice-filling"
              className="px-5 py-2.5 bg-brand-700/50 hover:bg-brand-700/80 text-white rounded-xl text-sm font-semibold border border-brand-500/30 transition-all"
            >
              Generate Choice List
            </Link>
            <button
              onClick={handleGetStrategy}
              className="px-5 py-2.5 bg-gradient-to-tr from-brand-500 to-indigo-500 hover:from-brand-400 hover:to-indigo-400 text-white rounded-xl text-sm font-extrabold shadow-md transition-all flex items-center space-x-1.5 focus:outline-none"
            >
              <Bot size={15} />
              <span>Get AI Counselling Strategy</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Stats / Profile Editor */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <User size={18} className="text-brand-500" />
                <span>My Academic Profile</span>
              </h2>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                {isEditing ? 'Cancel' : 'Edit Stats'}
              </button>
            </div>

            {message && (
              <div className="p-3 mb-4 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                {message}
              </div>
            )}
            
            {errorMsg && (
              <div className="p-3 mb-4 text-xs text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400 rounded-lg border border-red-100 dark:border-red-900/30">
                {errorMsg}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={profileData.name}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">CRL Rank</label>
                  <input
                    type="number"
                    name="crlRank"
                    required
                    value={profileData.crlRank}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">JEE Main Rank</label>
                    <input
                      type="number"
                      name="jeeMainRank"
                      value={profileData.jeeMainRank}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">JEE Advanced Rank</label>
                    <input
                      type="number"
                      name="jeeAdvancedRank"
                      value={profileData.jeeAdvancedRank}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Category</label>
                    <select
                      name="category"
                      value={profileData.category}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="OBC-NCL">OBC-NCL</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="EWS">EWS</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Category Rank</label>
                    <input
                      type="number"
                      name="categoryRank"
                      disabled={profileData.category === 'OPEN'}
                      value={profileData.category === 'OPEN' ? '' : profileData.categoryRank}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Home State</label>
                  <select
                    name="homeState"
                    value={profileData.homeState}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  >
                    {statesList.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Gender</label>
                    <select
                      name="gender"
                      value={profileData.gender}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    >
                      <option value="Gender-Neutral">Gender-Neutral</option>
                      <option value="Female-only">Female-only</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">PwD Status</label>
                    <select
                      name="pwd"
                      value={profileData.pwd}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    >
                      <option value="NO">No</option>
                      <option value="YES">Yes</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold transition-all shadow-md"
                >
                  Save Profile Statistics
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40">
                  <Award className="text-amber-500 h-9 w-9 p-1 bg-amber-500/10 rounded-lg" />
                  <div>
                    <p className="text-xs text-slate-400">Common Rank List (CRL)</p>
                    <p className="text-lg font-black text-slate-950 dark:text-slate-50">#{user?.crlRank}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40">
                    <p className="text-2xs text-slate-400 uppercase tracking-wide">Category</p>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{user?.category}</p>
                    {user?.category !== 'OPEN' && (
                      <p className="text-2xs text-brand-600">Rank: #{user?.categoryRank}</p>
                    )}
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40">
                    <p className="text-2xs text-slate-400 uppercase tracking-wide font-semibold">Home State</p>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate" title={user?.homeState}>{user?.homeState}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40">
                    <p className="text-2xs text-slate-400 uppercase tracking-wide">Gender</p>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{user?.gender}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40">
                    <p className="text-2xs text-slate-400 uppercase tracking-wide">PwD Reservation</p>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{user?.pwd}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-darkBorder/40 text-2xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">JEE Main Rank:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">#{user?.jeeMainRank || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">JEE Advanced Rank:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">#{user?.jeeAdvancedRank || 'N/A'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Middle & Right: Trend Analysis & Saved Predictions */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Trend Analysis */}
          <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-md">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2 mb-4">
              <BarChart2 size={18} className="text-indigo-500" />
              <span>Historical Cutoff Trends (Computer Science)</span>
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Average closing rank bounds across top IITs, NITs, and IIITs for the Open Gender-Neutral category.
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIIT" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0e8eed" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#0e8eed" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorNIT" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-darkBorder" />
                  <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 44, 0.9)', 
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                  />
                  <Area type="monotone" dataKey="IIT_CS" name="IIT CS Closing" stroke="#0e8eed" fillOpacity={1} fill="url(#colorIIT)" strokeWidth={2} />
                  <Area type="monotone" dataKey="NIT_CS" name="NIT CS Closing" stroke="#4f46e5" fillOpacity={1} fill="url(#colorNIT)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Saved Sessions & Predictions */}
          <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-md">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2 mb-4">
              <CheckCircle2 size={18} className="text-emerald-500" />
              <span>Saved Counselling Runs</span>
            </h2>

            {loadingPredictions ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading your history...</div>
            ) : savedPredictions.length === 0 ? (
              <div className="py-8 text-center border-2 border-dashed border-slate-100 dark:border-darkBorder rounded-xl">
                <p className="text-sm text-slate-400 mb-3">No saved predictions yet</p>
                <Link
                  to="/predictor"
                  className="inline-flex items-center space-x-1 px-4 py-2 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 text-xs font-bold rounded-lg border border-brand-100 dark:border-brand-900/30 transition-all"
                >
                  <span>Predict Now</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {savedPredictions.map((pred) => (
                  <div
                    key={pred._id}
                    className="p-4 rounded-xl border border-slate-100 dark:border-darkBorder/50 bg-slate-50/50 dark:bg-slate-900/40 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Prediction Run - Ranks: Main #{pred.inputs?.jeeMainRank || pred.inputs?.crlRank}, Adv #{pred.inputs?.jeeAdvancedRank || 'N/A'}
                      </p>
                      <p className="text-2xs text-slate-400">
                        Saved on: {new Date(pred.createdAt).toLocaleDateString()} at {new Date(pred.createdAt).toLocaleTimeString()} • Category: {pred.inputs?.category}
                      </p>
                      <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold mt-1">
                        Found {pred.predictionsCount || pred.recommendations?.length || 0} colleges matching preferences.
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/predictor?load=${pred._id}`}
                        className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-bold rounded-md transition-all"
                      >
                        Load Run
                      </Link>
                      <button
                        onClick={() => handleDeleteSaved(pred._id)}
                        className="p-1.5 text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-all"
                        title="Delete Session"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Strategy Explanation Modal */}
      {strategyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-darkBorder/60 flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-650 dark:text-brand-400">
                <Bot className="h-6 w-6 animate-pulse" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Personalized Counselling Strategy
                </h3>
              </div>
              <button
                onClick={() => setStrategyOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBorder transition focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
              {strategyLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-2" />
                  <span>Analyzing profile and preferences...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {strategyText}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-darkBorder/40 flex justify-end">
              <button
                onClick={() => setStrategyOpen(false)}
                className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-sm transition focus:outline-none"
              >
                Close Strategy Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
