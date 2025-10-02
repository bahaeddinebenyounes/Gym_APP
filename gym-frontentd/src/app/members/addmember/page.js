'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { 
  User, 
  Save, 
  X, 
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
  Wifi
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AddMember = () => {
  const [formData, setFormData] = useState({
    // User fields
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

  const membershipTypes = [
    { value: 'Basic', label: 'Basic', duration: 1, price: 50 },
    { value: 'Premium', label: 'Premium', duration: 3, price: 120 },
    { value: 'VIP', label: 'VIP', duration: 6, price: 200 },
    { value: 'Student', label: 'Student', duration: 1, price: 30 }
  ];

  // Fetch trainers on component mount
  useEffect(() => {
    api.get('/trainers/')
      .then(res => setTrainers(res.data))
      .catch(err => console.error('Error fetching trainers:', err));
  }, []);

  // Auto-calculate end date when membership type or start date changes
  useEffect(() => {
    if (formData.start_date && formData.membership_type) {
      const selectedType = membershipTypes.find(type => type.value === formData.membership_type);
      if (selectedType) {
        const startDate = new Date(formData.start_date);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + selectedType.duration);
        
        setFormData(prev => ({
          ...prev,
          end_date: endDate.toISOString().split('T')[0]
        }));
      }
    }
  }, [formData.start_date, formData.membership_type]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
   
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation (basic)
    const phoneRegex = /[\d\s\-\(\)]{8,}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Date validation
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
    
    if (!validateForm()) {
      return;
    }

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
      
      // Reset form after successful submission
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
        console.log('Error data:', errorData);

        // Gestion des erreurs imbriquées dans 'user'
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

        // Gestion des erreurs non-user
        if (errorData.non_field_errors) {
          backendErrors.general = Array.isArray(errorData.non_field_errors) 
            ? errorData.non_field_errors[0] 
            : errorData.non_field_errors;
        }

        // Top-level field errors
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
          backendErrors.general = 'Une erreur est survenue lors de la création du membre.';
        }
      } else {
        backendErrors.general = 'Une erreur est survenue lors de la création du membre.';
      }

      setErrors(backendErrors);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedMembershipInfo = () => {
    return membershipTypes.find(type => type.value === formData.membership_type);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/memberlist">
              <Button variant="outline" className="flex items-center gap-2 hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4" />
                Back to Members
              </Button>
            </Link>
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Add New Member</h1>
            <p className="text-lg text-gray-600">Create a new member account and set up their membership details.</p>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 shadow-sm">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-green-900">Member Created Successfully!</h3>
              <p className="text-sm text-green-700">The new member has been added to the system.</p>
            </div>
          </div>
        )}

        {/* General Error Message */}
        {errors.general && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-900">Error</h3>
              <p className="text-sm text-red-700">{errors.general}</p>
            </div>
          </div>
        )}

        {/* Form Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information - Takes 2/3 of the space */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Personal Information</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        className={`pl-10 h-11 ${errors.email ? 'border-red-300 focus:border-red-500' : 'focus:border-blue-500'}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      First Name *
                    </label>
                    <Input
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      className={`h-11 ${errors.first_name ? 'border-red-300 focus:border-red-500' : 'focus:border-blue-500'}`}
                    />
                    {errors.first_name && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.first_name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Last Name *
                    </label>
                    <Input
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      className={`h-11 ${errors.last_name ? 'border-red-300 focus:border-red-500' : 'focus:border-blue-500'}`}
                    />
                    {errors.last_name && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.last_name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        className={`pl-10 h-11 ${errors.phone ? 'border-red-300 focus:border-red-500' : 'focus:border-blue-500'}`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Enter full address"
                        rows={3}
                        className={`w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${errors.address ? 'border-red-300 focus:border-red-500' : ''}`}
                      />
                    </div>
                    {errors.address && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* RFID/NFC Section */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mt-8">
              <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Cpu className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Access Control</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      RFID Card UID (Optional)
                    </label>
                    <div className="relative">
                      <Cpu className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        name="rfid_uid"
                        value={formData.rfid_uid}
                        onChange={handleChange}
                        placeholder="Scan RFID card or enter UID"
                        className={`pl-10 h-11 ${errors.rfid_uid ? 'border-red-300 focus:border-red-500' : 'focus:border-green-500'}`}
                      />
                    </div>
                    {errors.rfid_uid && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.rfid_uid}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      Present RFID card to scanner or enter UID manually
                    </p>
                  </div>

                  
                </div>

                {/* Access Control Summary */}
                <div className="mt-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                  <h3 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    Access Control Status
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-green-700">RFID Access:</span>
                      <Badge className={`text-xs ${formData.rfid_uid ? 'bg-green-100 text-green-800 border-green-300' : 'bg-gray-100 text-gray-600 border-gray-300'}`}>
                        {formData.rfid_uid ? 'Configured' : 'Not Set'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Membership Information - Takes 1/3 of the space */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden h-fit">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Membership Details</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Membership Type
                  </label>
                  <select
                    name="membership_type"
                    value={formData.membership_type}
                    onChange={handleChange}
                    className="w-full px-3 py-2 h-11 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                  >
                    {membershipTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label} - ${type.price} ({type.duration} month{type.duration > 1 ? 's' : ''})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="date"
                      name="start_date"
                      value={formData.start_date}
                      onChange={handleChange}
                      className="pl-10 h-11 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="date"
                      name="end_date"
                      value={formData.end_date}
                      onChange={handleChange}
                      className={`pl-10 h-11 ${errors.end_date ? 'border-red-300 focus:border-red-500' : 'focus:border-purple-500'}`}
                    />
                  </div>
                  {errors.end_date && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.end_date}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Assign Trainer (Optional)
                  </label>
                  <select
                    name="trainer"
                    value={formData.trainer}
                    onChange={handleChange}
                    className="w-full px-3 py-2 h-11 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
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
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Membership Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Type:</span>
                      <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                        {getSelectedMembershipInfo()?.label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Duration:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {getSelectedMembershipInfo()?.duration} month{getSelectedMembershipInfo()?.duration > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Price:</span>
                      <span className="text-lg font-bold text-purple-600">
                        ${getSelectedMembershipInfo()?.price}
                      </span>
                    </div>
                    {formData.trainer && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Trainer:</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium text-gray-900">Assigned</span>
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
          <Button 
            type="button" 
            variant="outline" 
            className="flex items-center justify-center gap-2 h-11 px-8 border-gray-300 hover:bg-gray-50"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button 
            type="button" 
            onClick={handleSubmit}
            className="flex items-center justify-center gap-2 h-11 px-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create Member
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddMember;