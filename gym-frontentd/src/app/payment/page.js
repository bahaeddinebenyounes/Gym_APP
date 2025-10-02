'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { ArrowLeft, DollarSign, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PaymentPage = () => {
  const router = useRouter();
  const { id: memberId } = useParams();
  const [member, setMember] = useState(null);
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

   useEffect(() => {
    const fetchMember = async () => {
      const response = await api.get(`/membres/${id}/`);
      setMember(response.data);
    };
    fetchMember();
  }, []);

  if (!member) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin h-6 w-6 rounded-full border-4 border-blue-500 border-t-transparent mx-auto"></div>
        <p className="mt-2 text-gray-500">Loading member data...</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/payments/', { member: memberId, amount, due_date: dueDate });
      router.back();
    } catch {
      alert('Payment failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="flex items-center mb-6">
        <Button variant="outline" onClick={() => router.back()}><ArrowLeft /> Back</Button>
      </div>
      <h1 className="text-xl font-bold mb-4">Record Payment for {member.user.first_name}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input prepend={<DollarSign />} label="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
        <Input type="date" prepend={<Calendar />} label="Due Date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Submit Payment'}</Button>
        </div>
      </form>
    </div>
  );
};

export default PaymentPage;
