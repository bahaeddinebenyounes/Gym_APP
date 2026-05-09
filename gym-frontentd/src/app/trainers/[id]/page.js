'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Edit, Trash2, Mail, Phone, MapPin,
  Users, Award, Sparkles, X, Plus, DollarSign,
  CheckCircle, UserMinus, Search, CreditCard, Clock,
  BookOpen, Calendar
} from 'lucide-react';

// ── Small reusable Stripe pay button ────────────────────────────────────────
function StripePayButton({ paymentId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/stripe/trainer-payment/${paymentId}/`);
      // Redirect to Stripe Checkout
      window.location.href = res.data.checkout_url;
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not start payment.');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePay}
      disabled={loading}
      className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-all disabled:opacity-50"
    >
      {loading
        ? <div className="w-3 h-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
        : <CreditCard className="w-3 h-3" />}
      Pay via Stripe
    </button>
  );
}

// ── Status pill ──────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  return (
    <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
      status === 'paid'
        ? 'bg-green-100 text-green-700'
        : 'bg-yellow-100 text-yellow-700'
    }`}>
      {status}
    </span>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
const TrainerView = () => {
  const router = useRouter();
  const { id } = useParams();
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Course sessions with pending commissions
  const [courseSessions, setCourseSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // All trainer payments (manual + Stripe)
  const [allPayments, setAllPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  // Manual payment modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ amount: '', method: 'manual', note: '' });
  const [savingPayment, setSavingPayment] = useState(false);

  // Assign members
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [allMembers, setAllMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Handle Stripe return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('stripe_success')) {
      toast.success('Payment completed via Stripe!');
      window.history.replaceState({}, '', `/trainers/${id}`);
    }
    if (params.get('stripe_cancelled')) {
      toast.error('Stripe payment was cancelled.');
      window.history.replaceState({}, '', `/trainers/${id}`);
    }
  }, [id]);

  useEffect(() => { if (id) fetchAll(); }, [id]);

  const fetchAll = async () => {
    await fetchTrainer();
    await fetchAllPayments();
    await fetchCourseSessions();
  };

  const fetchTrainer = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/trainers/${id}/`);
      setTrainer(res.data);
    } catch {
      router.push('/trainers');
    } finally {
      setLoading(false);
    }
  };

  // Fetch ALL payments (not just recent 5)
  const fetchAllPayments = async () => {
    try {
      setLoadingPayments(true);
      const res = await api.get(`/trainers/${id}/payments/`);
      setAllPayments(res.data);
    } catch { /* ignore */ }
    finally { setLoadingPayments(false); }
  };

  // Fetch course sessions for this trainer that have pending commissions
  const fetchCourseSessions = async () => {
    try {
      setLoadingSessions(true);
      const coursesRes = await api.get('/courses/', {
        params: { search: '' }
      });
      // Filter courses assigned to this trainer
      const trainerCourses = coursesRes.data.filter(c => c.trainer === parseInt(id));
      
      // Fetch sessions for each course
      const allSessions = [];
      for (const course of trainerCourses) {
        const sessRes = await api.get(`/courses/${course.id}/sessions/`);
        sessRes.data.forEach(s => allSessions.push({ ...s, course_name: course.name }));
      }
      setCourseSessions(allSessions);
    } catch { /* ignore */ }
    finally { setLoadingSessions(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/trainers/${id}/`);
      router.push('/trainers');
    } catch { toast.error('Error deleting trainer.'); }
    finally { setDeleting(false); setDeleteConfirm(false); }
  };

const handleAddPayment = async () => {
  if (!paymentForm.amount) return;
  setSavingPayment(true);
  try {
    // 1. Create the payment as pending
    const res = await api.post(`/trainers/${id}/payments/`, {
      amount: parseFloat(paymentForm.amount),
      method: paymentForm.method,
      note: paymentForm.note,
      status: 'pending'   // always pending first
    });

    setShowPaymentModal(false);
    setPaymentForm({ amount: '', method: 'manual', note: '' });

    if (paymentForm.method === 'online') {
      // 2. If online, immediately redirect to Stripe
      const stripeRes = await api.post(`/stripe/trainer-payment/${res.data.id}/`);
      window.location.href = stripeRes.data.checkout_url;
    } else {
      // 3. Manual cash — mark paid directly
      await api.patch(`/trainers/${id}/payments/${res.data.id}/`, { status: 'paid' });
      toast.success('Payment recorded!');
      fetchAllPayments();
    }
  } catch {
    toast.error('Failed to record payment.');
  } finally {
    setSavingPayment(false);
  }
};

  const handleUnassignMember = async (memberId) => {
    try {
      await api.post(`/trainers/${id}/unassign-member/${memberId}/`);
      fetchTrainer();
    } catch { toast.error('Failed to unassign member.'); }
  };

  const openAssignModal = async () => {
    setShowAssignModal(true);
    try {
      const res = await api.get('/membres/');
      setAllMembers(res.data.filter(m => !trainer.assigned_members?.some(am => am.id === m.id)));
    } catch { toast.error('Failed to load members.'); }
  };

  const handleAssignMember = async (memberId) => {
    setAssigning(true);
    try {
      await api.post(`/trainers/${id}/assign-members/`, { member_ids: [memberId] });
      fetchTrainer();
      setAllMembers(prev => prev.filter(m => m.id !== memberId));
    } catch { toast.error('Failed to assign member.'); }
    finally { setAssigning(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <span className="text-gray-700 text-lg">Loading trainer details...</span>
      </div>
    </div>
  );

  if (!trainer) return null;

  const fullName   = `${trainer.user.first_name} ${trainer.user.last_name}`;
  const isPrivate  = trainer.trainer_type === 'private';
  const pendingPayments = allPayments.filter(p => p.status === 'pending');
  const paidPayments    = allPayments.filter(p => p.status === 'paid');
  const totalPending    = pendingPayments.reduce((s, p) => s + parseFloat(p.amount), 0);
  const filteredMembers = allMembers.filter(m =>
    `${m.user.first_name} ${m.user.last_name}`.toLowerCase().includes(memberSearch.toLowerCase())
  );
  const pendingCourseSessions = courseSessions.filter(s => s.trainer_payment_amount != null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/trainers')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-white transition-all shadow-md text-gray-700 font-medium">
              <ArrowLeft className="w-4 h-4" /> Back to Trainers
            </button>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-blue-600" /> {fullName}
              </h1>
              <p className="text-gray-600">Trainer Details</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => router.push(`/trainers/${id}/edit`)}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-3 rounded-xl shadow-lg font-medium transition-all">
              <Edit className="w-4 h-4" /> Edit
            </button>
            <button onClick={() => setDeleteConfirm(true)}
              className="border-2 border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">

            {/* Profile */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  {trainer.user.first_name[0]}{trainer.user.last_name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${
                      isPrivate ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {isPrivate ? 'Private Trainer' : 'Gym Trainer'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-600 text-sm">
                    <span className="flex items-center gap-2"><Mail className="w-4 h-4" />{trainer.user.email}</span>
                    <span className="flex items-center gap-2"><Phone className="w-4 h-4" />{trainer.user.phone}</span>
                    {trainer.user.address && <span className="flex items-center gap-2 md:col-span-2"><MapPin className="w-4 h-4" />{trainer.user.address}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Specializations */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" /> Specializations
              </h3>
              <div className="flex flex-wrap gap-2">
                {trainer.specialization_names?.length > 0
                  ? trainer.specialization_names.map((s, i) => (
                    <span key={i} className="px-4 py-2 rounded-lg text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200">{s}</span>
                  ))
                  : <p className="text-gray-500">No specializations added</p>}
              </div>
            </div>

            {/* ── Pending payments summary banner ───────────────────── */}
            {totalPending > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-6 h-6 text-amber-600" />
                  <div>
                    <p className="font-bold text-amber-800">Pending amount: {totalPending.toFixed(2)} TND</p>
                    <p className="text-xs text-amber-600">{pendingPayments.length} payment(s) awaiting settlement</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Trainer payments (salary / manual commissions) ────── */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" /> Trainer Payments
                </h3>
                <button onClick={() => setShowPaymentModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-all">
                  <Plus className="w-4 h-4" /> Record Manual Payment
                </button>
              </div>

              {/* Compensation info */}
              <div className={`mb-4 p-4 rounded-xl border ${isPrivate ? 'bg-purple-50 border-purple-200' : 'bg-blue-50 border-blue-200'}`}>
                {isPrivate
                  ? <p className="text-sm text-purple-700"><span className="font-semibold">Commission rate:</span> {trainer.commission_percentage}% of member payments</p>
                  : <p className="text-sm text-blue-700"><span className="font-semibold">Monthly salary:</span> {trainer.monthly_salary} TND</p>}
              </div>

              {loadingPayments ? (
                <div className="py-6 flex justify-center"><div className="w-5 h-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" /></div>
              ) : allPayments.length === 0 ? (
                <p className="text-center text-gray-500 py-6">No payments recorded yet</p>
              ) : (
                <div className="space-y-2">
                  {allPayments.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div>
                        <p className="font-medium text-gray-900">{parseFloat(p.amount).toFixed(2)} TND</p>
                        <p className="text-xs text-gray-500">{p.date} · {p.method}{p.note ? ` · ${p.note}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={p.status} />
                        {/* ── Stripe pay button for pending payments ── */}
                        {p.status === 'pending' && (
                          <StripePayButton paymentId={p.id} onSuccess={fetchAllPayments} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Course session commissions ─────────────────────────── */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-violet-600" /> Course Session Commissions
              </h3>

              {loadingSessions ? (
                <div className="py-6 flex justify-center"><div className="w-5 h-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" /></div>
              ) : courseSessions.length === 0 ? (
                <p className="text-center text-gray-500 py-6">No course sessions logged for this trainer</p>
              ) : (
                <div className="space-y-2">
                  {courseSessions.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div>
                        <p className="font-medium text-gray-900">{s.course_name}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          {s.date}
                          {s.notes && <span>· {s.notes}</span>}
                          <span>· {s.attendee_count} attendees</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {s.trainer_payment_amount != null && (
                          <span className="text-sm font-bold text-violet-700">
                            {s.trainer_payment_amount.toFixed(2)} TND
                          </span>
                        )}
                        {/* The session commission is a TrainerPayment record — find and pay it */}
                        {s.trainer_payment_id && (
                          <StripePayButton paymentId={s.trainer_payment_id} onSuccess={fetchCourseSessions} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assigned Members */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" /> Assigned Members ({trainer.assigned_members_count || 0})
                </h3>
                <button onClick={openAssignModal}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-all">
                  <Plus className="w-4 h-4" /> Assign Member
                </button>
              </div>
              {trainer.assigned_members?.length > 0 ? (
                <div className="space-y-2">
                  {trainer.assigned_members.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div>
                        <p className="font-medium text-gray-900">{member.name}</p>
                        <p className="text-xs text-gray-500">{member.email} · {member.membership_type}</p>
                      </div>
                      <button onClick={() => handleUnassignMember(member.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Unassign">
                        <UserMinus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8"><Users className="w-12 h-12 text-gray-300 mx-auto mb-2" /><p className="text-gray-500">No assigned members</p></div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                {[
                  { label: 'Assigned Members', value: trainer.assigned_members_count || 0, icon: Users, color: 'blue' },
                  { label: isPrivate ? 'Commission' : 'Monthly Salary', value: isPrivate ? `${trainer.commission_percentage}%` : `${trainer.monthly_salary} TND`, icon: DollarSign, color: 'green' },
                  { label: 'Pending Payments', value: `${totalPending.toFixed(2)} TND`, icon: Clock, color: 'amber' },
                  { label: 'Total Sessions', value: courseSessions.length, icon: BookOpen, color: 'violet' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className={`flex items-center justify-between p-3 bg-${color}-50 rounded-xl`}>
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 text-${color}-600`} />
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </div>
                    <span className={`text-base font-bold text-${color}-600`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Manual Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Record Manual Payment</h3>
                <button onClick={() => setShowPaymentModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Amount (TND) *</label>
                  <input type="number" value={paymentForm.amount}
                    onChange={e => setPaymentForm(p => ({ ...p, amount: e.target.value }))}
                    placeholder={isPrivate ? 'Commission amount' : String(trainer.monthly_salary)}
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Method</label>
                  <select value={paymentForm.method}
                    onChange={e => setPaymentForm(p => ({ ...p, method: e.target.value }))}
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                    <option value="manual">Manual (Cash)</option>
                    <option value="online">Online Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Note (optional)</label>
                  <input value={paymentForm.note}
                    onChange={e => setPaymentForm(p => ({ ...p, note: e.target.value }))}
                    placeholder="e.g. May salary"
                    className="w-full px-4 py-3 h-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-6">
                <button onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button onClick={handleAddPayment} disabled={savingPayment || !paymentForm.amount}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium disabled:opacity-50 flex items-center gap-2">
                  {savingPayment ? <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <CheckCircle className="w-4 h-4" />}
                  Save Payment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assign Member Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Assign Member</h3>
                <button onClick={() => { setShowAssignModal(false); setMemberSearch(''); }}><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2">
                {filteredMembers.length === 0
                  ? <p className="text-center text-gray-500 py-6">No unassigned members found</p>
                  : filteredMembers.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div>
                        <p className="font-medium text-gray-900">{m.user.first_name} {m.user.last_name}</p>
                        <p className="text-xs text-gray-500">{m.user.email}</p>
                      </div>
                      <button onClick={() => handleAssignMember(m.id)} disabled={assigning}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium disabled:opacity-50">
                        Assign
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center"><Trash2 className="w-6 h-6 text-red-600" /></div>
                <div><h3 className="text-lg font-semibold text-gray-900">Delete Trainer</h3><p className="text-sm text-gray-600">This cannot be undone</p></div>
              </div>
              <p className="text-gray-700 mb-6">Delete <span className="font-semibold">{fullName}</span>?</p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteConfirm(false)} disabled={deleting}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-medium">
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button onClick={handleDelete} disabled={deleting}
                  className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 px-4 py-2 rounded-xl font-medium disabled:opacity-50">
                  {deleting ? <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Trash2 className="w-4 h-4" />}
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerView;