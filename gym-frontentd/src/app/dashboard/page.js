'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import {
  Users,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  ArrowRight,
  Activity,
  Minus,
} from 'lucide-react';

// ── Trend badge ───────────────────────────────────────────────────────────────
function TrendBadge({ value, inverse = false }) {
  if (value === null || value === undefined) {
    return (
      <span className="flex items-center gap-0.5 text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
        <Minus className="w-3 h-3" /> N/A
      </span>
    );
  }

  // For "expired" card a rise is bad, so pass inverse=true
  const isPositive = inverse ? value <= 0 : value >= 0;
  const color = isPositive
    ? 'text-emerald-600 bg-emerald-50'
    : 'text-rose-600 bg-rose-50';
  const Icon = value >= 0 ? TrendingUp : TrendingDown;
  const sign = value > 0 ? '+' : '';

  return (
    <span className={`flex items-center gap-0.5 text-xs font-semibold ${color} px-2 py-1 rounded-full`}>
      <Icon className="w-3 h-3" />
      {sign}{value}%
    </span>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ title, value, suffix, icon: Icon, accent, change, inverseChange, loading }) {
  return (
    <div
      className="relative bg-white rounded-2xl p-6 shadow-sm border border-gray-100
                 hover:shadow-md transition-all duration-200 overflow-hidden group"
    >
      {/* subtle background glow */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 ${accent}`}
      />

      <div className="flex items-start justify-between mb-5">
        <div className={`p-2.5 rounded-xl ${accent} bg-opacity-10`}>
          <Icon className={`w-5 h-5 ${accent.replace('bg-', 'text-')}`} />
        </div>
        <TrendBadge value={loading ? null : change} inverse={inverseChange} />
      </div>

      <p className="text-2xl font-bold text-gray-900 tabular-nums">
        {loading ? (
          <span className="inline-block w-16 h-7 bg-gray-100 rounded animate-pulse" />
        ) : (
          <>
            {value?.toLocaleString()}
            {suffix && <span className="ml-1 text-sm font-medium text-gray-400">{suffix}</span>}
          </>
        )}
      </p>
      <p className="mt-1 text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-1 text-xs text-gray-400">vs last month</p>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [stats, setStats]               = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [statsRes, paymentsRes] = await Promise.all([
          api.get('/membres/stats/'),
          api.get('/payments/'),
        ]);
        setStats(statsRes.data);
        setRecentPayments(paymentsRes.data.slice(0, 5));
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statCards = [
    {
      title: 'Total Members',
      value: stats?.total,
      icon: Users,
      accent: 'bg-blue-500',
      change: stats?.total_change,
    },
    {
      title: 'Active Members',
      value: stats?.active,
      icon: CheckCircle,
      accent: 'bg-emerald-500',
      change: stats?.active_change,
    },
    {
      title: 'Expired',
      value: stats?.expired,
      icon: AlertCircle,
        accent: 'bg-red-50 text-red-700 border-red-200', 
      change: stats?.expired_change,
      inverseChange: true,        // a rise in expired is bad
    },
    {
      title: 'Monthly Revenue',
      value: stats?.revenue,
      suffix: 'TND',
      icon: DollarSign,
      accent: 'bg-violet-50 text-violet-700 border-violet-200',
      change: stats?.revenue_change,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* ── Header ─────────────────────────────────────────────── */}
          <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Gym Overview
              </h1>
              <p className="mt-1 text-sm text-gray-500 flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                Here's what's happening with your gym today.
              </p>
            </div>

            <Link href="/members/addmember">
              <button className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                                 text-white font-semibold text-sm px-4 py-2.5 rounded-xl
                                 shadow-sm transition-colors">
                <Plus className="w-4 h-4" /> Add Member
              </button>
            </Link>
          </div>

          {/* ── Stat cards ─────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {statCards.map((card) => (
              <StatCard key={card.title} {...card} loading={loading} />
            ))}
          </div>

          {/* ── Bottom section ─────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Recent Transactions */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Recent Transactions</h2>
                <Link
                  href="/payment"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700
                             flex items-center gap-1 transition-colors"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      <th className="px-6 py-3 text-left">Member</th>
                      <th className="px-6 py-3 text-left">Amount</th>
                      <th className="px-6 py-3 text-left">Date</th>
                      <th className="px-6 py-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i}>
                            {Array.from({ length: 4 }).map((_, j) => (
                              <td key={j} className="px-6 py-4">
                                <div className="h-4 bg-gray-100 rounded animate-pulse w-24" />
                              </td>
                            ))}
                          </tr>
                        ))
                      : recentPayments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {payment.member_name || `Member #${payment.member}`}
                            </td>
                            <td className="px-6 py-4 font-bold text-blue-600">
                              {Number(payment.amount).toLocaleString()} TND
                            </td>
                            <td className="px-6 py-4 text-gray-500">
                              {new Date(payment.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <StatusPill status={payment.status} />
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>

                {!loading && recentPayments.length === 0 && (
                  <p className="text-center text-sm text-gray-400 py-10">
                    No transactions yet.
                  </p>
                )}
              </div>
            </div>

            {/* Side panel */}
            <div className="space-y-5">

              {/* Quick Actions */}
              <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-widest mb-4 opacity-80">
                  Quick Actions
                </h2>
                <div className="space-y-2.5">
                  {[
                    { label: 'Check Expirations', href: '/members?status=expired' },
                    { label: 'Record Payment',   href: '/payment/new' },
                  ].map(({ label, href }) => (
                    <Link key={label} href={href}>
                      <div className="flex items-center justify-between bg-white/10 hover:bg-white/20
                                      border border-white/20 rounded-xl px-4 py-2.5 cursor-pointer
                                      transition-colors group">
                        <span className="text-sm font-medium">{label}</span>
                        <ArrowRight className="w-4 h-4 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Business tip */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-violet-500" />
                  Business Tip
                </h2>
                {loading ? (
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-100 rounded animate-pulse" />
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-4/5" />
                  </div>
                ) : (
                  <p className="text-sm text-gray-600 leading-relaxed">
                    You have{' '}
                    <span className="font-bold text-rose-500">{stats?.expired ?? 0} expired</span>{' '}
                    memberships. Sending a renewal reminder this week could recover revenue quickly.
                  </p>
                )}
              </div>

              {/* Membership breakdown */}
              {!loading && stats && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h2 className="text-sm font-bold text-gray-900 mb-4">Membership Breakdown</h2>
                  <MembershipBar stats={stats} />
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// ── Status pill ───────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  const map = {
    paid:    'bg-emerald-50 text-emerald-700',
    pending: 'bg-amber-50 text-amber-700',
    overdue: 'bg-rose-50 text-rose-700',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

// ── Simple horizontal stacked bar ────────────────────────────────────────────
function MembershipBar({ stats }) {
  const total = stats.total || 1;
  const activePct  = Math.round((stats.active  / total) * 100);
  const expiredPct = Math.round((stats.expired / total) * 100);
  const suspPct    = 100 - activePct - expiredPct;

  return (
    <div>
      <div className="flex rounded-full overflow-hidden h-2.5 mb-3">
        <div className="bg-emerald-400 transition-all" style={{ width: `${activePct}%` }} />
        <div className="bg-rose-400   transition-all" style={{ width: `${expiredPct}%` }} />
        <div className="bg-gray-200   transition-all" style={{ width: `${Math.max(0, suspPct)}%` }} />
      </div>
      <div className="flex flex-col gap-1.5 text-xs text-gray-600">
        <LegendRow color="bg-emerald-400" label="Active"    value={stats.active}    pct={activePct} />
        <LegendRow color="bg-rose-400"   label="Expired"   value={stats.expired}   pct={expiredPct} />
        <LegendRow color="bg-gray-300"   label="Suspended" value={stats.suspended} pct={Math.max(0, suspPct)} />
      </div>
    </div>
  );
}

function LegendRow({ color, label, value, pct }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <span>{label}</span>
      </div>
      <span className="font-semibold text-gray-800">{value} <span className="text-gray-400 font-normal">({pct}%)</span></span>
    </div>
  );
}

export default Dashboard;