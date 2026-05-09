'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { 
  Users,
  Search,
  Download,
  Plus,
  CheckCircle,
  Eye,
  Edit,
  Mail,
  AlertCircle,
  Calendar,
  Trash2,
  X,
  Filter,
  MoreVertical,
  TrendingUp,
  Activity
} from 'lucide-react';

const MemberList = () => {
  const router = useRouter();
const searchParams = useSearchParams();

const [selectedStatus, setSelectedStatus] = useState(
  () => searchParams.get('status') || 'all'
);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState({ total:0, active:0, expired:0, suspended:0 });
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);

  useEffect(() => {
    api.get('/membres/stats/')
      .then(res => setStats(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get('/membres/', {
      params: {
        search: searchTerm || undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined
      }
    })
      .then(res => setMembers(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchTerm, selectedType, selectedStatus]);

  const handleDelete = async (memberId) => {
    setDeleting(true);
    try {
      await api.delete(`/membres/${memberId}/`);
      setMembers(members.filter(m => m.id !== memberId));
      setDeleteConfirm(null);
      toast.success('Member deleted successfully!');
      
      const statsRes = await api.get('/membres/stats/');
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to delete member:', error);
      toast.error('Failed to delete member.');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (endDate, isActive) => {
    const today = new Date();
    const expiry = new Date(endDate);

    if (!isActive) {
      return {
        color: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
        label: 'Suspended',
        icon: AlertCircle
      };
    } else if (expiry < today) {
      return {
        color: 'bg-red-50 text-red-700 border border-red-200',
        label: 'Expired',
        icon: AlertCircle
      };
    } else {
      return {
        color: 'bg-green-50 text-green-700 border border-green-200',
        label: 'Active',
        icon: CheckCircle
      };
    }
  };

  const getTypeBadge = (type) => {
    const config = {
      Basic: { color: 'bg-blue-50 text-blue-700 border border-blue-200' },
      Premium: { color: 'bg-purple-50 text-purple-700 border border-purple-200' },
      VIP: { color: 'bg-amber-50 text-amber-700 border border-amber-200' },
      Student: { color: 'bg-green-50 text-green-700 border border-green-200' }
    };
    return config[type] || config.Basic;
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };
useEffect(() => {
  const handleClickOutside = (e) => {
    // Only close the menu if the click is outside the dropdown or the action button
    if (!e.target.closest('.action-menu') && !e.target.closest('.action-trigger')) {
      setActionMenu(null);
    }
  };
  document.addEventListener('click', handleClickOutside);
  return () => document.removeEventListener('click', handleClickOutside);
}, []);
// Replace the exportToCSV function with this:
const exportToCSV = () => {
  const headers = ['Name', 'Email', 'Phone', 'Membership Type', 'Start Date', 'End Date', 'Status', 'Payment Status'];
  const rows = members.map(m => {
    const today = new Date();
    const expiry = new Date(m.end_date);
    const status = !m.user.is_active ? 'Suspended' : expiry < today ? 'Expired' : 'Active';
    return [
      `${m.user.first_name} ${m.user.last_name}`,
      m.user.email,
      m.user.phone,
      m.membership_type,
      m.start_date,
      m.end_date,
      status,
      m.last_payment_status || 'pending'
    ];
  });

  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${v ?? ''}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `members_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Member Management
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Manage your gym members and memberships
                  </p>
                </div>
                <Link href="/members/addmember">
                  <button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white flex items-center gap-2 h-12 px-6 rounded-xl shadow-lg transition-all duration-200 font-medium hover:shadow-xl transform hover:scale-105">
                    <Plus className="w-5 h-5" /> 
                    Add Member
                  </button>
                </Link>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { title: "Total Members", value: stats.total, icon: Users, gradient: "from-blue-500 to-blue-600", bg: "bg-blue-50" },
                { title: "Active Members", value: stats.active, icon: CheckCircle, gradient: "from-green-500 to-green-600", bg: "bg-green-50" },
                { title: "Expired", value: stats.expired, icon: AlertCircle, gradient: "from-red-500 to-red-600", bg: "bg-red-50" },
                { title: "Suspended", value: stats.suspended, icon: TrendingUp, gradient: "from-yellow-500 to-yellow-600", bg: "bg-yellow-50" }
              ].map((stat, index) => (
                <div key={index} className={`${stat.bg} rounded-2xl shadow-lg border border-white/50 p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-105`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-4xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                      <p className="text-gray-600 font-medium">{stat.title}</p>
                    </div>
                    <div className={`bg-gradient-to-br ${stat.gradient} p-4 rounded-xl shadow-lg`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6 mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex flex-1 gap-4 flex-wrap">
                  <div className="relative flex-1 min-w-64">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search members..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-12 h-12 border border-gray-200 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                    />
                  </div>
                  
                  <div className="flex gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Filter className="w-5 h-5 text-gray-500" />
                      <select 
                        value={selectedType} 
                        onChange={e => setSelectedType(e.target.value)} 
                        className="border border-gray-200 rounded-xl px-4 py-2 h-12 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm min-w-36"
                      >
                        <option value="all">All Types</option>
                        <option value="Basic">Basic</option>
                        <option value="Premium">Premium</option>
                        <option value="VIP">VIP</option>
                        <option value="Student">Student</option>
                      </select>
                    </div>
                    
                    <select 
                      value={selectedStatus} 
                      onChange={e => {
                        const val = e.target.value;
                        setSelectedStatus(val);
                        const params = new URLSearchParams(searchParams.toString());
                        if (val === 'all') {
                          params.delete('status');
                        } else {
                          params.set('status', val);
                        }
                        router.replace(`/members?${params.toString()}`, { scroll: false });
                      }}                      className="border border-gray-200 rounded-xl px-4 py-2 h-12 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm min-w-36"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="expired">Expired</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
                
                <button 
                onClick={exportToCSV}
                className="border border-gray-200 hover:bg-white text-gray-700 flex items-center gap-2 h-12 px-5 rounded-xl transition-all duration-200 font-medium shadow-sm hover:shadow-md bg-white/50 backdrop-blur-sm"
              >
                <Download className="w-4 h-4" /> 
                Export CSV
              </button>
              </div>
            </div>

            {/* Members Table */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-6 h-6 text-blue-600" />
                  Members List
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Member</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Membership</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Payment</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <div className="w-5 h-5 animate-spin rounded-full border-3 border-blue-600 border-t-transparent"></div>
                            <span className="text-gray-500 font-medium">Loading members...</span>
                          </div>
                        </td>
                      </tr>
                    ) : members.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center">
                          <div className="flex flex-col items-center space-y-3">
                            <Users className="w-16 h-16 text-gray-300" />
                            <span className="text-gray-500 text-lg font-medium">No members found</span>
                            <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
                          </div>
                        </td>
                      </tr>
                    ) : members.map(member => {
                      const fullName = `${member.user.first_name} ${member.user.last_name}`;
                      const exp = new Date(member.end_date).toLocaleDateString('en-US');
                      const { color, label, icon: StatusIcon } = getStatusBadge(member.end_date, member.user.is_active);
                      const typeConfig = getTypeBadge(member.membership_type);
                      
                      return (
                        <tr key={member.id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
                                {getInitials(member.user.first_name, member.user.last_name)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-gray-900 truncate">{fullName}</p>
                                <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {member.user.email}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                  {member.user.phone}
                                </p>
                              </div>
                            </div>
                          </td>
                          
                          <td className="py-4 px-6">
                            <div className="space-y-2">
                              <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium ${typeConfig.color}`}>
                                {member.membership_type}
                              </span>
                              <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Expires: {exp}
                              </p>
                            </div>
                          </td>
                          
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium ${color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {label}
                            </span>
                          </td>
                          
                          <td className="py-4 px-6">
                            {member.last_payment_status === 'paid' ? (
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600" />
                                <span className="text-sm font-medium text-green-700">Paid</span>
                              </div>
                            ) : member.last_payment_status === 'overdue' ? (
                              <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-600" />
                                <span className="text-sm font-medium text-red-700">Overdue</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-yellow-600" />
                                <span className="text-sm font-medium text-yellow-700">Pending</span>
                              </div>
                            )}
                          </td>
                          
                         
<td className="py-4 px-6">
  <div className="relative">
    <button 
      onClick={(e) => {
        e.stopPropagation();
        setActionMenu(actionMenu === member.id ? null : member.id);
      }}
      className="p-2 rounded-lg hover:bg-gray-100 transition-colors action-trigger"
    >
      <MoreVertical className="w-5 h-5 text-gray-600" />
    </button>

    {actionMenu === member.id && (
      <div 
        className="absolute right-0 top-10 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-[9999] min-w-48 action-menu"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setActionMenu(null);
            router.push(`/members/${member.id}`);
          }}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
        >
          <Eye className="w-4 h-4" />
          View Details
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            setActionMenu(null);
            router.push(`/members/${member.id}/edit`);
          }}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
        >
          <Edit className="w-4 h-4" />
          Edit Member
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            setActionMenu(null);
            setDeleteConfirm(member);
          }}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete Member
        </button>
      </div>
    )}
  </div>
</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Delete Modal */}
          {deleteConfirm && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Delete Member</h3>
                    <p className="text-sm text-gray-600">This action cannot be undone</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-700">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold">
                      {deleteConfirm.user.first_name} {deleteConfirm.user.last_name}
                    </span>
                    ?
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    This will permanently remove the member and all associated data.
                  </p>
                </div>
                
                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={() => setDeleteConfirm(null)}
                    disabled={deleting}
                    className="flex items-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl transition-colors font-medium"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleDelete(deleteConfirm.id)}
                    disabled={deleting}
                    className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 px-4 py-2 rounded-xl transition-colors font-medium disabled:opacity-50"
                  >
                    {deleting ? (
                      <>
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberList;