import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Tooltip from '../components/Tooltip';
import { Sparkles, ArrowRight, Save } from 'lucide-react';

const Onboarding = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    jeeMainRank: user?.jeeMainRank || '',
    jeeAdvancedRank: user?.jeeAdvancedRank || '',
    crlRank: user?.crlRank === 999999 ? '' : (user?.crlRank || ''),
    category: user?.category || 'OPEN',
    categoryRank: user?.categoryRank || '',
    gender: user?.gender || 'Gender-Neutral',
    pwd: user?.pwd || 'NO',
    homeState: user?.homeState || 'Andhra Pradesh',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If user somehow doesn't have 999999 as crlRank, they shouldn't be here
  useEffect(() => {
    if (user && user.crlRank !== 999999) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const statesList = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

  const categoriesList = ['OPEN', 'OBC-NCL', 'SC', 'ST', 'EWS'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.crlRank) {
      setErrorMsg('Please fill in all mandatory fields (Name, CRL Rank)');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    // Pre-process numeric ranks
    const processedData = {
      ...formData,
      jeeMainRank: formData.jeeMainRank ? parseInt(formData.jeeMainRank, 10) : undefined,
      jeeAdvancedRank: formData.jeeAdvancedRank ? parseInt(formData.jeeAdvancedRank, 10) : undefined,
      crlRank: parseInt(formData.crlRank, 10),
      categoryRank: formData.categoryRank ? parseInt(formData.categoryRank, 10) : undefined,
    };

    // Logical check: Category Rank must be less than CRL Rank
    if (processedData.category !== 'OPEN' && processedData.categoryRank) {
      if (processedData.categoryRank >= processedData.crlRank) {
        setErrorMsg('Category Rank must be strictly smaller than CRL Rank.');
        setLoading(false);
        return;
      }
      if (processedData.jeeMainRank && processedData.categoryRank >= processedData.jeeMainRank) {
        setErrorMsg('Category Rank must be strictly smaller than JEE Main Rank.');
        setLoading(false);
        return;
      }
      if (processedData.jeeAdvancedRank && processedData.categoryRank >= processedData.jeeAdvancedRank) {
        setErrorMsg('Category Rank must be strictly smaller than JEE Advanced Rank.');
        setLoading(false);
        return;
      }
    }

    try {
      await updateProfile(processedData);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Profile update failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden bg-[#fafafa] dark:bg-darkBg">
      <div className="absolute top-0 -left-4 w-96 h-96 bg-brand-500/10 dark:bg-brand-500/5 rounded-full filter blur-3xl opacity-70"></div>
      <div className="absolute bottom-0 right-4 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl opacity-70"></div>

      <div className="w-full max-w-2xl space-y-8 z-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-brand-100 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-2xl shadow-inner mb-4">
            <Sparkles size={24} className="animate-pulse" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Complete Your Profile
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please provide your JEE ranks and details to use the AI Counselling Assistant.
          </p>
        </div>

        <div className="p-8 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white/80 dark:bg-darkCard/80 backdrop-blur-xl shadow-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400 rounded-lg border border-red-100 dark:border-red-900/30">
                {errorMsg}
              </div>
            )}

            {/* Account Details */}
            <div className="border-b border-slate-100 dark:border-darkBorder/60 pb-5">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 flex items-center">
                <span className="w-1.5 h-4 bg-brand-500 rounded-full mr-2"></span>
                1. Basic Info
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                    placeholder="Aryan Kumar"
                  />
                </div>
              </div>
            </div>

            {/* JEE Rank Stats */}
            <div className="border-b border-slate-100 dark:border-darkBorder/60 pb-5">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 flex items-center">
                <span className="w-1.5 h-4 bg-indigo-500 rounded-full mr-2"></span>
                2. JEE Scores & Ranks
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      CRL Rank *
                    </label>
                    <Tooltip
                      title="Common Rank List (CRL)"
                      definition="The overall rank scored across all Indian engineering candidates without any category benefits applied."
                      importance="Most predictions for open/general seats use CRL rank. For categories, seat allocation lists still utilize CRL relative thresholds."
                      example="12543"
                    />
                  </div>
                  <input
                    type="number"
                    name="crlRank"
                    required
                    value={formData.crlRank}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                    placeholder="CRL Rank"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      JEE Main Rank
                    </label>
                    <Tooltip
                      title="JEE Main Rank"
                      definition="The rank calculated based on NTA score used for admission to NITs, IIITs, and GFTIs."
                      importance="Critical for selecting NIT and IIIT placements."
                      example="15000"
                    />
                  </div>
                  <input
                    type="number"
                    name="jeeMainRank"
                    value={formData.jeeMainRank}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                    placeholder="JEE Main Rank"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      JEE Advanced Rank
                    </label>
                    <Tooltip
                      title="JEE Advanced Rank"
                      definition="Rank based on your scores in JEE Advanced, which determines qualification to IITs."
                      importance="Only relevant if you qualified JEE Main and sat for JEE Advanced. Used for all IIT seat allocations."
                      example="4500"
                    />
                  </div>
                  <input
                    type="number"
                    name="jeeAdvancedRank"
                    value={formData.jeeAdvancedRank}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                    placeholder="JEE Advanced Rank"
                  />
                </div>
              </div>
            </div>

            {/* Demographics & Quota */}
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 flex items-center">
                <span className="w-1.5 h-4 bg-emerald-500 rounded-full mr-2"></span>
                3. Reservation & Quotas
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Category
                    </label>
                    <Tooltip
                      title="Category / Caste reservation"
                      definition="The social category you belong to. Options are OPEN, OBC-NCL, SC, ST, EWS."
                      importance="Determines which specific cutoff ranks apply to you. Category seats are reserved separately."
                      example="OBC-NCL"
                    />
                  </div>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat} className="text-slate-900">{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Category Rank (If Reserved)
                    </label>
                    <Tooltip
                      title="Category Rank"
                      definition="Your rank computed specifically within your category peers."
                      importance="JoSAA allocation for SC/ST/OBC/EWS seats is done directly using Category Ranks."
                      example="2400"
                    />
                  </div>
                  <input
                    type="number"
                    name="categoryRank"
                    disabled={formData.category === 'OPEN'}
                    value={formData.category === 'OPEN' ? '' : formData.categoryRank}
                    onChange={handleChange}
                    className="disabled:opacity-50 block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                    placeholder={formData.category === 'OPEN' ? "Not Applicable" : "Category Rank"}
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Gender Pool
                    </label>
                    <Tooltip
                      title="Gender Pool Reservation"
                      definition="JoSAA creates a separate female-only seat pool (supernumerary) to improve diversity, alongside the Gender-Neutral pool."
                      importance="Closing ranks are generally significantly higher (easier to get in) for Female Candidates."
                      example="Female"
                    />
                  </div>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                  >
                    <option value="Gender-Neutral" className="text-slate-900">Gender-Neutral (Open to all)</option>
                    <option value="Female-only" className="text-slate-900">Female-Only Pool (Supernumerary)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      PwD Status
                    </label>
                    <Tooltip
                      title="Persons with Disability (PwD)"
                      definition="A status indicating physical disabilities (>40% impairment verified by a board)."
                      importance="Gives eligibility for 5% horizontal reservation in every category. Ranks are listed as PwD ranks."
                      example="YES"
                    />
                  </div>
                  <select
                    name="pwd"
                    value={formData.pwd}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                  >
                    <option value="NO" className="text-slate-900">No (General Seats)</option>
                    <option value="YES" className="text-slate-900">Yes (PwD Quota Seats)</option>
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <div className="flex items-center">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Home State (12th Board State)
                    </label>
                    <Tooltip
                      title="Home State Quota"
                      definition="The state from which you completed your Class 12 board examination."
                      importance="Crucial for NITs and some IIITs. 50% of the seats at NITs are reserved for candidates with Home State quota."
                      example="Maharashtra"
                    />
                  </div>
                  <select
                    name="homeState"
                    value={formData.homeState}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-slate-200 dark:border-darkBorder rounded-lg bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                  >
                    {statesList.map((state) => (
                      <option key={state} value={state} className="text-slate-900">{state}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 transition-all duration-150 shadow-md hover:shadow-brand-500/25"
            >
              {loading ? (
                <span>Saving Profile...</span>
              ) : (
                <>
                  <span>Complete Registration</span>
                  <Save size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
