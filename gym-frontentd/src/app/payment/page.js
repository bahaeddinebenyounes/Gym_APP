'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { 
  DollarSign, 
  Calendar, 
  Search, 
  Download, 
  Activity, 
  User, 
  Mail, 
  Phone,
  Clock,
  ArrowRight
} from 'lucide-react';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(
  () => searchParams.get('member') || ''
);
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const response = await api.get('/payments/');
        setPayments(response.data);
      } catch (error) {
        console.error("Error fetching payments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter(payment => 
    payment.member_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.member_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const exportToCSV = () => {
  const headers = ['Member Name', 'Email', 'Phone', 'Amount (TND)', 'Date', 'Subscription End', 'Status'];
  const rows = filteredPayments.map(p => [
    p.member_name,
    p.member_email,
    p.member_phone,
    p.amount,
    new Date(p.date).toLocaleDateString(),
    new Date(p.subscription_end).toLocaleDateString(),
    p.status
  ]);
  
  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${v ?? ''}"`).join(','))
    .join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payments_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  Payment History
                </h1>
                <p className="text-gray-600 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Track and monitor all membership transactions
                </p>
              </div>
              <button 
              onClick={exportToCSV}
              className="border border-gray-200 hover:bg-white text-gray-700 flex items-center gap-2 h-12 px-5 rounded-xl transition-all duration-200 font-medium shadow-sm hover:shadow-md bg-white/50 backdrop-blur-sm"
            >
              <Download className="w-4 h-4" /> 
              Export CSV
            </button>
            </div>
          </div>

          {/* Search Filter */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6 mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by member name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 h-12 border border-gray-200 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
              />
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-blue-600" />
                Transactions
              </h2>
              <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {filteredPayments.length} Total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Member Details</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Payment Info</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Subscription End</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-5 h-5 animate-spin rounded-full border-3 border-blue-600 border-t-transparent"></div>
                          <span className="text-gray-500 font-medium">Loading history...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center text-gray-500">No payments found.</td>
                    </tr>
                  ) : filteredPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-blue-50/50 transition-colors">
                      {/* Member Details */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900">{payment.member_name}</span>
                          <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                            <Mail className="w-3 h-3" /> {payment.member_email}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {payment.member_phone}
                          </span>
                        </div>
                      </td>

                      {/* Payment Info */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-blue-700">{payment.amount} TND</span>
                          <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3" /> Paid: {new Date(payment.date).toLocaleDateString()}
                          </span>
                        </div>
                      </td>

                      {/* Subscription End */}
                      <td className="py-4 px-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm font-semibold">
                            {new Date(payment.subscription_end).toLocaleDateString()}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          payment.status === 'paid' 
                            ? 'bg-green-100 text-green-700 border border-green-200' 
                            : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PaymentHistory;
