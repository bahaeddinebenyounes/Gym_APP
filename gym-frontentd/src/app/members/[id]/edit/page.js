/* Enhanced MemberEdit.jsx - Visual Redesign */
'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import {
  ArrowLeft,
  Save,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const MemberEdit = () => {
  const router = useRouter();
  const { id: memberId } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [trainers, setTrainers] = useState([]);
  const [formData, setFormData] = useState({
    user: { first_name: '', last_name: '', email: '', phone: '', address: '' },
    membership_type: '', 
    start_date: '', 
    end_date: '', 
    trainer: null
  });
  const [errors, setErrors] = useState({});

  const membershipTypes = ['Basic', 'Premium', 'VIP', 'Student'];

  useEffect(() => {
    if (memberId) {
      // Fetch member data
      api.get(`/membres/${memberId}/`).then(res => {
        const m = res.data;
        setFormData({
          user: { ...m.user },
          membership_type: m.membership_type,
          start_date: m.start_date,
          end_date: m.end_date,
          trainer: m.trainer
        });
      }).finally(() => setLoading(false));

      // Fetch trainers
      api.get('/trainers/').then(res => {
        setTrainers(res.data || []);
      }).catch(error => {
        console.error('Error fetching trainers:', error);
      });
    }
  }, [memberId]);

  const handleChange = (field, value) => {
    if (field.startsWith('user.')) {
      setFormData(prev => ({
        ...prev,
        user: { ...prev.user, [field.split('.')[1]]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.user.first_name) errs['user.first_name'] = 'First name is required';
    if (!formData.user.last_name) errs['user.last_name'] = 'Last name is required';
    if (!formData.user.email) errs['user.email'] = 'Email is required';
    if (!formData.membership_type) errs['membership_type'] = 'Membership type is required';
    if (!formData.start_date) errs['start_date'] = 'Start date is required';
    if (!formData.end_date) errs['end_date'] = 'End date is required';
    setErrors(errs);
    return !Object.keys(errs).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...formData,
        trainer: formData.trainer ? Number(formData.trainer) : null
      };
      await api.put(`/membres/${memberId}/`, payload);
      router.push(`/members/${memberId}`);
    } catch (error) {
      console.error('Error updating member:', error);
      alert('Update failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push(`/members/${memberId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        <span className="ml-4 text-gray-600">Loading member...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <Button 
            onClick={handleCancel} 
            variant="outline" 
            className="flex items-center gap-2 hover:bg-gray-50"
          >
            <ArrowLeft className="w-4 h-4" /> 
            Back to Member
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Member</h1>
          </div>
          <div className="w-24"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  First Name *
                </label>
                <Input
                  value={formData.user.first_name}
                  onChange={(e) => handleChange('user.first_name', e.target.value)}
                  error={errors['user.first_name']}
                  placeholder="Enter first name"
                  className="h-11"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Last Name *
                </label>
                <Input
                  value={formData.user.last_name}
                  onChange={(e) => handleChange('user.last_name', e.target.value)}
                  error={errors['user.last_name']}
                  placeholder="Enter last name"
                  className="h-11"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email Address *
                </label>
                <Input
                  type="email"
                  value={formData.user.email}
                  onChange={(e) => handleChange('user.email', e.target.value)}
                  error={errors['user.email']}
                  placeholder="Enter email address"
                  className="h-11"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone Number
                </label>
                <Input
                  value={formData.user.phone}
                  onChange={(e) => handleChange('user.phone', e.target.value)}
                  placeholder="Enter phone number"
                  className="h-11"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Address
                </label>
                <Input
                  value={formData.user.address}
                  onChange={(e) => handleChange('user.address', e.target.value)}
                  placeholder="Enter full address"
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Membership Details Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Membership Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <CreditCard className="w-4 h-4 inline mr-2" />
                  Membership Type *
                </label>
                <select
                  value={formData.membership_type}
                  onChange={(e) => handleChange('membership_type', e.target.value)}
                  className="w-full h-11 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">Select membership type</option>
                  {membershipTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.membership_type && (
                  <p className="text-red-600 text-sm mt-1">{errors.membership_type}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Star className="w-4 h-4 inline mr-2" />
                  Personal Trainer
                </label>
                <select
                  value={formData.trainer || ''}
                  onChange={(e) => handleChange('trainer', e.target.value || null)}
                  className="w-full h-11 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">No trainer assigned</option>
                  {trainers.map((trainer) => (
                    <option key={trainer.id} value={trainer.id}>
                      {trainer.user?.first_name} {trainer.user?.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Start Date *
                </label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => handleChange('start_date', e.target.value)}
                  error={errors.start_date}
                  className="h-11"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  End Date *
                </label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => handleChange('end_date', e.target.value)}
                  error={errors.end_date}
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-6">
            <Button 
              variant="outline" 
              type="button" 
              onClick={handleCancel}
              className="flex items-center gap-2 px-6 py-3 h-12"
            >
              <X className="w-4 h-4" />
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={saving}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex items-center gap-2 px-6 py-3 h-12 shadow-lg"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MemberEdit;