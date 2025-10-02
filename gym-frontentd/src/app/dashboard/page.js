'use client';
import React, { useState } from 'react';
import { 
  Users, 
  Activity, 
  DollarSign, 
  Dumbbell, 
  AlertTriangle, 
  Calendar,
  Plus,
  CreditCard,
  UserPlus,
  Clock,
  TrendingUp,
  TrendingDown,
  Bell,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  MoreHorizontal
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const Dashboard = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');

  // Sample data
  const kpiData = [
    {
      title: 'Total Members',
      value: '1,247',
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      title: 'Active Memberships',
      value: '982',
      change: '+8%',
      trend: 'up',
      icon: Activity,
      color: 'bg-green-500'
    },
    {
      title: 'Monthly Revenue',
      value: '$24,680',
      change: '+15%',
      trend: 'up',
      icon: DollarSign,
      color: 'bg-emerald-500'
    },
    {
      title: 'Total Trainers',
      value: '24',
      change: '+2',
      trend: 'up',
      icon: Dumbbell,
      color: 'bg-purple-500'
    },
    {
      title: 'Expiring Soon',
      value: '47',
      change: '+5',
      trend: 'up',
      icon: AlertTriangle,
      color: 'bg-orange-500'
    },
    {
      title: 'Upcoming Classes',
      value: '12',
      change: '-2',
      trend: 'down',
      icon: Calendar,
      color: 'bg-indigo-500'
    }
  ];

  const revenueData = [
    { name: 'Jan', revenue: 18000, members: 890 },
    { name: 'Feb', revenue: 19500, members: 920 },
    { name: 'Mar', revenue: 21000, members: 980 },
    { name: 'Apr', revenue: 22500, members: 1050 },
    { name: 'May', revenue: 23200, members: 1120 },
    { name: 'Jun', revenue: 24680, members: 1247 }
  ];

  const membershipData = [
    { name: 'Basic', value: 450, color: '#3B82F6' },
    { name: 'Premium', value: 320, color: '#10B981' },
    { name: 'VIP', value: 212, color: '#8B5CF6' },
    { name: 'Student', value: 265, color: '#F59E0B' }
  ];

  const recentActivity = [
    {
      id: 1,
      type: 'new_member',
      title: 'New member registered',
      description: 'Sarah Johnson joined Premium plan',
      time: '2 min ago',
      icon: UserPlus,
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'payment',
      title: 'Payment received',
      description: '$89 from Mike Chen - Monthly subscription',
      time: '15 min ago',
      icon: DollarSign,
      color: 'text-blue-600'
    },
    {
      id: 3,
      type: 'renewal',
      title: 'Membership renewed',
      description: 'Emma Davis extended VIP membership',
      time: '1 hour ago',
      icon: CheckCircle,
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'trainer',
      title: 'Trainer assigned',
      description: 'John Smith assigned to yoga class',
      time: '2 hours ago',
      icon: Dumbbell,
      color: 'text-orange-600'
    }
  ];

  const alerts = [
    {
      id: 1,
      type: 'warning',
      title: 'Memberships Expiring',
      description: '12 memberships expire in next 7 days',
      icon: AlertTriangle,
      color: 'bg-orange-100 text-orange-800 border-orange-200'
    },
    {
      id: 2,
      type: 'error',
      title: 'Payment Failures',
      description: '3 payment failures need attention',
      icon: XCircle,
      color: 'bg-red-100 text-red-800 border-red-200'
    },
    {
      id: 3,
      type: 'info',
      title: 'Class Cancellation',
      description: 'Morning yoga class cancelled today',
      icon: AlertCircle,
      color: 'bg-blue-100 text-blue-800 border-blue-200'
    }
  ];

  const upcomingClasses = [
    { id: 1, name: 'Morning Yoga', time: '09:00 AM', trainer: 'Lisa Wong', spots: '8/15' },
    { id: 2, name: 'HIIT Training', time: '10:30 AM', trainer: 'Mike Johnson', spots: '12/12' },
    { id: 3, name: 'Strength Training', time: '02:00 PM', trainer: 'David Lee', spots: '6/10' },
    { id: 4, name: 'Pilates', time: '04:00 PM', trainer: 'Sarah Kim', spots: '4/8' }
  ];

  const quickActions = [
    { title: 'Add New Member', icon: UserPlus, color: 'bg-blue-500 hover:bg-blue-600' },
    { title: 'Create Plan', icon: CreditCard, color: 'bg-green-500 hover:bg-green-600' },
    { title: 'Record Payment', icon: DollarSign, color: 'bg-purple-500 hover:bg-purple-600' },
    { title: 'Assign Trainer', icon: Dumbbell, color: 'bg-orange-500 hover:bg-orange-600' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening at your gym today.</p>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {['7d', '30d', '90d', '1y'].map((range) => (
            <button
              key={range}
              onClick={() => setSelectedTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedTimeRange === range
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '1 Year'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {kpiData.map((kpi, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${kpi.color}`}>
                <kpi.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`flex items-center text-sm ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {kpi.trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {kpi.change}
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{kpi.value}</h3>
            <p className="text-gray-600 text-sm">{kpi.title}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue & Members Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} />
              <Area type="monotone" dataKey="members" stroke="#10B981" fill="#10B981" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Membership Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Membership Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={membershipData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {membershipData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`p-2 rounded-lg bg-gray-100 ${activity.color}`}>
                    <activity.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{activity.title}</p>
                    <p className="text-gray-600 text-sm">{activity.description}</p>
                    <p className="text-gray-400 text-xs mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Classes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Today's Classes</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View Schedule</button>
            </div>
            <div className="space-y-3">
              {upcomingClasses.map((class_) => (
                <div key={class_.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{class_.name}</p>
                      <p className="text-gray-600 text-sm">{class_.trainer} • {class_.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{class_.spots}</span>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg text-white transition-colors ${action.color}`}
                >
                  <action.icon className="w-5 h-5" />
                  <span className="font-medium">{action.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Alerts</h3>
              <Bell className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-3 rounded-lg border ${alert.color}`}>
                  <div className="flex items-start space-x-2">
                    <alert.icon className="w-5 h-5 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{alert.title}</p>
                      <p className="text-sm opacity-80">{alert.description}</p>
                    </div>
                    <button className="text-sm hover:underline">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Member Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Member Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Check-ins Today</span>
                <span className="font-semibold text-gray-900">247</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Peak Hours</span>
                <span className="font-semibold text-gray-900">6-8 PM</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg. Session</span>
                <span className="font-semibold text-gray-900">1.2 hrs</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Retention Rate</span>
                <span className="font-semibold text-green-600">94%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;