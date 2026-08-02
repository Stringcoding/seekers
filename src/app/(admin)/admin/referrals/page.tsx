'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Copy, 
  Check, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Link as LinkIcon, 
  X, 
  AlertCircle 
} from 'lucide-react';

interface ReferralCode {
  id: string;
  code: string;
  user_id: string | null;
  job_id: string | null;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  commission_currency: string;
  max_uses: number | null;
  current_uses: number;
  status: 'active' | 'inactive' | 'expired' | 'suspended';
  is_public: boolean;
  starts_at: string;
  expires_at: string | null;
  description: string | null;
  profiles?: { full_name: string | null } | null;
  jobs?: { title: string | null } | null;
}

interface Stats {
  totalClicks: number;
  totalConversions: number;
  activeCodes: number;
  totalCommissions: number;
}

export default function AdminReferralsPage() {
  const supabase = createClient();
  
  const [referrals, setReferrals] = useState<ReferralCode[]>([]);
  const [stats, setStats] = useState<Stats>({ totalClicks: 0, totalConversions: 0, activeCodes: 0, totalCommissions: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedReferral, setSelectedReferral] = useState<ReferralCode | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    code: '',
    commission_type: 'percentage' as 'percentage' | 'fixed',
    commission_value: 10,
    max_uses: '' as string | number,
    status: 'active' as 'active' | 'inactive' | 'expired' | 'suspended',
    is_public: true,
    description: '',
    expires_at: ''
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchReferrals();
    fetchStats();
  }, []);

  const fetchReferrals = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('referral_codes')
      .select(`
        *,
        profiles:user_id (full_name),
        jobs:job_id (title)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching referral codes:', error.message);
    } else {
      setReferrals(data || []);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    // Fetch clicks count
    const { count: clicksCount } = await supabase
      .from('referral_clicks')
      .select('*', { count: 'exact', head: true });

    // Fetch conversions and sum commissions
    const { data: conversionsData } = await supabase
      .from('referral_conversions')
      .select('commission_amount');

    const totalCommissions = conversionsData?.reduce((acc, curr) => acc + Number(curr.commission_amount), 0) || 0;
    const totalConversions = conversionsData?.length || 0;

    const { count: activeCount } = await supabase
      .from('referral_codes')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    setStats({
      totalClicks: clicksCount || 0,
      totalConversions,
      activeCodes: activeCount || 0,
      totalCommissions
    });
  };

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setFormData({
      code: Math.random().toString(36).substring(2, 10).toUpperCase(),
      commission_type: 'percentage',
      commission_value: 10,
      max_uses: '',
      status: 'active',
      is_public: true,
      description: '',
      expires_at: ''
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ref: ReferralCode) => {
    setModalMode('edit');
    setSelectedReferral(ref);
    setFormData({
      code: ref.code,
      commission_type: ref.commission_type,
      commission_value: ref.commission_value,
      max_uses: ref.max_uses ?? '',
      status: ref.status,
      is_public: ref.is_public,
      description: ref.description || '',
      expires_at: ref.expires_at ? ref.expires_at.split('T')[0] : ''
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const payload = {
      code: formData.code.trim(),
      commission_type: formData.commission_type,
      commission_value: Number(formData.commission_value),
      max_uses: formData.max_uses === '' ? null : Number(formData.max_uses),
      status: formData.status,
      is_public: formData.is_public,
      description: formData.description || null,
      expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
      updated_at: new Date().toISOString()
    };

    if (modalMode === 'create') {
      const { error } = await supabase.from('referral_codes').insert([payload]);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSuccessMsg('Referral code created successfully.');
    } else if (modalMode === 'edit' && selectedReferral) {
      const { error } = await supabase
        .from('referral_codes')
        .update(payload)
        .eq('id', selectedReferral.id);

      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSuccessMsg('Referral code updated successfully.');
    }

    setIsModalOpen(false);
    fetchReferrals();
    fetchStats();
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this referral code?')) return;

    const { error } = await supabase.from('referral_codes').delete().eq('id', id);
    if (error) {
      alert(`Error deleting: ${error.message}`);
    } else {
      setReferrals(referrals.filter(r => r.id !== id));
      fetchStats();
    }
  };

  const copyToClipboard = (code: string, id: string) => {
    const link = `${window.location.origin}/ref/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredReferrals = referrals.filter(r => {
    const matchesSearch = r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Referral Network Management</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor attribution metrics, commission payouts, and manage partner links.</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus className="w-5 h-5" />
          Create Referral Code
        </button>
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Clicks</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.totalClicks.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Conversions</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.totalConversions.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Active Codes</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.activeCodes}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Check className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Commissions</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.totalCommissions.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search referral code or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/75 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Code / Link</th>
                <th className="py-3.5 px-6">Creator / Job</th>
                <th className="py-3.5 px-6">Commission</th>
                <th className="py-3.5 px-6">Usage</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">Loading referral records...</td>
                </tr>
              ) : filteredReferrals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">No referral codes found.</td>
                </tr>
              ) : (
                filteredReferrals.map((ref) => (
                  <tr key={ref.id} className="hover:bg-gray-50/50 transition">
                    <td className="py-4 px-6">
                      <div className="font-mono font-semibold text-gray-900 flex items-center gap-2">
                        {ref.code}
                        <button
                          onClick={() => copyToClipboard(ref.code, ref.id)}
                          className="text-gray-400 hover:text-indigo-600 transition"
                          title="Copy Link"
                        >
                          {copiedId === ref.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      {ref.description && <p className="text-xs text-gray-500 truncate max-w-xs mt-0.5">{ref.description}</p>}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      <div className="font-medium">{ref.profiles?.full_name || 'System Admin'}</div>
                      <div className="text-xs text-gray-400">{ref.jobs?.title || 'Global Campaign'}</div>
                    </td>
                    <td className="py-4 px-6 text-gray-900 font-medium">
                      {ref.commission_type === 'percentage' ? `${ref.commission_value}%` : `$${ref.commission_value} ${ref.commission_currency}`}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      <span className="font-medium text-gray-900">{ref.current_uses}</span>
                      <span className="text-gray-400"> / {ref.max_uses ?? '∞'}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                        ref.status === 'active' ? 'bg-emerald-50 text-emerald-700' :
                        ref.status === 'inactive' ? 'bg-gray-100 text-gray-600' :
                        ref.status === 'expired' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(ref)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-lg transition"
                        title="Edit Code"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(ref.id)}
                        className="p-1.5 text-gray-400 hover:text-rose-600 bg-gray-50 hover:bg-rose-50 rounded-lg transition"
                        title="Delete Code"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {modalMode === 'create' ? 'Create New Referral Code' : 'Update Referral Code'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Code Token</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. SUMMER2026"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Commission Type</label>
                  <select
                    value={formData.commission_type}
                    onChange={(e) => setFormData({ ...formData, commission_type: e.target.value as 'percentage' | 'fixed' })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Commission Value</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.commission_value}
                    onChange={(e) => setFormData({ ...formData, commission_value: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Max Uses (Leave blank for unlimited)</label>
                  <input
                    type="number"
                    value={formData.max_uses}
                    onChange={(e) => setFormData({ ...formData, max_uses: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Unlimited"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="expired">Expired</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Expiration Date</label>
                <input
                  type="date"
                  value={formData.expires_at}
                  onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">Description / Campaign Notes</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Optional notes regarding this campaign..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_public"
                  checked={formData.is_public}
                  onChange={(e) => setFormData({ ...formData, is_public: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="is_public" className="text-sm text-gray-700 font-medium">Publicly accessible referral link</label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm transition"
                >
                  {modalMode === 'create' ? 'Save Code' : 'Update Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}