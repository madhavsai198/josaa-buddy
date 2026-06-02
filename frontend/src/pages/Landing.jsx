import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Sparkles, TrendingUp, Target, Bot } from 'lucide-react';

const Landing = () => {
  const { user, loading } = useAuth();

  // If user is already authenticated, send them straight to dashboard
  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-slate-50 dark:bg-darkBg">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-brand-400/20 dark:bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-indigo-400/20 dark:bg-indigo-500/10 blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 relative z-10">
        
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/50 text-brand-600 dark:text-brand-400 text-sm font-bold animate-fade-in-up">
            <Sparkles size={16} className="animate-pulse" />
            <span>Smarter Choices, Better Future</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-tight animate-fade-in-up animation-delay-100">
            Navigate Your Engineering Dreams with <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
              JoSAA AI Counsellor
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            Stop guessing your admission chances. Leverage 10 years of historical cutoff data and our intelligent Generative AI to map out the perfect choice-filling strategy.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-fade-in-up animation-delay-300">
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-2xl font-bold text-lg transition-all shadow-lg hover:shadow-brand-500/25 flex items-center justify-center space-x-2 group"
            >
              <span>Start Your Counselling</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-darkCard hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-darkBorder rounded-2xl font-bold text-lg transition-all shadow-sm flex items-center justify-center"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 animate-fade-in-up animation-delay-400">
          
          <div className="p-8 rounded-3xl bg-white/60 dark:bg-darkCard/60 border border-slate-200/50 dark:border-darkBorder/50 backdrop-blur-xl shadow-sm hover:shadow-md transition-all">
            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mb-6">
              <TrendingUp size={28} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">Predict Precision</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Instantly see your probability of admission into IITs, NITs, and IIITs based on deep historical trends and your specific category rank.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white/60 dark:bg-darkCard/60 border border-slate-200/50 dark:border-darkBorder/50 backdrop-blur-xl shadow-sm hover:shadow-md transition-all">
            <div className="w-14 h-14 bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center mb-6">
              <Bot size={28} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">AI Agent Advisory</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Chat directly with Advit, our custom AI model trained on years of JoSAA data, to get personalized seat strategies.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white/60 dark:bg-darkCard/60 border border-slate-200/50 dark:border-darkBorder/50 backdrop-blur-xl shadow-sm hover:shadow-md transition-all">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
              <Target size={28} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">Choice Optimization</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Auto-generate an optimized choice-filling priority list that maximizes your chances for your dream branch.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Landing;
