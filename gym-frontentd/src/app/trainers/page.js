'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import { 
  Edit, 
  Eye, 
  Trash2, 
  Mail, 
  User, 
  Phone, 
  MapPin, 
  Search, 
  Filter, 
  Plus,
  Users,
  Award,
  Activity,
  MoreVertical,
  X
} from 'lucide-react';

const TrainerManagement = () => {
  const [trainers, setTrainers] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);
  const router = useRouter();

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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.action-menu') && !e.target.closest('.action-trigger')) {
        setActionMenu(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const filteredTrainers = trainers.filter(trainer => {
    const fullName = `${trainer.user.first_name} ${trainer.user.last_name}`.toLowerCase();
    const matchesSearch = 
      fullName.includes(searchTerm.toLowerCase()) ||
      trainer.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainer.user.phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSpecialization = !selectedSpecialization || 
      trainer.specialization_names.some(name => name === selectedSpecialization);
    
    return matchesSearch && matchesSpecialization;
  });

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/trainers/${id}/`);
      setTrainers(prev => prev.filter(t => t.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete trainer:', err);
      alert('Failed to delete trainer. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Trainer Management
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Manage your fitness trainers and specializations
                  </p>
                </div>
                <button 
                  onClick={() => router.push('/trainers/add')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white flex items-center gap-2 h-12 px-6 rounded-xl shadow-lg transition-all duration-200 font-medium hover:shadow-xl transform hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  Add Trainer
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[
                { title: "Total Trainers", value: trainers.length, icon: Users, gradient: "from-blue-500 to-blue-600", bg: "bg-blue-50" },
                { title: "Specializations", value: specializations.length, icon: Award, gradient: "from-purple-500 to-purple-600", bg: "bg-purple-50" },
                { title: "Active Sessions", value: 0, icon: Activity, gradient: "from-green-500 to-green-600", bg: "bg-green-50" }
              ].map((stat, index) => (
                <div key={index} className={`${stat.bg} rounded-2xl shadow-lg border border-white/50 p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-105`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-4xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                      <p className="text-gray-600 font-medium">{stat.title}</p>
                    </div>
                    <div className={`bg-gradient-to-br ${stat.gradient} p-4 rounded-xl shadow-lg`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6 mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search trainers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 h-12 border border-gray-200 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-gray-500" />
                  <select
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-2 h-12 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm min-w-48"
                  >
                    <option value="">All Specializations</option>
                    {specializations.map(spec => (
                      <option key={spec.id} value={spec.name}>{spec.name}</option>
                    ))}
                  </select>
                </div>

                <div className="text-sm text-gray-500 flex items-center justify-center px-4 py-2 bg-gray-50 rounded-xl border border-gray-200">
                  {filteredTrainers.length} trainer{filteredTrainers.length !== 1 ? 's' : ''}
                </div>
              </div>
            </div>

            {/* Trainers Table */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-6 h-6 text-blue-600" />
                  Trainers List
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Trainer</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Contact</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Specializations</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="p-12 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <div className="w-5 h-5 animate-spin rounded-full border-3 border-blue-600 border-t-transparent"></div>
                            <span className="text-gray-500 font-medium">Loading trainers...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredTrainers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-12 text-center">
                          <div className="flex flex-col items-center space-y-3">
                            <Users className="w-16 h-16 text-gray-300" />
                            <span className="text-gray-500 text-lg font-medium">No trainers found</span>
                            <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
                          </div>
                        </td>
                      </tr>
                    ) : filteredTrainers.map(trainer => (
                      <tr key={trainer.id} className="hover:bg-blue-50/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
                              {getInitials(trainer.user.first_name, trainer.user.last_name)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900 truncate">
                                {trainer.user.first_name} {trainer.user.last_name}
                              </p>
                              <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {trainer.user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        
                        <td className="py-4 px-6">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-900">
                              <Phone className="w-4 h-4 text-gray-400" />
                              {trainer.user.phone}
                            </div>
                            {trainer.user.address && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                <span className="truncate max-w-xs">{trainer.user.address}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1">
                            {trainer.specialization_names && trainer.specialization_names.length > 0 ? (
                              trainer.specialization_names.map((specName, idx) => (
                                <span 
                                  key={idx} 
                                  className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
                                >
                                  {specName}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-500">No specializations</span>
                            )}
                          </div>
                        </td>
                        
                        <td className="py-4 px-6">
                          <div className="relative">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActionMenu(actionMenu === trainer.id ? null : trainer.id);
                              }}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors action-trigger"
                            >
                              <MoreVertical className="w-5 h-5 text-gray-600" />
                            </button>

                            {actionMenu === trainer.id && (
                              <div 
                                className="absolute right-0 top-10 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-[9999] min-w-48 action-menu"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActionMenu(null);
                                    router.push(`/trainers/${trainer.id}`);
                                  }}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                  View Details
                                </button>

                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActionMenu(null);
                                    router.push(`/trainers/${trainer.id}/edit`);
                                  }}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                  Edit Trainer
                                </button>

                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActionMenu(null);
                                    window.open(`mailto:${trainer.user.email}`);
                                  }}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                >
                                  <Mail className="w-4 h-4" />
                                  Send Email
                                </button>

                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActionMenu(null);
                                    setDeleteConfirm(trainer);
                                  }}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete Trainer
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Delete Modal */}
          {deleteConfirm && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Delete Trainer</h3>
                    <p className="text-sm text-gray-600">This action cannot be undone</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-700">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold">
                      {deleteConfirm.user.first_name} {deleteConfirm.user.last_name}
                    </span>
                    ?
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    This will permanently remove the trainer and all associated data.
                  </p>
                </div>
                
                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={() => setDeleteConfirm(null)}
                    disabled={deleting}
                    className="flex items-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl transition-colors font-medium"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleDelete(deleteConfirm.id)}
                    disabled={deleting}
                    className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 px-4 py-2 rounded-xl transition-colors font-medium disabled:opacity-50"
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
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainerManagement;