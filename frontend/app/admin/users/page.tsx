'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiUrl } from '@/lib/api';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData) as User;
    if (parsedUser.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }

    setCurrentUser(parsedUser);
    fetchUsers(token);
  }, [router]);

  const fetchUsers = async (token: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/users'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to fetch users.');
        return;
      }
      setUsers(data);
    } catch (err) {
      setError('Unable to reach the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (loading) return <div className="p-8 text-neutral-400">Loading team members...</div>;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10 border-b border-neutral-800 pb-6">
          <div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-sm text-slate-400 hover:text-slate-200 underline">
                ← Back to dashboard
              </Link>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">Team members</h1>
            <p className="mt-2 text-sm text-slate-400">Manage all team members and their roles.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleLogout} className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-700">
              Sign out
            </button>
          </div>
        </div>

        {error && <div className="mb-6 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

        <div className="rounded-3xl border border-neutral-800/70 bg-[#111827] p-6 shadow-2xl shadow-black/20">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold text-white">All team members</h2>
              <p className="mt-1 text-sm text-slate-400">Total: {users.length} members</p>
            </div>
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs uppercase tracking-[0.22em] text-cyan-300">Active</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-800">
                  <th className="text-left py-3 px-4 text-slate-400 font-semibold uppercase tracking-[0.08em]">Name</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-semibold uppercase tracking-[0.08em]">Email</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-semibold uppercase tracking-[0.08em]">Role</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-semibold uppercase tracking-[0.08em]">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-neutral-800/50 hover:bg-slate-900/30 transition">
                    <td className="py-4 px-4">
                      <p className="font-medium text-slate-100">{user.name}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-slate-400">{user.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] inline-block ${
                        user.role === 'ADMIN'
                          ? 'bg-purple-500/15 text-purple-300'
                          : 'bg-blue-500/15 text-blue-300'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 uppercase tracking-[0.1em]">
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-slate-400">No team members found.</p>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { title: 'Total members', value: users.length, color: 'text-cyan-300' },
            { title: 'Admins', value: users.filter(u => u.role === 'ADMIN').length, color: 'text-purple-300' },
            { title: 'Members', value: users.filter(u => u.role === 'MEMBER').length, color: 'text-blue-300' },
          ].map((stat) => (
            <div key={stat.title} className="rounded-3xl border border-neutral-800/70 bg-[#0f172a] p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{stat.title}</p>
              <p className={`mt-4 text-4xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
