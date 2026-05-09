'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
  CreditCard,
  UserCheck,
  DollarSign,
  Settings,
  LogOut,
} from 'lucide-react';

export default function Sidebar() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div
      className={`bg-white border-r border-gray-200 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="border-b border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex-shrink-0">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-gray-900 truncate">
                  GYM PRO
                </span>
                <span className="text-xs text-gray-500 truncate">
                  Management System
                </span>
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="ml-auto p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 p-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {!sidebarCollapsed && 'Main Navigation'}
            </div>

            <SidebarLink
              href="/dashboard"
              icon={<LayoutDashboard className="w-5 h-5" />}
              text="Dashboard"
              collapsed={sidebarCollapsed}
            />
            <SidebarLink
              href="/members"
              icon={<Users className="w-5 h-5" />}
              text="Members"
              collapsed={sidebarCollapsed}
            />
            <SidebarLink
              href="/membershipplans"
              icon={<CreditCard className="w-5 h-5" />}
              text="Plans"
              collapsed={sidebarCollapsed}
            />
            <SidebarLink
              href="/trainers"
              icon={<UserCheck className="w-5 h-5" />}
              text="Trainers"
              collapsed={sidebarCollapsed}
            />
            <SidebarLink
              href="/payment"
              icon={<DollarSign className="w-5 h-5" />}
              text="Payments"
              collapsed={sidebarCollapsed}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4">
          <div className="space-y-1">

            <button
              onClick={() => {
                localStorage.clear();
                document.cookie =
                  'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/auth/login';
              }}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600 w-full text-left"
            >
              <LogOut className="w-5 h-5" />
              {!sidebarCollapsed && (
                <span className="font-medium">Sign Out</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarLink({ href, icon, text, collapsed }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
    >
      {icon}
      {!collapsed && <span className="font-medium">{text}</span>}
    </Link>
  );
}
