'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'react-hot-toast';

import { 
  Users,
  Search,
  Download,
  Plus,
  MoreHorizontal,
  CheckCircle,
  Eye,
  Edit,
  Mail,
  Star,
  Activity,
  Clock,
  CreditCard,
  QrCode,
  AlertCircle,
  Calendar,
  Trash2,
  X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useParams } from 'next/navigation';


const MemberList = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState({ total:0, active:0, expired:0, suspended:0 });
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);



  // Fetch stats once
  useEffect(() => {
    api.get('/membres/stats/')
      .then(res => setStats(res.data))
      .catch(console.error);
  }, []);

  // Fetch filtered list whenever filters/search change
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
    setMembers(members.filter(m => m.id !== memberId)); // update UI
    setDeleteConfirm(null); // close modal
    toast.success('Member deleted!');
    
    // Optionally refresh stats
    const statsRes = await api.get('/membres/stats/');
    setStats(statsRes.data);
  } catch (error) {
    console.error('Failed to delete member:', error);
    toast.error('Failed to delete member.');
  } finally {
    setDeleting(false);
  }
};



  const handleViewMember = (memberId) => {
    router.push(`/members/${memberId}`);
  };

  const handleEditMember = (memberId) => {
    router.push(`/members/${memberId}/edit`);
  };

  // Update getStatusBadge function
const getStatusBadge = (endDate, isActive) => {
  const today = new Date();
  const expiry = new Date(endDate);

  if (!isActive) {
    return {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      label: 'Suspendu'
    };
  } else if (expiry < today) {
    return {
      color: 'bg-red-100 text-red-800 border-red-200',
      label: 'Expiré'
    };
  } else {
    return {
      color: 'bg-green-100 text-green-800 border-green-200',
      label: 'Actif'
    };
  }
};



  const getTypeBadge = (type) => {
    const config = {
      Basic: { color: 'bg-blue-100 text-blue-800 border-blue-200' },
      Premium: { color: 'bg-purple-100 text-purple-800 border-purple-200' },
      VIP: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
      Student: { color: 'bg-orange-100 text-orange-800 border-orange-200' }
    };
    return config[type] || config.Basic;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Member Management</h1>
          <p className="text-lg text-gray-600">Manage your gym members, memberships, and activities</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <CardStat title="Total Members" value={stats.total} icon={Users} color="bg-gradient-to-r from-blue-500 to-blue-600" />
          <CardStat title="Active Members" value={stats.active} icon={CheckCircle} color="bg-gradient-to-r from-green-500 to-green-600" />
          <CardStat title="Expired" value={stats.expired} icon={AlertCircle} color="bg-gradient-to-r from-red-500 to-red-600" />
          <CardStat title="Suspended" value={stats.suspended} icon={Clock} color="bg-gradient-to-r from-yellow-500 to-yellow-600" />
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-1 gap-4 flex-wrap">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 focus:border-blue-500"
                />
              </div>
              <select 
                value={selectedType} 
                onChange={e => setSelectedType(e.target.value)} 
                className="border border-gray-300 rounded-lg px-4 py-2 h-11 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-32"
              >
                <option value="all">All Types</option>
                <option value="Basic">Basic</option>
                <option value="Premium">Premium</option>
                <option value="VIP">VIP</option>
                <option value="Student">Student</option>
              </select>
              <select 
                value={selectedStatus} 
                onChange={e => setSelectedStatus(e.target.value)} 
                className="border border-gray-300 rounded-lg px-4 py-2 h-11 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-32"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button variant="outline" className="flex items-center gap-2 h-11 px-4 border-gray-300 hover:bg-gray-50">
                <Download className="w-4 h-4" /> 
                Export
              </Button>
              <Link href="/members/addmember">
                <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex items-center gap-2 h-11 px-4 shadow-lg">
                  <Plus className="w-4 h-4" /> 
                  Add Member
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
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
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                        <span className="text-gray-500">Loading members...</span>
                      </div>
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center">
                      <div className="flex flex-col items-center space-y-2">
                        <Users className="w-12 h-12 text-gray-400" />
                        <span className="text-gray-500">No members found</span>
                      </div>
                    </td>
                  </tr>
                ) : members.map(member => {
                  const fullName = `${member.user.first_name} ${member.user.last_name}`;
                  const exp = new Date(member.end_date).toLocaleDateString('fr-FR');
                  const { color, label } = getStatusBadge(member.end_date, member.user.is_active);
                  return (
                    <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-md">
                            {fullName.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{fullName}</p>
                            <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {member.user.email}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <span className="w-3 h-3 text-center">📞</span>
                              {member.user.phone}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <Badge className={`${getTypeBadge(member.membership_type).color} border font-medium`}>
                            {member.membership_type}
                          </Badge>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Expires: {exp}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <Badge className={`${color} border font-medium`}>{label}</Badge>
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
                          <Clock className="w-4 h-4 text-yellow-600" />
                          <span className="text-sm font-medium text-yellow-700">Pending</span>
                        </div>
                      )}
                    </td>
                      
                      
                      

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                            onClick={() => handleViewMember(member.id)}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600"
                            onClick={() => handleEditMember(member.id)}
                            title="Edit Member"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                            onClick={() => setDeleteConfirm(member)}
                            title="Delete Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-purple-50 hover:text-purple-600"
                            title="Send Email"
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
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
                <Button 
                  variant="outline" 
                  onClick={() => setDeleteConfirm(null)}
                  disabled={deleting}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
                <Button 
                  onClick={() => handleDelete(deleteConfirm.id)}
                  disabled={deleting}
                  className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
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
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced CardStat component
const CardStat = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
        <p className="text-gray-600 mt-1 font-medium">{title}</p>
      </div>
      <div className={`${color} p-3 rounded-xl shadow-md`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

export default MemberList;  