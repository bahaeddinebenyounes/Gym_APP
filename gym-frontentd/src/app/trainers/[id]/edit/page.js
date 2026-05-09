'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { 
  ArrowLeft, Save, X, User, Mail, Phone, MapPin,
  Award, Sparkles, AlertCircle, Plus
} from 'lucide-react';

const TrainerEdit = () => {
  const router = useRouter();
  const { id: trainerId } = useParams();
  
  const [formData, setFormData] = useState({
    user: { first_name: '', last_name: '', email: '', phone: '', address: '', role: 'trainer' },
    specializations: [],
    trainer_type: 'gym',
    monthly_salary: '',
    commission_percentage: '',
  });
  
  const [allSpecializations, setAllSpecializations] = useState([]);
  const [newSpecialization, setNewSpecialization] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!trainerId) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [{ data: specs }, { data: trainer }] = await Promise.all([
          api.get('/specializations/'),
          api.get(`/trainers/${trainerId}/`)
        ]);
        setAllSpecializations(specs);
        // ── Fix: load ALL fields including compensation ──────────────
        setFormData({
          user: trainer.user,
          specializations: trainer.specialization_names || [],
          trainer_type: trainer.trainer_type || 'gym',
          monthly_salary: trainer.monthly_salary || '',
          commission_percentage: trainer.commission_percentage || '',
        });
      } catch {
        router.push('/trainers');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [trainerId, router]);

  const handleInputChange = (field, value) => {
    if (field.startsWith('user.')) {
      const key = field.replace('user.', '');
      setFormData(prev => ({ ...prev, user: { ...prev.user, [key]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSpecializationSelect = (specName) => {
    if (!formData.specializations.includes(specName))
      setFormData(prev => ({ ...prev, specializations: [...prev.specializations, specName] }));
  };

  const handleAddSpecialization = () => {
    const trimmed = newSpecialization.trim();
    if (!trimmed) return;
    if (!formData.specializations.includes(trimmed))
      setFormData(prev => ({ ...prev, specializations: [...prev.specializations, trimmed] }));
    setNewSpecialization('');
  };

  const handleRemoveSpecialization = (index) => {
    setFormData(prev => ({ ...prev, specializations: prev.specializations.filter((_, i) => i !== index) }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.user.first_name.trim()) newErrors['user.first_name'] = 'First name is required';
    if (!formData.user.last_name.trim())  newErrors['user.last_name']  = 'Last name is required';
    if (!formData.user.email.trim())      newErrors['user.email']      = 'Email is required';
    if (!formData.user.phone.trim())      newErrors['user.phone']      = 'Phone is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      // ── Fix: PATCH the existing trainer, not POST a new one ──────
      await api.patch(`/trainers/${trainerId}/`, {
        user: formData.user,
        specializations_input: formData.specializations,
        trainer_type: formData.trainer_type,
        monthly_salary: formData.monthly_salary || 0,
        commission_percentage: formData.commission_percentage || 0,
      });
      router.push(`/trainers/${trainerId}`);
    } catch (err) {
      if (err.response?.data) setErrors(err.response.data);
      else alert('An error occurred.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <span className="text-gray-700 text-lg">Loading trainer details...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => router.push(`/trainers/${trainerId}`)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium">
              <ArrowLeft className="w-4 h-4" /> Back to Trainer
            </button>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-blue-600" /> Edit Trainer
          </h1>
          <p className="text-lg text-gray-600">Update trainer information and specializations.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Personal Info */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl"><User className="w-6 h-6 text-white" /></div>
                <h2 className="text-2xl font-semibold text-white">Personal Information</h2>
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { label: 'First Name', field: 'user.first_name', type: 'text', icon: null },
                  { label: 'Last Name',  field: 'user.last_name',  type: 'text', icon: null },
                ].map(({ label, field }) => (
                  <div key={field} className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">{label} *</label>
                    <input
                      value={field.includes('.') ? formData.user[field.split('.')[1]] : formData[field]}
                      onChange={e => handleInputChange(field, e.target.value)}
                      className={`w-full px-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors[field] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    />
                    {errors[field] && <p className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors[field]}</p>}
                  </div>
                ))}

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="email" value={formData.user.email}
                      onChange={e => handleInputChange('user.email', e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.email'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`} />
                  </div>
                  {errors['user.email'] && <p className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors['user.email']}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Phone *</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input value={formData.user.phone}
                      onChange={e => handleInputChange('user.phone', e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 h-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors['user.phone'] ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`} />
                  </div>
                  {errors['user.phone'] && <p className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors['user.phone']}</p>}
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 text-gray-400 w-5 h-5" />
                    <textarea value={formData.user.address}
                      onChange={e => handleInputChange('user.address', e.target.value)}
                      rows={3}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: specializations + compensation */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-5 flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl"><Award className="w-6 h-6 text-white" /></div>
                <h2 className="text-xl font-semibold text-white">Specializations</h2>
              </div>
              <div className="p-6 space-y-5">
                {/* Existing */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Select from existing</label>
                  <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-xl p-2 bg-gray-50 space-y-1">
                    {allSpecializations.map(spec => (
                      <button key={spec.id} type="button" onClick={() => handleSpecializationSelect(spec.name)}
                        disabled={formData.specializations.includes(spec.name)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${formData.specializations.includes(spec.name) ? 'bg-blue-100 text-blue-800 cursor-not-allowed' : 'hover:bg-white hover:shadow-sm'}`}>
                        {spec.name}{formData.specializations.includes(spec.name) && <span className="ml-2 text-xs">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add new */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Add new</label>
                  <div className="flex gap-2">
                    <input value={newSpecialization} onChange={e => setNewSpecialization(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSpecialization(); }}}
                      placeholder="e.g. Zumba"
                      className="flex-1 px-4 py-2 h-11 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    <button type="button" onClick={handleAddSpecialization}
                      className="h-11 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors">
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Selected */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Selected ({formData.specializations.length})</label>
                  <div className="min-h-16 border border-gray-200 rounded-xl p-3 bg-purple-50 flex flex-wrap gap-2">
                    {formData.specializations.length === 0
                      ? <span className="text-sm text-gray-400 w-full text-center py-3">None selected</span>
                      : formData.specializations.map((spec, i) => (
                        <span key={i} className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-lg text-sm font-medium border border-purple-200">
                          {spec}
                          <button type="button" onClick={() => handleRemoveSpecialization(i)} className="text-gray-400 hover:text-red-500">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                  </div>
                </div>

                {/* Compensation */}
                <div className="border-t border-gray-200 pt-5 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Trainer Type</label>
                    <select value={formData.trainer_type}
                      onChange={e => setFormData(prev => ({ ...prev, trainer_type: e.target.value }))}
                      className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white">
                      <option value="gym">Gym Trainer (Salary)</option>
                      <option value="private">Private Trainer (Commission)</option>
                    </select>
                  </div>

                  {formData.trainer_type === 'gym' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Salary (TND)</label>
                      <input type="number" value={formData.monthly_salary}
                        onChange={e => setFormData(prev => ({ ...prev, monthly_salary: e.target.value }))}
                        placeholder="e.g. 800"
                        className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>
                  )}

                  {formData.trainer_type === 'private' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Commission %</label>
                      <input type="number" min="0" max="100" value={formData.commission_percentage}
                        onChange={e => setFormData(prev => ({ ...prev, commission_percentage: e.target.value }))}
                        placeholder="e.g. 20"
                        className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" />
                      <p className="text-xs text-gray-500 mt-1">Deducted from member payments and logged as commission</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-4">
          <button type="button" onClick={() => router.push(`/trainers/${trainerId}`)}
            className="flex items-center gap-2 h-12 px-8 border border-gray-300 rounded-xl hover:bg-white shadow-md transition-all text-gray-700 font-medium">
            <X className="w-5 h-5" /> Cancel
          </button>
          <button type="button" onClick={handleSubmit} disabled={saving}
            className="flex items-center gap-2 h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl shadow-xl transition-all font-medium disabled:opacity-50">
            {saving
              ? <><div className="w-5 h-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> Saving...</>
              : <><Save className="w-5 h-5" /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainerEdit;