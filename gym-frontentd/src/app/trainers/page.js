'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Edit, Eye, Trash2, Mail, User, Phone, MapPin, Search, Filter, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const TrainerManagement = () => {
  const [trainers, setTrainers] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const router = useRouter();

  // Fetch trainers and specializations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [trainersRes, specializationsRes] = await Promise.all([
          api.get('/trainers/'),
          api.get('/specializations/')
        ]);
        setTrainers(trainersRes.data);
        setSpecializations(specializationsRes.data || []);
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter trainers based on search and specialization
  const filteredTrainers = trainers.filter(trainer => {
    const fullName = `${trainer.user.first_name} ${trainer.user.last_name}`.toLowerCase();
    const matchesSearch = 
      fullName.includes(searchTerm.toLowerCase()) ||
      trainer.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainer.user.phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Use specialization_names for filtering
    const matchesSpecialization = !selectedSpecialization || 
      trainer.specialization_names.some(name => name === selectedSpecialization);
    
    return matchesSearch && matchesSpecialization;
  });

  const handleDelete = async (id, trainerName) => {
    if (!confirm(`Are you sure you want to delete ${trainerName}?`)) return;
    
    try {
      await api.delete(`/trainers/${id}/`);
      setTrainers(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Failed to delete trainer:', err);
      alert('Failed to delete trainer. Please try again.');
    }
  };

  const handleView = (id) => {
    router.push(`/trainers/${id}`);
  };

  const handleEdit = (id) => {
    router.push(`/trainers/${id}/edit`);
  };

  const handleAdd = () => {
    router.push('/trainers/add');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-gray-700 text-lg">Loading trainers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Trainer Management</h1>
              <p className="text-gray-600 mt-2">Manage your fitness trainers and their specializations</p>
            </div>
            
            <Button 
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Trainer
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search trainers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="">All Specializations</option>
                {specializations.map(spec => (
                  <option key={spec.id} value={spec.name}>{spec.name}</option>
                ))}
              </select>
            </div>
            
            <div className="text-sm text-gray-500 flex items-center justify-center md:justify-end">
              <Badge variant="secondary" className="px-3 py-2">
                {filteredTrainers.length} trainer{filteredTrainers.length !== 1 ? 's' : ''} found
              </Badge>
            </div>
          </div>
        </div>

        {/* Trainers Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {filteredTrainers.length === 0 ? (
            <div className="text-center py-12">
              <User className="mx-auto w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No trainers found</h3>
              <p className="text-gray-500">Try adjusting your search criteria or add a new trainer.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trainer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Specializations
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTrainers.map((trainer) => (
                    <tr key={trainer.id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
                            {trainer.user.first_name.charAt(0)}{trainer.user.last_name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {trainer.user.first_name} {trainer.user.last_name}
                            </div>
                            <div className="text-sm text-gray-500">{trainer.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 space-y-1">
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            {trainer.user.phone}
                          </div>
                          {trainer.user.address && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="max-w-xs truncate">{trainer.user.address}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {/* Use specialization_names instead of specializations */}
                          {trainer.specialization_names && trainer.specialization_names.length > 0 ? (
                            trainer.specialization_names.map((specName, idx) => (
                              <Badge 
                                key={idx} 
                                variant="outline"
                                className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                              >
                                {specName}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-gray-500">No specializations</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleView(trainer.id)}
                            className="flex items-center gap-1 hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(trainer.id)}
                            className="flex items-center gap-1 hover:bg-gray-50"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(`mailto:${trainer.user.email}`)}
                            className="flex items-center gap-1 hover:bg-green-50"
                          >
                            <Mail className="w-4 h-4" />
                            Email
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(trainer.id, `${trainer.user.first_name} ${trainer.user.last_name}`)}
                            className="flex items-center gap-1 hover:bg-red-50 text-red-600 border-red-200"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainerManagement;