'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { 
  User, 
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  UserPlus,
  Star,
  AlertCircle,
  CheckCircle,
  Cpu,
  Sparkles,
  X
} from 'lucide-react';

const AddMember = () => {
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    membership_type: 'Basic',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    trainer: '',
    rfid_uid: '',
  });

  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

const [plans, setPlans] = useState([]);

useEffect(() => {
  api.get('/trainers/')
    .then(res => setTrainers(res.data))
    .catch(err => console.error('Error fetching trainers:', err));
  api.get('/plans/?is_active=true')
    .then(res => setPlans(res.data))
    .catch(err => console.error('Error fetching plans:', err));
}, []);

  useEffect(() => {
    api.get('/trainers/')
      .then(res => setTrainers(res.data))
      .catch(err => console.error('Error fetching trainers:', err));
  }, []);

  useEffect(() => {
  if (formData.start_date && formData.membership_type) {
    const selectedPlan = plans.find(p => p.name === formData.membership_type);
    if (selectedPlan) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + selectedPlan.duration_days);
      setFormData(prev => ({
        ...prev,
        end_date: endDate.toISOString().split('T')[0]
      }));
    }
  }
}, [formData.start_date, formData.membership_type, plans]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
   
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const phoneRegex = /[\d\s\-\(\)]{8,}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (formData.start_date && formData.end_date) {
      if (new Date(formData.start_date) >= new Date(formData.end_date)) {
        newErrors.end_date = 'End date must be after start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setSuccess(false);

    try {
      const payload = {
        user: {
          email: formData.email,
          first_name: formData.first_name,
          last_name: formData.last_name,
          phone: formData.phone,
          address: formData.address,
          role: 'member'
        },
        membership_type: formData.membership_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        trainer: formData.trainer || null,
        rfid_uid: formData.rfid_uid || null,
      };

      await api.post('/membres/', payload);
      setSuccess(true);
      
      setTimeout(() => {
        setFormData({
          email: '',
          first_name: '',
          last_name: '',
          phone: '',
          address: '',
          membership_type: 'Basic',
          start_date: new Date().toISOString().split('T')[0],
          end_date: '',
          trainer: '',
          rfid_uid: '',
        });
        setSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error creating member:', error);
      const backendErrors = {};

      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (errorData.user) {
          if (typeof errorData.user === 'string') {
            backendErrors.email = errorData.user;
          } else if (typeof errorData.user === 'object') {
            Object.entries(errorData.user).forEach(([field, messages]) => {
              if (Array.isArray(messages)) {
                backendErrors[field] = messages[0];
              } else if (typeof messages === 'string') {
                backendErrors[field] = messages;
              }
            });
          }
        }

        if (errorData.non_field_errors) {
          backendErrors.general = Array.isArray(errorData.non_field_errors) 
            ? errorData.non_field_errors[0] 
            : errorData.non_field_errors;
        }

        Object.entries(errorData).forEach(([key, value]) => {
          if (key !== 'user' && key !== 'non_field_errors') {
            if (Array.isArray(value)) {
              backendErrors[key] = value[0];
            } else if (typeof value === 'string') {
              backendErrors[key] = value;
            }
          }
        });

        if (Object.keys(backendErrors).length === 0) {
          backendErrors.general = 'An error occurred while creating the member.';
        }
      } else {
        backendErrors.general = 'An error occurred while creating the member.';
      }

      setErrors(backendErrors);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedPlan = () => plans.find(p => p.name === formData.membership_type);


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/members">
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium">
                <ArrowLeft className="w-4 h-4" />
                Back to Members
              </button>
            </Link>
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 flex items-center gap-3 justify-center lg:justify-start">
              <Sparkles className="w-10 h-10 text-blue-600" />
              Add New Member
            </h1>
            <p className="text-lg text-gray-600">Create a new member account and set up their membership details.</p>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-8 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl flex items-center gap-3 shadow-lg">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-green-900 text-lg">Member Created Successfully!</h3>
              <p className="text-sm text-green-700">The new member has been added to the system.</p>
            </div>
          </div>
        )}

        {/* General Error Message */}
        {errors.general && (
          <div className="mb-8 p-5 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-2xl flex items-center gap-3 shadow-lg">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-red-900 text-lg">Error</h3>
              <p className="text-sm text-red-700">{errors.general}</p>
            </div>
          </div>
        )}

        {/* Form Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-semibold text-white">Personal Information</h2>
                </div>
              </div>

              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      First Name *
                    </label>
                    <input
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.first_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    />
                    {errors.first_name && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors.first_name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Last Name *
                    </label>
                    <input
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.last_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    />
                    {errors.last_name && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors.last_name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.phone ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-4 text-gray-400 w-5 h-5" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Enter full address"
                        rows={3}
                        className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 resize-none transition-all ${errors.address ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RFID Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden mt-8">
              <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Cpu className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-semibold text-white">Access Control</h2>
                </div>
              </div>

              <div className="p-8">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    RFID Card UID (Optional)
                  </label>
                  <div className="relative">
                    <Cpu className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      name="rfid_uid"
                      value={formData.rfid_uid}
                      onChange={handleChange}
                      placeholder="Scan RFID card or enter UID"
                      className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.rfid_uid ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-green-500'}`}
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Present RFID card to scanner or enter UID manually
                  </p>
                </div>

                <div className="mt-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                  <h3 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                    <Cpu className="w-5 h-5" />
                    Access Control Status
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-700 font-medium">RFID Access:</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium ${formData.rfid_uid ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-gray-100 text-gray-600 border border-gray-300'}`}>
                      {formData.rfid_uid ? 'Configured' : 'Not Set'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Membership Information */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden h-fit sticky top-8">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Membership Details</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Membership Type
                  </label>
                  <select
                    name="membership_type"
                    value={formData.membership_type}
                    onChange={handleChange}
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white shadow-sm"
                  >
                    <option value="">Select a plan</option>
                    {plans.map(plan => (
                      <option key={plan.id} value={plan.name}>
                        {plan.name} — {Number(plan.price).toLocaleString()} TND ({plan.duration_days} days)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Start Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="date"
                      name="start_date"
                      value={formData.start_date}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    End Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="date"
                      name="end_date"
                      value={formData.end_date}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.end_date ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'}`}
                    />
                  </div>
                  {errors.end_date && (
                    <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-4 h-4" />
                      {errors.end_date}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Assign Trainer (Optional)
                  </label>
                  <select
                    name="trainer"
                    value={formData.trainer}
                    onChange={handleChange}
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white shadow-sm"
                  >
                    <option value="">No trainer assigned</option>
                    {trainers.map(trainer => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.user.first_name} {trainer.user.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Membership Summary */}
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5 border border-purple-200 shadow-md">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-purple-600" />
                    Membership Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 font-medium">Type:</span>
                      <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                            {getSelectedPlan()?.name || '—'}

                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 font-medium">Duration:</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {getSelectedPlan() ? `${getSelectedPlan().duration_days} days` : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-purple-200">
                      <span className="text-sm text-gray-600 font-medium">Price:</span>
                      <span className="text-2xl font-bold text-purple-600">
                            {getSelectedPlan() ? `${Number(getSelectedPlan().price).toLocaleString()} TND` : '—'}
                      </span>
                    </div>
                    {formData.trainer && (
                      <div className="flex items-center justify-between pt-2 border-t border-purple-200">
                        <span className="text-sm text-gray-600 font-medium">Trainer:</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-semibold text-gray-900">Assigned</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="mt-8 flex flex-col sm:flex-row justify-end gap-4">
          <button 
            type="button"
            className="flex items-center justify-center gap-2 h-12 px-8 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium"
          >
            <X className="w-5 h-5" />
            Cancel
          </button>
          <button 
            type="button" 
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center justify-center gap-2 h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                Create Member
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMember;