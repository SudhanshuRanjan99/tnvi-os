'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  firstName: string;
  lastName: string;
}

interface Org {
  name: string;
  modules: string[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [org, setOrg] = useState<Org | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    fetch('http://localhost:3000/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.statusCode === 401) {
          router.push('/login');
          return;
        }
        setUser(data.user);
        setOrg(data.organization);
        setLoading(false);
      })
      .catch(() => router.push('/login'));
  }, [router]);

  function handleLogout() {
    const token = localStorage.getItem('accessToken');
    fetch('http://localhost:3000/api/v1/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).finally(() => {
      localStorage.clear();
      router.push('/login');
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-900">{org?.name}</p>
        <div className="flex items-center gap-4">
          <p className="text-sm text-gray-700">{user?.firstName} {user?.lastName}</p>
          <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-900">
            Sign out
          </button>
        </div>
      </div>
      <div className="p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">
          Good day, {user?.firstName}
        </h1>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <a href="http://localhost:3002" className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 bg-slate-700 rounded-lg mb-4" />
            <h3 className="text-base font-medium text-gray-900 mb-1">Admin</h3>
            <p className="text-sm text-gray-500">Manage your organization</p>
          </a>
          <a href="http://localhost:3003" className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 bg-blue-600 rounded-lg mb-4" />
            <h3 className="text-base font-medium text-gray-900 mb-1">CRM</h3>
            <p className="text-sm text-gray-500">Contacts, deals and pipeline</p>
          </a>
          <a href="http://localhost:3004" className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 bg-amber-600 rounded-lg mb-4" />
            <h3 className="text-base font-medium text-gray-900 mb-1">Inventory</h3>
            <p className="text-sm text-gray-500">Products and stock</p>
          </a>
          <a href="http://localhost:3005" className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg mb-4" />
            <h3 className="text-base font-medium text-gray-900 mb-1">Finance</h3>
            <p className="text-sm text-gray-500">Invoices and payments</p>
          </a>
          <a href="http://localhost:3006" className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 bg-orange-600 rounded-lg mb-4" />
            <h3 className="text-base font-medium text-gray-900 mb-1">Documents</h3>
            <p className="text-sm text-gray-500">Files and folders</p>
          </a>
        </div>
      </div>
    </div>
  );
}