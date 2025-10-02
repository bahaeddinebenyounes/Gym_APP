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
  QrCode,
  Wifi,
  Radio,
  CheckCircle,
  AlertCircle,
  Clock,
  X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useParams } from 'next/navigation';

const MemberView = ({  }) => {
  const router = useRouter();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { id: memberId } = useParams();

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
        color: 'bg-green-100 text-green-800 border-green-200', 
        label: 'Active',
        icon: CheckCircle
      };
    } else {
      return { 
        status: 'expired', 
        color: 'bg-red-100 text-red-800 border-red-200', 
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
      Basic: { color: 'bg-blue-100 text-blue-800 border-blue-200' },
      Premium: { color: 'bg-purple-100 text-purple-800 border-purple-200' },
      VIP: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
      Student: { color: 'bg-orange-100 text-orange-800 border-orange-200' }
    };
    return config[type] || config.Basic;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-gray-700 text-lg">Loading member details...</span>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Member Not Found</h2>
          <p className="text-gray-600 mb-4">The member you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/memberlist')} className="bg-blue-600 hover:bg-blue-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Members
          </Button>
        </div>
      </div>
    );
  }

  const fullName = `${member.user.first_name} ${member.user.last_name}`;
  const statusInfo = getStatusInfo(member.end_date);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => router.push('/memberlist')}
              className="flex items-center gap-2 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Members
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{fullName}</h1>
              <p className="text-gray-600">Member Details</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleEdit}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Member
            </Button>
            <Button 
              variant="outline"
              onClick={() => setDeleteConfirm(true)}
              className="border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                  {fullName.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>
                    <Badge className={`${statusInfo.color} border font-medium flex items-center gap-1`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusInfo.label}
                    </Badge>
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
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Membership Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Membership Type</label>
                  <Badge className={`${getTypeBadge(member.membership_type).color} border font-medium text-sm px-3 py-1`}>
                    {member.membership_type}
                  </Badge>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <Badge className={`${statusInfo.color} border font-medium text-sm px-3 py-1 flex items-center gap-1 w-fit`}>
                    <StatusIcon className="w-3 h-3" />
                    {statusInfo.label}
                  </Badge>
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
                      <span>Trainer Assigned</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Recent Activity
              </h3>
              
            <div className="space-y-4">
              {member.checkin_logs?.length > 0 ? (
                member.checkin_logs.map(log => (
                  <div key={log.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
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
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">No activity found</p>
                </div>
              )}
            </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            

            {/* Access Methods */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Access Method</h3>
              
              <div className="space-y-3">
                
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-2 hover:bg-blue-50"
                  onClick={() => window.open(`mailto:${member.user.email}`)}
                >
                  <Mail className="w-4 h-4" />
                  Send Email
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-2 hover:bg-green-50"
                  onClick={() => window.open(`tel:${member.user.phone}`)}
                >
                  <Phone className="w-4 h-4" />
                  Call Member
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-2 hover:bg-purple-50"
                >
                  <Activity className="w-4 h-4" />
                  View Full History
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
                  Are you sure you want to delete <span className="font-semibold">{fullName}</span>?
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  This will permanently remove the member and all associated data.
                </p>
              </div>
              
              <div className="flex gap-3 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setDeleteConfirm(false)}
                  disabled={deleting}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
                <Button 
                  onClick={handleDelete}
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

export default MemberView;