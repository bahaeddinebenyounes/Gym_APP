'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Save, User, Mail, Phone, MapPin, Plus, X } from 'lucide-react';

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

  const handleSpecializationSelect = (e) => {
    const selectedSpecs = Array.from(e.target.selectedOptions, opt => opt.value);
    setFormData(prev => ({
      ...prev,
      specializations: [...new Set([...prev.specializations, ...selectedSpecs])]
    }));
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
      // Prepare data with specializations_input instead of specializations
      const submitData = {
        user: formData.user,
        specializations_input: formData.specializations
      };
      
      console.log('DEBUG: Current formData:', formData);
      console.log('DEBUG: Specializations array:', formData.specializations);
      console.log('DEBUG: Specializations length:', formData.specializations.length);
      console.log('DEBUG: Submitting data:', submitData);
      
      const response = await api.post('/trainers/', submitData);
      console.log('DEBUG: API response:', response.data);
      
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
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-xl mt-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Plus className="w-6 h-6" />
        Add New Trainer
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
            <Input
              value={formData.user.first_name}
              onChange={(e) => handleInputChange('user.first_name', e.target.value)}
              placeholder="First Name"
              className="h-11"
            />
            {errors['user.first_name'] && <p className="text-sm text-red-600">{errors['user.first_name']}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
            <Input
              value={formData.user.last_name}
              onChange={(e) => handleInputChange('user.last_name', e.target.value)}
              placeholder="Last Name"
              className="h-11"
            />
            {errors['user.last_name'] && <p className="text-sm text-red-600">{errors['user.last_name']}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <Input
              type="email"
              value={formData.user.email}
              onChange={(e) => handleInputChange('user.email', e.target.value)}
              placeholder="Email"
              className="h-11"
            />
            {errors['user.email'] && <p className="text-sm text-red-600">{errors['user.email']}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <Input
              value={formData.user.phone}
              onChange={(e) => handleInputChange('user.phone', e.target.value)}
              placeholder="Phone Number"
              className="h-11"
            />
            {errors['user.phone'] && <p className="text-sm text-red-600">{errors['user.phone']}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <Input
              value={formData.user.address}
              onChange={(e) => handleInputChange('user.address', e.target.value)}
              placeholder="Address"
              className="h-11"
            />
          </div>
        </div>

        {/* Specializations Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
          
          {/* Existing Specializations Select */}
          <select
            multiple
            disabled={loadingSpecializations}
            className="w-full h-24 border border-gray-300 rounded p-2 mb-2"
            onChange={handleSpecializationSelect}
            value={[]} // Keep it empty so selections don't stay highlighted
          >
            {allSpecializations.map(spec => (
              <option key={spec.id} value={spec.name}>
                {spec.name}
              </option>
            ))}
          </select>

          {/* Add New Specialization Input */}
          <div className="flex gap-2 mt-2">
            <Input
              value={newSpecialization}
              onChange={(e) => setNewSpecialization(e.target.value)}
              placeholder="Add new specialization"
              className="h-11"
              disabled={saving}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSpecialization();
                }
              }}
            />
            <Button
              type="button"
              onClick={handleAddSpecialization}
              disabled={saving || !newSpecialization.trim()}
              className="h-11"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Display Selected Specializations */}
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.specializations.map((spec, index) => (
              <div key={index} className="flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm">
                {spec}
                <button
                  type="button"
                  onClick={() => handleRemoveSpecialization(index)}
                  className="ml-2 text-gray-500 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
          >
            {saving ? 'Saving...' : (
              <>
                <Save className="w-4 h-4 mr-1" />
                Save Trainer
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TrainerAdd;