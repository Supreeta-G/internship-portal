import React, { useEffect, useState } from 'react';
import { Users, FileText, CheckCircle, Clock, Building2, XCircle, TrendingUp, Shield, Plus, Loader } from 'lucide-react';
import api from '../../api.js';

const AdminDashboard = () => {
  const [stats, setStats]                     = useState(null);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState(null);
  const [companyRequests, setCompanyRequests] = useState([]);
  const [addingCompany, setAddingCompany]     = useState(null);
  const [toast, setToast]                     = useState(null);

  const showToast = (msg, type = 'success') => {
  setToast({ msg, type });
  setTimeout(() => setToast(null), 4000);
};

const loadData = () => {
  Promise.all([
    api.get('/admin/stats'),
    api.get('/admin/company-requests'),
  ])
    .then(([statsRes, reqRes]) => {
      setStats(statsRes.data);
      setCompanyRequests(reqRes.data);
      setError(null);
    })
    .catch(err => {
      console.error(err);
      setError('Failed to load statistics');
    })
    .finally(() => setLoading(false));
};

useEffect(() => { loadData(); }, []);

const handleAddCompany = async (companyName, requestId) => {
  const address = prompt(`Enter address for "${companyName}" (optional):`);
  if (address === null) return;

  setAddingCompany(companyName);
  try {
    // Add to companies table
    await api.post('/admin/companies', { 
      name: companyName, 
      address: address || '' 
    });

    // Mark request as approved
    await api.patch(`/admin/company-requests/${requestId}`, { 
      status: 'approved' 
    });

    showToast(`"${companyName}" added to company directory!`);
    loadData();
  } catch (err) {
    showToast(err.response?.data?.error || 'Failed to add company', 'error');
  } finally {
    setAddingCompany(null);
  }
};

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="w-9 h-9 border-2 border-sage/30 border-t-fern rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        ⚠️ {error}. Please try refreshing.
      </div>
    );
  }

  const approvalRate = stats?.total_applications > 0 
    ? Math.round((stats.approved / stats.total_applications) * 100) 
    : 0;

  const statCards = [
    { label: 'Total Students', value: stats?.total_students || 0, icon: Users, color: 'text-fern' },
    { label: 'Total Tutors', value: stats?.total_tutors || 0, icon: Shield, color: 'text-hunter' },
    { label: 'Total Applications', value: stats?.total_applications || 0, icon: FileText, color: 'text-blue-600' },
    { label: 'Approved', value: stats?.approved || 0, icon: CheckCircle, color: 'text-emerald-600' },
    { label: 'Pending Review', value: stats?.pending || 0, icon: Clock, color: 'text-amber-600' },
    { label: 'Rejected', value: stats?.rejected || 0, icon: XCircle, color: 'text-red-500' },
    { label: 'Companies', value: stats?.total_companies || 0, icon: Building2, color: 'text-purple-600' },
    { 
      label: 'Approval Rate', 
      value: `${approvalRate}%`, 
      icon: TrendingUp, 
      color: 'text-teal-600' 
    },
  ];

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto page-enter">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-forest">Admin Dashboard</h1>
        <p className="text-sage/70 mt-1">Real-time overview of the Internship Portal</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {statCards.map((stat, i) => (
          <div 
            key={i}
            className="stat-card border border-sage/20 p-6 hover:shadow-md transition-all"
            style={{ animationDelay: `${i * 0.04}s` }}
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <p className={`text-4xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>
      
      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { 
            title: 'Manage Applications', 
            desc: 'View, search & take action on all submissions', 
            link: '/admin/applications', 
            icon: FileText 
          },
          { 
            title: 'Manage Users', 
            desc: 'Students, Tutors & Account Management', 
            link: '/admin/users', 
            icon: Users 
          },
          { 
            title: 'Company Directory', 
            desc: 'Add / Edit approved companies', 
            link: '/admin/companies', 
            icon: Building2 
          },
        ].map((item, i) => (
          <a
            key={i}
            href={item.link}
            className="card-hover group p-6 bg-white rounded-3xl border border-sage/20 hover:border-fern/30 transition-all"
          >
            <item.icon className="w-10 h-10 text-fern mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-lg text-forest mb-1">{item.title}</h3>
            <p className="text-sm text-hunter/60">{item.desc}</p>
          </a>
        ))}
      </div>
      {/* Toast */}
{toast && (
  <div className={`fixed top-5 right-5 z-[9999] px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg
    ${toast.type === 'error' ? 'bg-red-600' : 'bg-fern'}`}>
    {toast.msg}
  </div>
)}

{/* Company Requests */}
{companyRequests.length > 0 && (
  <div className="mb-10">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-xl font-bold text-forest">Company Name Requests</h2>
        <p className="text-sm text-sage/70 mt-0.5">
          Students used these company names manually — add them to the directory
        </p>
      </div>
      <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full">
        {companyRequests.length} pending
      </span>
    </div>
    <div className="card border border-sage/20 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-bone border-b border-sage/20 text-xs text-sage uppercase tracking-wide">
            <th className="px-5 py-3 text-left">Company Name</th>
            <th className="px-5 py-3 text-center">Applications</th>
            <th className="px-5 py-3 text-left">Last Requested</th>
            <th className="px-5 py-3 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {companyRequests.map((req, i) => (
            <tr key={i} className="border-b border-sage/10 last:border-0 hover:bg-bone/40">
              <td className="px-5 py-3 font-medium text-forest">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-sage/50 flex-shrink-0" />
                  {req.company_name}
                </div>
              </td>
              <td className="px-5 py-3 text-center">
                <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {req.request_count}
                </span>
              </td>
              <td className="px-5 py-3 text-sage/70 text-xs">
                {new Date(req.last_requested).toLocaleDateString('en-IN', {
                  day: '2-digit', month: 'short', year: 'numeric'
                })}
              </td>
              <td className="px-5 py-3 text-center">
                <button
                  onClick={() => handleAddCompany(req.company_name, req.id)}
                  disabled={addingCompany === req.company_name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-fern hover:bg-fern/90 
                             disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all"
                >
                  {addingCompany === req.company_name
                    ? <Loader className="w-3.5 h-3.5 animate-spin" />
                    : <Plus className="w-3.5 h-3.5" />
                  }
                  Add to Directory
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
    </div>
  );
};

export default AdminDashboard;