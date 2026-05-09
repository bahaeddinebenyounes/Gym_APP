'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  User,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  UserPlus,
  Plus,
  X,
  Sparkles,
  AlertCircle,
  Award
} from 'lucide-react';

const TrainerAdd = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    user: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      address: '',
      role: 'trainer'
    },
    specializations: []
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [newSpecialization, setNewSpecialization] = useState('');
  const [allSpecializations, setAllSpecializations] = useState([]);
  const [loadingSpecializations, setLoadingSpecializations] = useState(true);

  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const res = await api.get('/specializations/');
        setAllSpecializations(res.data);
      } catch (err) {
        console.error('Failed to fetch specializations:', err);
      } finally {
        setLoadingSpecializations(false);
      }
    };
    fetchSpecializations();
  }, []);

  const handleInputChange = (field, value) => {
    if (field.startsWith('user.')) {
      const key = field.replace('user.', '');
      setFormData(prev => ({
        ...prev,
        user: { ...prev.user, [key]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddSpecialization = () => {
    if (!newSpecialization.trim()) return;
    
    const trimmedSpec = newSpecialization.trim();
    if (!formData.specializations.includes(trimmedSpec)) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, trimmedSpec]
      }));
    }
    
    setNewSpecialization('');
  };

  const handleRemoveSpecialization = (index) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.filter((_, i) => i !== index)
    }));
  };

  const handleSpecializationSelect = (specName) => {
    if (!formData.specializations.includes(specName)) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, specName]
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.user.first_name.trim()) newErrors['user.first_name'] = 'First name is required';
    if (!formData.user.last_name.trim()) newErrors['user.last_name'] = 'Last name is required';
    if (!formData.user.email.trim()) newErrors['user.email'] = 'Email is required';
    if (!formData.user.phone.trim()) newErrors['user.phone'] = 'Phone is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  setSaving(true);
  try {
    const submitData = {
      user: formData.user,
      specializations_input: formData.specializations,
      trainer_type: formData.trainer_type || 'gym',
      monthly_salary: formData.monthly_salary || 0,
      commission_percentage: formData.commission_percentage || 0,
    };
    
    await api.post('/trainers/', submitData);  // POST not PUT, no trainerId
    router.push('/trainers');
  } catch (err) {
    console.error('Error creating trainer:', err);
    if (err.response?.data) setErrors(err.response.data);
    else alert('An error occurred.');
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <button 
              onClick={() => router.push('/trainers')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Trainers
            </button>
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 flex items-center gap-3 justify-center lg:justify-start">
              <Sparkles className="w-10 h-10 text-blue-600" />
              Add New Trainer
            </h1>
            <p className="text-lg text-gray-600">Create a new trainer account and set up their specializations.</p>
          </div>
        </div>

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
                      First Name *
                    </label>
                    <input
                      value={formData.user.first_name}
                      onChange={(e) => handleInputChange('user.first_name', e.target.value)}
                      placeholder="Enter first name"
                      className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.first_name'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    />
                    {errors['user.first_name'] && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors['user.first_name']}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Last Name *
                    </label>
                    <input
                      value={formData.user.last_name}
                      onChange={(e) => handleInputChange('user.last_name', e.target.value)}
                      placeholder="Enter last name"
                      className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.last_name'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    />
                    {errors['user.last_name'] && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors['user.last_name']}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        value={formData.user.email}
                        onChange={(e) => handleInputChange('user.email', e.target.value)}
                        placeholder="Enter email address"
                        className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.email'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                      />
                    </div>
                    {errors['user.email'] && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors['user.email']}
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
                        value={formData.user.phone}
                        onChange={(e) => handleInputChange('user.phone', e.target.value)}
                        placeholder="Enter phone number"
                        className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.phone'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                      />
                    </div>
                    {errors['user.phone'] && (
                      <p className="text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {errors['user.phone']}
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
                        value={formData.user.address}
                        onChange={(e) => handleInputChange('user.address', e.target.value)}
                        placeholder="Enter full address"
                        rows={3}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Specializations Section */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden h-fit sticky top-8">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Specializations</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Existing Specializations Select */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Select from existing
                  </label>
                  <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-xl p-2 bg-gray-50">
                    {loadingSpecializations ? (
                      <div className="text-center py-4 text-sm text-gray-500">Loading...</div>
                    ) : allSpecializations.length === 0 ? (
                      <div className="text-center py-4 text-sm text-gray-500">No specializations available</div>
                    ) : (
                      <div className="space-y-1">
                        {allSpecializations.map(spec => (
                          <button
                            key={spec.id}
                            type="button"
                            onClick={() => handleSpecializationSelect(spec.name)}
                            disabled={formData.specializations.includes(spec.name)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                              formData.specializations.includes(spec.name)
                                ? 'bg-blue-100 text-blue-800 cursor-not-allowed'
                                : 'hover:bg-white hover:shadow-sm cursor-pointer'
                            }`}
                          >
                            {spec.name}
                            {formData.specializations.includes(spec.name) && (
                              <span className="ml-2 text-xs">✓ Added</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Add New Specialization */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Add new specialization
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={newSpecialization}
                      onChange={(e) => setNewSpecialization(e.target.value)}
                      placeholder="Enter specialization"
                      className="flex-1 px-4 py-2 h-11 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      disabled={saving}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSpecialization();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddSpecialization}
                      disabled={saving || !newSpecialization.trim()}
                      className="h-11 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Selected Specializations */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Selected ({formData.specializations.length})
                  </label>
                  <div className="min-h-24 max-h-48 overflow-y-auto border border-gray-200 rounded-xl p-3 bg-gradient-to-br from-purple-50 to-indigo-50">
                    {formData.specializations.length === 0 ? (
                      <div className="text-center py-6 text-sm text-gray-500">
                        No specializations selected
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {formData.specializations.map((spec, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg text-sm font-medium text-gray-900 shadow-sm border border-purple-200"
                          >
                            {spec}
                            <button
                              type="button"
                              onClick={() => handleRemoveSpecialization(index)}
                              className="text-gray-500 hover:text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {/* Trainer Type & Compensation — add inside the right column card */}
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <label className="block text-sm font-semibold text-gray-700">Trainer Type</label>
              <select
                value={formData.trainer_type || 'gym'}
                onChange={e => setFormData(prev => ({ ...prev, trainer_type: e.target.value }))}
                className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
              >
                <option value="gym">Gym Trainer (Salary)</option>
                <option value="private">Private Trainer (Commission)</option>
              </select>

              {(formData.trainer_type === 'gym' || !formData.trainer_type) && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Salary (TND)</label>
                  <input
                    type="number"
                    value={formData.monthly_salary || ''}
                    onChange={e => setFormData(prev => ({ ...prev, monthly_salary: e.target.value }))}
                    placeholder="e.g. 800"
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}

              {formData.trainer_type === 'private' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Commission %</label>
                  <input
                    type="number"
                    value={formData.commission_percentage || ''}
                    onChange={e => setFormData(prev => ({ ...prev, commission_percentage: e.target.value }))}
                    placeholder="e.g. 20"
                    min="0" max="100"
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">This % will be deducted from member payments and logged as trainer commission</p>
                </div>
              )}
            </div>
              </div>
              
            </div>
            
          </div>
          
        </div>

        {/* Form Actions */}
        <div className="mt-8 flex flex-col sm:flex-row justify-end gap-4">
          <button 
            type="button"
            onClick={() => router.push('/trainers')}
            className="flex items-center justify-center gap-2 h-12 px-8 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium"
          >
            <X className="w-5 h-5" />
            Cancel
          </button>
          <button 
            type="button" 
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center justify-center gap-2 h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                Create Trainer
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainerAdd;