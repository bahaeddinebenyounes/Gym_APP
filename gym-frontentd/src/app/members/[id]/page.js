'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard,
  User,
  Star,
  Activity,
  Radio,
  CheckCircle,
  AlertCircle,
  X,
  Sparkles
} from 'lucide-react';
import { useParams } from 'next/navigation';

const MemberView = () => {
  const router = useRouter();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { id: memberId } = useParams();
  const [trainerName, setTrainerName] = useState('');
  const handleToggleSuspend = async () => {
  try {
    await api.patch(`/membres/${memberId}/`, {
      user: { is_active: !member.user.is_active }
    });
    setMember(prev => ({
      ...prev,
      user: { ...prev.user, is_active: !prev.user.is_active }
    }));
  } catch (error) {
    console.error('Error toggling suspension:', error);
    alert('Failed to update member status.');
  }
};
useEffect(() => {
  if (member?.trainer) {
    api.get(`/trainers/${member.trainer}/`)
      .then(res => {
        const t = res.data;
        setTrainerName(`${t.user.first_name} ${t.user.last_name}`);
      })
      .catch(() => setTrainerName('Assigned'));
  }
}, [member]);
  useEffect(() => {
    if (memberId) {
      fetchMember();
    }
  }, [memberId]);

  const fetchMember = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/membres/${memberId}/`);
      setMember(response.data);
    } catch (error) {
      console.error('Error fetching member:', error);
      router.push('/members');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/membres/${memberId}/`);
      router.push('/members');
    } catch (error) {
      console.error('Error deleting member:', error);
      alert('Error deleting member. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    router.push(`/members/${memberId}/edit`);
  };

  const getStatusInfo = (endDate) => {
    const today = new Date();
    const expiry = new Date(endDate);
    
    if (expiry >= today) {
      return { 
        status: 'active', 
        color: 'bg-green-50 text-green-700 border-green-200', 
        label: 'Active',
        icon: CheckCircle
      };
    } else {
      return { 
        status: 'expired', 
        color: 'bg-red-50 text-red-700 border-red-200', 
        label: 'Expired',
        icon: AlertCircle
      };
    }
  };

  const hasRFID = (member) => {
    return member.cards?.some(card => card.card_type === 'rfid' && card.is_active) || 
           (member.rfid_uid && member.rfid_uid.trim() !== '');
  };

  const getTypeBadge = (type) => {
    const config = {
      Basic: { color: 'bg-blue-50 text-blue-700 border-blue-200' },
      Premium: { color: 'bg-purple-50 text-purple-700 border-purple-200' },
      VIP: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      Student: { color: 'bg-orange-50 text-orange-700 border-orange-200' }
    };
    return config[type] || config.Basic;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-gray-700 text-lg">Loading member details...</span>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Member Not Found</h2>
          <p className="text-gray-600 mb-4">The member you're looking for doesn't exist.</p>
          <button 
            onClick={() => router.push('/members')} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-all flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Members
          </button>
        </div>
      </div>
    );
  }

  const fullName = `${member.user.first_name} ${member.user.last_name}`;
  const statusInfo = getStatusInfo(member.end_date);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/members')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white transition-all shadow-md text-gray-700 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Members
            </button>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-blue-600" />
                {fullName}
              </h1>
              <p className="text-gray-600">Member Details</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleEdit}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl font-medium"
            >
              <Edit className="w-4 h-4" />
              Edit Member
            </button>
            <button 
              onClick={() => setDeleteConfirm(true)}
              className="border-2 border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                  {fullName.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${statusInfo.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusInfo.label}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span>{member.user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{member.user.phone}</span>
                    </div>
                    {member.user.address && (
                      <div className="flex items-center gap-2 text-gray-600 md:col-span-2">
                        <MapPin className="w-4 h-4" />
                        <span>{member.user.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Membership Details */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Membership Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Membership Type</label>
                  <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-semibold border ${getTypeBadge(member.membership_type).color}`}>
                    {member.membership_type}
                  </span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-semibold border ${statusInfo.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {statusInfo.label}
                  </span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(member.start_date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(member.end_date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                </div>
                
                {member.trainer && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Trainer</label>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span>{trainerName || 'Loading...'}</span>
                  </div>
                </div>
              )}
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Recent Activity
              </h3>
              
              <div className="space-y-4">
                {member.checkin_logs?.length > 0 ? (
                  member.checkin_logs.map(log => (
                    <div key={log.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Checked in</p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.time).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No activity found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Access Methods */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Access Method</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">RFID</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {hasRFID(member) ? 'Configured' : 'Not set'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                
                <button 
                onClick={handleToggleSuspend}
                className={`w-full flex items-center gap-2 px-4 py-3 border rounded-xl transition-all font-medium ${
                  member.user.is_active
                    ? 'border-yellow-300 text-yellow-700 hover:bg-yellow-50 hover:border-yellow-400'
                    : 'border-green-300 text-green-700 hover:bg-green-50 hover:border-green-400'
                }`}
              >
                {member.user.is_active ? (
                  <><AlertCircle className="w-4 h-4" /> Suspend Member</>
                ) : (
                  <><CheckCircle className="w-4 h-4" /> Reactivate Member</>
                )}
              </button>
                <button 
                onClick={() => router.push(`/payment?member=${encodeURIComponent(fullName)}`)}
                className="w-full flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-xl hover:bg-purple-50 hover:border-purple-300 transition-all text-gray-700 font-medium"
              >
                <Activity className="w-4 h-4" />
                View Full History
              </button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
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
                  Are you sure you want to delete <span className="font-semibold">{fullName}</span>?
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  This will permanently remove the member and all associated data.
                </p>
              </div>
              
              <div className="flex gap-3 justify-end">
                <button 
                  onClick={() => setDeleteConfirm(false)}
                  disabled={deleting}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all text-gray-700 font-medium"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-medium disabled:opacity-50"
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
  );
};

export default MemberView;