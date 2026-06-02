import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Upload, Database, Users, Settings, Award, BarChart, 
  Trash2, AlertCircle, FileText, CheckCircle2, RefreshCw 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    usersCount: 0,
    collegesCount: 0,
    cutoffsCount: 0,
    matricesCount: 0
  });

  const [users, setUsers] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('data-upload'); // 'data-upload', 'users', 'colleges', 'cutoffs'

  const [cutoffFile, setCutoffFile] = useState(null);
  const [matrixFile, setMatrixFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState({ type: '', text: '' });

  // Cutoffs Tab pagination/filter states
  const [cutoffs, setCutoffs] = useState([]);
  const [cutoffPagination, setCutoffPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [cutoffLoading, setCutoffLoading] = useState(false);
  const [cutoffFilters, setCutoffFilters] = useState({
    search: '',
    category: '',
    year: '',
    round: '',
    page: 1,
    limit: 20
  });

  useEffect(() => {
    fetchStats();
    fetchUsersList();
    fetchCollegesList();
  }, []);

  useEffect(() => {
    if (activeSubTab === 'cutoffs') {
      fetchCutoffsList();
    }
  }, [activeSubTab, cutoffFilters.page, cutoffFilters.category, cutoffFilters.year, cutoffFilters.round]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data.stats);
    } catch (err) {
      console.error('Error fetching admin statistics:', err);
    }
  };

  const fetchUsersList = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users || []);
    } catch (err) {
      console.error('Error fetching user list:', err);
    }
  };

  const fetchCollegesList = async () => {
    try {
      const response = await api.get('/colleges');
      setColleges(response.data.colleges || []);
    } catch (err) {
      console.error('Error fetching colleges:', err);
    }
  };

  const fetchCutoffsList = async () => {
    setCutoffLoading(true);
    try {
      const params = {
        page: cutoffFilters.page,
        limit: cutoffFilters.limit,
        search: cutoffFilters.search,
        category: cutoffFilters.category,
        year: cutoffFilters.year,
        round: cutoffFilters.round
      };
      const response = await api.get('/admin/cutoffs', { params });
      setCutoffs(response.data.cutoffs || []);
      setCutoffPagination(response.data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      console.error('Error fetching cutoff list:', err);
    } finally {
      setCutoffLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setCutoffFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1
    }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCutoffFilters(prev => ({ ...prev, page: 1 }));
    fetchCutoffsList();
  };

  const handleClearCutoffs = async () => {
    if (!window.confirm('Are you sure you want to delete ALL cutoff records from the database? This action is permanent and cannot be undone.')) return;
    
    setLoading(true);
    setUploadMsg({ type: '', text: '' });
    try {
      const response = await api.delete('/admin/cutoffs/clear');
      setUploadMsg({ type: 'success', text: response.data.message || 'All cutoff records deleted successfully.' });
      setCutoffs([]);
      setCutoffPagination({ total: 0, page: 1, pages: 1 });
      fetchStats();
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.response?.data?.message || 'Failed to clear cutoff records.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCutoffUpload = async (e) => {
    e.preventDefault();
    if (!cutoffFile) return;

    setLoading(true);
    setUploadMsg({ type: '', text: '' });
    
    const formData = new FormData();
    formData.append('file', cutoffFile);

    try {
      const response = await api.post('/admin/upload-cutoffs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadMsg({ type: 'success', text: response.data.message || 'Cutoff file uploaded and processed successfully!' });
      setCutoffFile(null);
      fetchStats();
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.response?.data?.message || 'Error occurred while parsing cutoff file.' });
    } finally {
      setLoading(false);
    }
  };

  const handleMatrixUpload = async (e) => {
    e.preventDefault();
    if (!matrixFile) return;

    setLoading(true);
    setUploadMsg({ type: '', text: '' });
    
    const formData = new FormData();
    formData.append('file', matrixFile);

    try {
      const response = await api.post('/admin/upload-seat-matrix', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadMsg({ type: 'success', text: response.data.message || 'Seat matrix file uploaded and parsed successfully!' });
      setMatrixFile(null);
      fetchStats();
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.response?.data?.message || 'Error parsing seat matrix file.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      fetchStats();
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex p-4 bg-rose-500/10 text-rose-500 rounded-full mb-4">
          <AlertCircle size={32} />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Access Denied</h1>
        <p className="text-sm text-slate-400 mt-2">You must possess Administrator role permissions to access this control deck.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center">
          <Settings className="mr-2 text-rose-500 animate-spin-slow" />
          <span>Admin Command Center</span>
        </h1>
        <p className="text-sm text-slate-400">
          Upload JoSAA statistics files, review registered users, and audit database schemas.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm flex items-center space-x-4">
          <Users className="text-brand-500 bg-brand-500/10 p-3 h-12 w-12 rounded-xl" />
          <div>
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Total Users</span>
            <span className="text-2xl font-black text-slate-950 dark:text-white">{stats.usersCount}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm flex items-center space-x-4">
          <Database className="text-indigo-500 bg-indigo-500/10 p-3 h-12 w-12 rounded-xl" />
          <div>
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Colleges</span>
            <span className="text-2xl font-black text-slate-950 dark:text-white">{stats.collegesCount}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm flex items-center space-x-4">
          <FileText className="text-emerald-500 bg-emerald-500/10 p-3 h-12 w-12 rounded-xl" />
          <div>
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Cutoff Records</span>
            <span className="text-2xl font-black text-slate-950 dark:text-white">{stats.cutoffsCount}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm flex items-center space-x-4">
          <BarChart className="text-amber-500 bg-amber-500/10 p-3 h-12 w-12 rounded-xl" />
          <div>
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Seat Matrix Rows</span>
            <span className="text-2xl font-black text-slate-950 dark:text-white">{stats.matricesCount}</span>
          </div>
        </div>

      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 dark:border-darkBorder/60">
        {[
          { id: 'data-upload', label: 'File Upload & Parsing' },
          { id: 'users', label: 'Registered Users Management' },
          { id: 'colleges', label: 'Colleges Database View' },
          { id: 'cutoffs', label: 'Cutoffs Database View' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all mr-6 focus:outline-none ${
              activeSubTab === tab.id
                ? 'border-rose-500 text-rose-500 dark:border-rose-400 dark:text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {uploadMsg.text && (
        <div className={`p-4 rounded-xl border text-xs flex items-center space-x-2 ${
          uploadMsg.type === 'success' 
            ? 'border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-950/15 text-emerald-700 dark:text-emerald-300' 
            : 'border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/15 text-red-700 dark:text-red-300'
        }`}>
          {uploadMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{uploadMsg.text}</span>
        </div>
      )}

      {activeSubTab === 'data-upload' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Cutoffs CSV Upload */}
          <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Upload className="text-rose-500" size={18} />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upload JoSAA Cutoffs CSV / Excel</h2>
            </div>
            
            <p className="text-2xs text-slate-400 leading-relaxed">
              CSV file structure: <code>institute_name, academic_program, quota, category, gender, round, opening_rank, closing_rank, year</code>
            </p>

            <form onSubmit={handleCutoffUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-darkBorder rounded-xl p-6 text-center">
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={(e) => setCutoffFile(e.target.files[0])}
                  className="hidden"
                  id="cutoff-file"
                />
                <label htmlFor="cutoff-file" className="cursor-pointer space-y-2 block">
                  <Database className="mx-auto text-slate-400" size={28} />
                  <span className="text-xs font-bold text-brand-500 block">
                    {cutoffFile ? cutoffFile.name : 'Select CSV/Excel File'}
                  </span>
                  <span className="text-2xs text-slate-400">Maximum size 10MB</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!cutoffFile || loading}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-all shadow-md disabled:opacity-50"
              >
                {loading ? 'Processing data...' : 'Process Cutoff File'}
              </button>
            </form>
          </div>

          {/* Seat Matrix CSV Upload */}
          <div className="p-6 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Upload className="text-brand-500" size={18} />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upload Seat Matrix CSV</h2>
            </div>

            <p className="text-2xs text-slate-400 leading-relaxed">
              CSV file structure: <code>institute_name, academic_program, quota, category, gender, seats, year</code>
            </p>

            <form onSubmit={handleMatrixUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-darkBorder rounded-xl p-6 text-center">
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setMatrixFile(e.target.files[0])}
                  className="hidden"
                  id="matrix-file"
                />
                <label htmlFor="matrix-file" className="cursor-pointer space-y-2 block">
                  <Database className="mx-auto text-slate-400" size={28} />
                  <span className="text-xs font-bold text-brand-500 block">
                    {matrixFile ? matrixFile.name : 'Select Seat Matrix CSV'}
                  </span>
                  <span className="text-2xs text-slate-400">Maximum size 10MB</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!matrixFile || loading}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-bold transition-all shadow-md disabled:opacity-50"
              >
                {loading ? 'Processing matrix...' : 'Process Seat Matrix'}
              </button>
            </form>
          </div>

          {/* Danger Zone */}
          <div className="md:col-span-2 p-6 rounded-2xl border border-red-200 dark:border-red-900/30 bg-red-50/20 dark:bg-red-950/5 space-y-4">
            <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
              <AlertCircle size={18} />
              <h2 className="text-sm font-extrabold uppercase tracking-wide">Danger Zone</h2>
            </div>
            <p className="text-2xs text-slate-500 dark:text-slate-400 leading-relaxed animate-pulse">
              Warning: Purging the cutoff database is a destructive action and cannot be undone. Performing this will instantly delete all records from the Cutoffs collection.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={handleClearCutoffs}
                disabled={loading}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-all shadow-md disabled:opacity-50 flex items-center space-x-1.5"
              >
                <Trash2 size={14} />
                <span>Delete All Cutoff Records</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {activeSubTab === 'users' && (
        <div className="overflow-hidden border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard rounded-2xl shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/60 text-slate-400 uppercase font-extrabold">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">CRL Rank</th>
                <th className="p-4">Category</th>
                <th className="p-4">State</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{u.name}</td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">#{u.crlRank}</td>
                  <td className="p-4">{u.category}</td>
                  <td className="p-4">{u.homeState}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-2xs font-semibold ${
                      u.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      disabled={u._id === user._id}
                      className="p-1.5 text-slate-400 hover:text-red-500 disabled:opacity-20 rounded-md"
                      title="Remove User"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeSubTab === 'colleges' && (
        <div className="overflow-hidden border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard rounded-2xl shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/60 text-slate-400 uppercase font-extrabold">
                <th className="p-4">Code</th>
                <th className="p-4">Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">NIRF Rank</th>
                <th className="p-4">Average Package</th>
                <th className="p-4">Highest Package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
              {colleges.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-bold">{c.code}</td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="p-4">{c.type}</td>
                  <td className="p-4">#{c.NIRF || c.nirf || '—'}</td>
                  <td className="p-4">{c.averagePackage || '—'} LPA</td>
                  <td className="p-4">{c.highestPackage || '—'} LPA</td>
                </tr>
              ))}
              {colleges.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400 italic">No colleges in the database yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeSubTab === 'cutoffs' && (
        <div className="space-y-6">
          {/* Filters Form */}
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 rounded-xl border border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/30">
            <div>
              <label className="block text-2xs font-extrabold uppercase text-slate-400 mb-1">Search College/Branch</label>
              <input
                type="text"
                name="search"
                value={cutoffFilters.search}
                onChange={handleFilterChange}
                placeholder="e.g. Madras"
                className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-2xs font-extrabold uppercase text-slate-400 mb-1">Category</label>
              <select
                name="category"
                value={cutoffFilters.category}
                onChange={handleFilterChange}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="">All Categories</option>
                <option value="OPEN">OPEN</option>
                <option value="OBC-NCL">OBC-NCL</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            <div>
              <label className="block text-2xs font-extrabold uppercase text-slate-400 mb-1">Year</label>
              <select
                name="year"
                value={cutoffFilters.year}
                onChange={handleFilterChange}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="">All Years</option>
                {[2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-2xs font-extrabold uppercase text-slate-400 mb-1">Round</label>
              <select
                name="round"
                value={cutoffFilters.round}
                onChange={handleFilterChange}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="">All Rounds</option>
                {[1, 2, 3, 4, 5, 6].map(r => (
                  <option key={r} value={r}>Round {r}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-all shadow-md"
              >
                Apply Filters
              </button>
            </div>
          </form>

          {/* Table */}
          <div className="overflow-hidden border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard rounded-2xl shadow-sm relative">
            {cutoffLoading && (
              <div className="absolute inset-0 bg-white/70 dark:bg-darkCard/70 flex items-center justify-center z-10">
                <RefreshCw className="animate-spin text-rose-500" size={24} />
              </div>
            )}

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-slate-900/60 text-slate-400 uppercase font-extrabold">
                  <th className="p-4">College</th>
                  <th className="p-4">Branch</th>
                  <th className="p-4">Quota</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Gender</th>
                  <th className="p-4 text-center">Round</th>
                  <th className="p-4 text-right">Opening Rank</th>
                  <th className="p-4 text-right">Closing Rank</th>
                  <th className="p-4 text-center">Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
                {cutoffs.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                    <td className="p-4 max-w-[200px] truncate">
                      <span className="font-bold text-slate-900 dark:text-white block truncate" title={item.collegeId?.name}>
                        {item.collegeId?.name || 'Unknown'}
                      </span>
                      <span className="text-3xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded mr-1">
                        {item.collegeId?.type || '—'}
                      </span>
                      <span className="text-3xs text-slate-400">{item.collegeId?.code || '—'}</span>
                    </td>
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-300 max-w-[180px] truncate" title={item.branchName}>
                      {item.branchName}
                    </td>
                    <td className="p-4 font-mono">{item.quota}</td>
                    <td className="p-4">
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-3xs font-bold font-mono">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">{item.gender}</td>
                    <td className="p-4 text-center font-bold">R{item.round}</td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {item.openingRank.toLocaleString()}
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {item.closingRank.toLocaleString()}
                    </td>
                    <td className="p-4 text-center font-bold text-slate-500">{item.year}</td>
                  </tr>
                ))}
                {cutoffs.length === 0 && !cutoffLoading && (
                  <tr>
                    <td colSpan="9" className="p-8 text-center text-slate-400 italic">
                      No cutoff records found matching the active filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {cutoffPagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-darkBorder bg-white dark:bg-darkCard rounded-xl shadow-xs text-xs">
              <span className="text-slate-500">
                Showing Page <strong>{cutoffPagination.page}</strong> of <strong>{cutoffPagination.pages}</strong> (Total {cutoffPagination.total.toLocaleString()} records)
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCutoffFilters(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={cutoffFilters.page === 1}
                  className="px-3 py-1.5 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-600 dark:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCutoffFilters(prev => ({ ...prev, page: Math.min(cutoffPagination.pages, prev.page + 1) }))}
                  disabled={cutoffFilters.page === cutoffPagination.pages}
                  className="px-3 py-1.5 border border-slate-200 dark:border-darkBorder bg-white dark:bg-slate-900 rounded-lg text-slate-600 dark:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
