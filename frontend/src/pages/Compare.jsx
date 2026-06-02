import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Search, Scale, ShieldAlert, Award, Star, CheckCircle, Info, Bot, Loader2, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, Legend, ResponsiveContainer } from 'recharts';

const Compare = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQueries, setSearchQueries] = useState(['', '']);
  const [selectedColleges, setSelectedColleges] = useState([null, null]);
  const [branches, setBranches] = useState([[], []]);
  const [selectedBranches, setSelectedBranches] = useState(['', '']);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const fetchCollegeBranches = async (index, collegeId) => {
    try {
      const res = await api.get(`/predictions/branches?collegeId=${collegeId}`);
      setBranches((prev) => {
        const updated = [...prev];
        updated[index] = res.data.branches || [];
        return updated;
      });
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const handleExplainComparison = async () => {
    if (!selectedColleges[0] || !selectedColleges[1]) return;
    setAiOpen(true);
    setAiLoading(true);
    try {
      const res = await api.post('/chat/explain-comparison', {
        collegeAId: selectedColleges[0]._id,
        collegeBId: selectedColleges[1]._id,
        branchA: selectedBranches[0],
        branchB: selectedBranches[1]
      });
      setAiExplanation(res.data.explanation);
    } catch (err) {
      setAiExplanation('Failed to generate comparative counseling strategy. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const response = await api.get('/colleges');
      setColleges(response.data.colleges || []);
    } catch (err) {
      console.error('Error fetching colleges:', err);
      // Fallback mocks
      setColleges([
        { _id: '1', name: 'IIT Bombay', code: '101', type: 'IIT', NIRF: 3, averagePackage: 23.5, highestPackage: 150, codingCulture: 'Outstanding. Heavy participation in GSOC, ICPC, and active software/AI cells.', hostelFacilities: 'Average rooms, high speed LAN/Wi-Fi, multi-cuisine mess food, sports complex access.', location: 'Mumbai, Maharashtra' },
        { _id: '2', name: 'IIT Delhi', code: '102', type: 'IIT', NIRF: 2, averagePackage: 22.8, highestPackage: 140, codingCulture: 'Exceptional. Top tier algorithms classes, high competitive coding engagement.', hostelFacilities: 'Renovated wings, stable internet, excellent canteen spots, gym rooms.', location: 'New Delhi, Delhi' },
        { _id: '3', name: 'IIT Madras', code: '103', type: 'IIT', NIRF: 1, averagePackage: 21.0, highestPackage: 120, codingCulture: 'Superb focus on research and deep tech start-ups, robotics club.', hostelFacilities: 'Scenic green campus, good standard hostels, strict eco rules.', location: 'Chennai, Tamil Nadu' },
        { _id: '4', name: 'NIT Trichy', code: '201', type: 'NIT', NIRF: 9, averagePackage: 15.8, highestPackage: 75, codingCulture: 'Very strong competitive programming groups, annual technical symposia Pragyan.', hostelFacilities: 'Spacious hostels (Mega Mess), high speed internet, standard room units.', location: 'Tiruchirappalli, Tamil Nadu' },
        { _id: '5', name: 'NIT Surathkal', code: '202', type: 'NIT', NIRF: 12, averagePackage: 14.5, highestPackage: 68, codingCulture: 'Great coding culture with beachside hackathons, active open-source club (NITK).', hostelFacilities: 'Private beach access, good standard hostels, block-wise food choices.', location: 'Surathkal, Karnataka' },
        { _id: '6', name: 'IIIT Allahabad', code: '301', type: 'IIIT', NIRF: 80, averagePackage: 20.2, highestPackage: 90, codingCulture: 'Extremely rigorous competitive coding environment. Highly placed graduates.', hostelFacilities: 'Modern air-conditioned labs, single occupancy rooms for final years.', location: 'Allahabad, Uttar Pradesh' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCollege = (index, college) => {
    setSelectedColleges((prev) => {
      const updated = [...prev];
      updated[index] = college;
      return updated;
    });
    setSearchQueries((prev) => {
      const updated = [...prev];
      updated[index] = '';
      return updated;
    });
    setSelectedBranches((prev) => {
      const updated = [...prev];
      updated[index] = '';
      return updated;
    });
    fetchCollegeBranches(index, college._id);
    setActiveDropdown(null);
  };

  const removeCollege = (index) => {
    setSelectedColleges((prev) => {
      const updated = [...prev];
      updated[index] = null;
      return updated;
    });
    setBranches((prev) => {
      const updated = [...prev];
      updated[index] = [];
      return updated;
    });
    setSelectedBranches((prev) => {
      const updated = [...prev];
      updated[index] = '';
      return updated;
    });
  };

  const getFilteredColleges = (query) => {
    if (!query) return [];
    return colleges.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  // Chart data formatting
  const getChartData = () => {
    return selectedColleges
      .filter((c) => c !== null)
      .map((c) => ({
        name: c.name,
        'Average Package (LPA)': c.averagePackage || 0,
        'Highest Package (LPA)': c.highestPackage || 0,
      }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center">
          <Scale className="mr-2 text-brand-500" />
          <span>College Comparison Portal</span>
        </h1>
        <p className="text-sm text-slate-400">
          Compare placements, NIRF ratings, competitive programming culture, and hostel infrastructure side by side.
        </p>
      </div>

      {/* College Search Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map((index) => (
          <div key={index} className="relative p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Select College {index + 1}
            </label>
            
            {selectedColleges[index] ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-xl bg-brand-50/50 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-900/30">
                  <div>
                    <span className="text-2xs font-extrabold text-brand-500 uppercase tracking-wider block">
                      {selectedColleges[index].type}
                    </span>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {selectedColleges[index].name}
                    </span>
                  </div>
                  <button
                    onClick={() => removeCollege(index)}
                    className="text-xs font-bold text-red-500 hover:underline"
                  >
                    Change
                  </button>
                </div>

                {/* Branch Selection Dropdown */}
                <div>
                  <label className="block text-2xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Select Branch (Optional)
                  </label>
                  <select
                    value={selectedBranches[index]}
                    onChange={(e) => {
                      setSelectedBranches((prev) => {
                        const updated = [...prev];
                        updated[index] = e.target.value;
                        return updated;
                      });
                    }}
                    className="block w-full py-2 px-3 border border-slate-250 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="">-- General College Level --</option>
                    {branches[index]?.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Type college name (e.g. IIT Bombay, NIT Trichy)..."
                  value={searchQueries[index]}
                  onFocus={() => setActiveDropdown(index)}
                  onChange={(e) => {
                    const q = [...searchQueries];
                    q[index] = e.target.value;
                    setSearchQueries(q);
                    setActiveDropdown(index);
                  }}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-darkBorder rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none"
                />

                {activeDropdown === index && searchQueries[index] && (
                  <div className="absolute z-20 top-full left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-lg border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard shadow-lg">
                    {getFilteredColleges(searchQueries[index]).length === 0 ? (
                      <div className="p-3 text-xs text-slate-400">No matching colleges found</div>
                    ) : (
                      getFilteredColleges(searchQueries[index]).map((c) => (
                        <button
                          key={c._id}
                          onClick={() => handleSelectCollege(index, c)}
                          className="w-full text-left p-3 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-darkBorder"
                        >
                          <strong className="text-slate-950 dark:text-white">{c.name}</strong> ({c.location})
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Comparison Grid */}
      {selectedColleges[0] || selectedColleges[1] ? (
        <div className="space-y-8">
          {selectedColleges[0] && selectedColleges[1] && (
            <div className="flex justify-end print:hidden">
              <button
                onClick={handleExplainComparison}
                className="flex items-center space-x-1.5 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all focus:outline-none"
              >
                <Bot size={15} />
                <span>Explain Comparison with AI</span>
              </button>
            </div>
          )}
          
          {/* Package Chart */}
          {selectedColleges[0] && selectedColleges[1] && (
            <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Package Comparison (LPA)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-darkBorder" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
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
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="Average Package (LPA)" fill="#0e8eed" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Highest Package (LPA)" fill="#818cf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Details Table */}
          <div className="overflow-hidden border border-slate-200 dark:border-darkBorder rounded-2xl shadow-sm bg-white dark:bg-darkCard">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/60">
                  <th className="p-4 w-1/4 font-extrabold text-slate-400 text-xs uppercase">Feature</th>
                  <th className="p-4 w-3/8 font-extrabold text-slate-950 dark:text-white text-xs uppercase">
                    {selectedColleges[0] ? selectedColleges[0].name : 'Select College 1'}
                  </th>
                  <th className="p-4 w-3/8 font-extrabold text-slate-950 dark:text-white text-xs uppercase">
                    {selectedColleges[1] ? selectedColleges[1].name : 'Select College 2'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
                
                {/* Branch Option */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Selected Branch</td>
                  <td className="p-4">
                    {selectedColleges[0] ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-500/10 text-brand-650 dark:text-brand-400 font-extrabold text-xs whitespace-normal max-w-xs">
                        {selectedBranches[0] || 'General College Level'}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="p-4">
                    {selectedColleges[1] ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-500/10 text-brand-650 dark:text-brand-400 font-extrabold text-xs whitespace-normal max-w-xs">
                        {selectedBranches[1] || 'General College Level'}
                      </span>
                    ) : '—'}
                  </td>
                </tr>

                {/* NIRF Rank */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">NIRF Ranking</td>
                  <td className="p-4">
                    {selectedColleges[0] ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 font-extrabold text-xs">
                        #{selectedColleges[0].NIRF || selectedColleges[0].nirf || 'N/A'}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="p-4">
                    {selectedColleges[1] ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 font-extrabold text-xs">
                        #{selectedColleges[1].NIRF || selectedColleges[1].nirf || 'N/A'}
                      </span>
                    ) : '—'}
                  </td>
                </tr>

                {/* Avg Package */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Average Package</td>
                  <td className="p-4">
                    {selectedColleges[0] ? (
                      <strong className="text-slate-900 dark:text-white">{selectedColleges[0].averagePackage} LPA</strong>
                    ) : '—'}
                  </td>
                  <td className="p-4">
                    {selectedColleges[1] ? (
                      <strong className="text-slate-900 dark:text-white">{selectedColleges[1].averagePackage} LPA</strong>
                    ) : '—'}
                  </td>
                </tr>

                {/* Highest Package */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Highest Package</td>
                  <td className="p-4">
                    {selectedColleges[0] ? (
                      <strong className="text-slate-900 dark:text-white">{selectedColleges[0].highestPackage} LPA</strong>
                    ) : '—'}
                  </td>
                  <td className="p-4">
                    {selectedColleges[1] ? (
                      <strong className="text-slate-900 dark:text-white">{selectedColleges[1].highestPackage} LPA</strong>
                    ) : '—'}
                  </td>
                </tr>

                {/* Coding Culture */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Coding Culture</td>
                  <td className="p-4 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                    {selectedColleges[0] ? selectedColleges[0].codingCulture : '—'}
                  </td>
                  <td className="p-4 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                    {selectedColleges[1] ? selectedColleges[1].codingCulture : '—'}
                  </td>
                </tr>

                {/* Hostels */}
                <tr>
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Hostel Facilities</td>
                  <td className="p-4 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                    {selectedColleges[0] ? selectedColleges[0].hostelFacilities : '—'}
                  </td>
                  <td className="p-4 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                    {selectedColleges[1] ? selectedColleges[1].hostelFacilities : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-darkBorder rounded-2xl">
          <p className="text-slate-400">Please choose at least one engineering college to compare metrics.</p>
        </div>
      )}
      {/* AI Comparison Explanation Modal */}
      {aiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-darkBorder/60 flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-650 dark:text-brand-400">
                <Bot className="h-6 w-6 animate-pulse" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Counsellor Comparison Analysis
                </h3>
              </div>
              <button
                onClick={() => setAiOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBorder transition focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {aiLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-2" />
                  <span>Generating comparative advice...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {aiExplanation}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-darkBorder/40 flex justify-end">
              <button
                onClick={() => setAiOpen(false)}
                className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-sm transition focus:outline-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Compare;
