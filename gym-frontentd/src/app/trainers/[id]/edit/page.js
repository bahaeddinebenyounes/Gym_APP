'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save } from 'lucide-react';

const TrainerForm = () => {
  const router = useRouter();
  const { id: trainerId } = useParams();
  const isEditing = !!trainerId;
  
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
  
  const [allSpecializations, setAllSpecializations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch all specializations
        const { data: specs } = await api.get('/specializations/');
        setAllSpecializations(specs);

        // If editing, fetch trainer data
        if (isEditing) {
          const { data: trainer } = await api.get(`/trainers/${trainerId}/`);
          setFormData({
            user: trainer.user,
            specializations: trainer.specializations || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trainerId, isEditing]);

  const handleInputChange = (path, value) => {
    setFormData(prev => {
      const keys = path.split('.');
      const lastKey = keys.pop();
      const nested = keys.reduce((obj, key) => obj[key], prev);
      nested[lastKey] = value;
      return { ...prev };
    });
  };

  const handleSpecializationChange = (specId) => {
    setFormData(prev => {
      const currentSpecs = prev.specializations;
      const isSelected = currentSpecs.includes(specId);
      
      if (isSelected) {
        return {
          ...prev,
          specializations: currentSpecs.filter(id => id !== specId)
        };
      } else {
        return {
          ...prev,
          specializations: [...currentSpecs, specId]
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      if (isEditing) {
        await api.put(`/trainers/${trainerId}/`, formData);
      } else {
        await api.post('/trainers/', formData);
      }
      router.push('/trainers');
    } catch (error) {
      console.error('Failed to save trainer:', error);
      alert('Error saving trainer. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-gray-700 text-lg">Loading trainer details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button 
            variant="outline" 
            onClick={() => router.push('/trainers')}
            className="flex items-center gap-2 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Trainers
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Trainer' : 'Create Trainer'}
          </h1>
        </div>

        {/* Form Container - Replacing Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          {/* CardHeader replacement */}
          <div className="border-b border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Trainer Information
            </h3>
          </div>
          
          {/* CardContent replacement */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <Input
                    value={formData.user.first_name}
                    onChange={(e) => handleInputChange('user.first_name', e.target.value)}
                    placeholder="First Name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <Input
                    value={formData.user.last_name}
                    onChange={(e) => handleInputChange('user.last_name', e.target.value)}
                    placeholder="Last Name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    value={formData.user.email}
                    onChange={(e) => handleInputChange('user.email', e.target.value)}
                    placeholder="Email"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <Input
                    value={formData.user.phone}
                    onChange={(e) => handleInputChange('user.phone', e.target.value)}
                    placeholder="Phone"
                    required
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <Input
                    value={formData.user.address}
                    onChange={(e) => handleInputChange('user.address', e.target.value)}
                    placeholder="Address"
                  />
                </div>
              </div>

              {/* Specializations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Specializations
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {allSpecializations.map(spec => (
                    <label key={spec.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        checked={formData.specializations.includes(spec.id)}
                        onChange={() => handleSpecializationChange(spec.id)}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{spec.name}</span>
                    </label>
                  ))}
                </div>
                {formData.specializations.length === 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    No specializations selected
                  </p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/trainers')}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {isEditing ? 'Update Trainer' : 'Create Trainer'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerForm;