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
  Star,
  Sparkles,
  AlertCircle
} from 'lucide-react';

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

const [plans, setPlans] = useState([]);

  useEffect(() => {
    if (memberId) {
      api.get('/plans/?is_active=true')
      .then(res => setPlans(res.data))
      .catch(err => console.error('Error fetching plans:', err));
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex justify-center items-center">
        <div className="flex items-center gap-3">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-gray-600 text-lg">Loading member...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <button 
            onClick={handleCancel}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white transition-all shadow-md text-gray-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> 
            Back to Member
          </button>
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2 flex items-center gap-2 justify-center">
              <Sparkles className="w-8 h-8 text-blue-600" />
              Edit Member
            </h1>
          </div>
          <div className="w-32"></div>
        </div>

        <div className="space-y-8">
          {/* Personal Information Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900">Personal Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  First Name *
                </label>
                <input
                  value={formData.user.first_name}
                  onChange={(e) => handleChange('user.first_name', e.target.value)}
                  placeholder="Enter first name"
                  className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.first_name'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                />
                {errors['user.first_name'] && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors['user.first_name']}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Last Name *
                </label>
                <input
                  value={formData.user.last_name}
                  onChange={(e) => handleChange('user.last_name', e.target.value)}
                  placeholder="Enter last name"
                  className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.last_name'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                />
                {errors['user.last_name'] && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors['user.last_name']}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.user.email}
                  onChange={(e) => handleChange('user.email', e.target.value)}
                  placeholder="Enter email address"
                  className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.email'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                />
                {errors['user.email'] && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors['user.email']}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone Number
                </label>
                <input
                  value={formData.user.phone}
                  onChange={(e) => handleChange('user.phone', e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Address
                </label>
                <input
                  value={formData.user.address}
                  onChange={(e) => handleChange('user.address', e.target.value)}
                  placeholder="Enter full address"
                  className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Membership Details Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900">Membership Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <CreditCard className="w-4 h-4 inline mr-2" />
                  Membership Type *
                </label>
                <select
                value={formData.membership_type}
                onChange={(e) => handleChange('membership_type', e.target.value)}
                className={`w-full h-12 border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 bg-white transition-all ${errors.membership_type ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'}`}
              >
                <option value="">Select membership type</option>
                {plans.map(plan => (
                  <option key={plan.id} value={plan.name}>
                    {plan.name} — {Number(plan.price).toLocaleString()} TND ({plan.duration_days} days)
                  </option>
                ))}
              </select>
                {errors.membership_type && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.membership_type}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Star className="w-4 h-4 inline mr-2" />
                  Personal Trainer
                </label>
                <select
                  value={formData.trainer || ''}
                  onChange={(e) => handleChange('trainer', e.target.value || null)}
                  className="w-full h-12 border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white transition-all"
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
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => handleChange('start_date', e.target.value)}
                  className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.start_date ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'}`}
                />
                {errors.start_date && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.start_date}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  End Date *
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => handleChange('end_date', e.target.value)}
                  className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.end_date ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'}`}
                />
                {errors.end_date && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.end_date}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-6">
            <button 
              type="button" 
              onClick={handleCancel}
              className="flex items-center gap-2 px-8 py-3 h-12 border border-gray-300 rounded-xl hover:bg-white transition-all shadow-md text-gray-700 font-medium"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button 
              type="button" 
              onClick={handleSubmit}
              disabled={saving}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex items-center gap-2 px-8 py-3 h-12 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberEdit;