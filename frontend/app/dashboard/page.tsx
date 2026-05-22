'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiUrl } from '@/lib/api';

type MetricCard = {
  label: string;
  value: number;
  color: string;
};

type Task = {
  id: string;
  title: string;
  description: string;
  status: string;
  assignedToId: string | null;
  dueDate: string | null;
};

type Project = {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
};

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function Dashboard() {
  const [metrics, setMetrics] = useState<{ totalTasks: number; inProgressTasks: number; completedTasks: number; overdueTasks: number } | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskProjectId, setNewTaskProjectId] = useState('');
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchDashboard = async (token: string, userData: User) => {
    try {
      const [metricsRes, projectsRes] = await Promise.all([
        fetch(apiUrl('/api/dashboard/metrics'), { headers: { Authorization: `Bearer ${token}` } }),
        fetch(apiUrl('/api/projects'), { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const metricsData = await metricsRes.json();
      const projectsData = await projectsRes.json();
      setMetrics(metricsData);
      setProjects(projectsData);

      if (userData.role === 'ADMIN') {
        const usersRes = await fetch(apiUrl('/api/users'), { headers: { Authorization: `Bearer ${token}` } });
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      setError('Unable to load dashboard data. Please refresh.');
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData) as User;
    setUser(parsedUser);
    fetchDashboard(token, parsedUser);
  }, [router]);

  const refreshProjects = async (token: string) => {
    const res = await fetch(apiUrl('/api/projects'), { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setProjects(data);
  };

  const handleCreateProject = async () => {
    if (!newProjectName || !newProjectDescription || !user) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    setLoading(true);
    setError('');
    const response = await fetch(apiUrl('/api/projects'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: newProjectName, description: newProjectDescription }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data?.error || 'Failed to create project.');
      return;
    }

    setNewProjectName('');
    setNewProjectDescription('');
    refreshProjects(token);
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle || !newTaskProjectId || !newTaskAssigneeId || !user) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    setLoading(true);
    setError('');
    const response = await fetch(apiUrl('/api/tasks'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: newTaskTitle,
        description: newTaskDescription,
        dueDate: newTaskDueDate || new Date().toISOString(),
        projectId: newTaskProjectId,
        assignedToId: newTaskAssigneeId,
      }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data?.error || 'Failed to create task.');
      return;
    }

    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskProjectId('');
    setNewTaskAssigneeId('');
    setNewTaskDueDate('');
    refreshProjects(token);
  };

  const handleStatusUpdate = async (taskId: string, nextStatus: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setError('');
    const response = await fetch(apiUrl(`/api/tasks/${taskId}/status`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data?.error || 'Unable to update task status.');
      return;
    }

    refreshProjects(token);
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (!metrics || !user) return <div className="p-8 text-neutral-400">Loading Client Dashboard...</div>;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white p-8 font-sans">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10 border-b border-neutral-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">TeamFlow Dashboard</h1>
          <p className="mt-2 text-sm text-slate-400">Logged in as <span className="font-semibold text-slate-100">{user.name}</span> ({user.role})</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {user.role === 'ADMIN' && (
            <Link href="/admin/users" className="rounded-2xl bg-slate-700 px-4 py-2 text-sm text-slate-100 transition hover:bg-slate-600">
              Manage team
            </Link>
          )}
          <button onClick={handleLogout} className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-700">
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

      <div className="grid gap-6 md:grid-cols-4 mb-10">
        {([
          { label: 'Total tasks', value: metrics.totalTasks, color: 'text-indigo-400' },
          { label: 'In progress', value: metrics.inProgressTasks, color: 'text-amber-400' },
          { label: 'Completed', value: metrics.completedTasks, color: 'text-emerald-400' },
          { label: 'Overdue', value: metrics.overdueTasks, color: 'text-rose-400' },
        ] as MetricCard[]).map((item) => (
          <div key={item.label} className="rounded-3xl border border-neutral-800/70 bg-[#121827] p-6 shadow-xl shadow-black/20">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
            <p className={`mt-4 text-4xl font-bold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          <div className="rounded-3xl border border-neutral-800/70 bg-[#111827] p-6 shadow-2xl shadow-black/20">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white">Project pipeline</h2>
                <p className="text-sm text-slate-400">Review all active projects and task assignments.</p>
              </div>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-400">Live</span>
            </div>

            <div className="space-y-6">
              {projects.map((project) => (
                <div key={project.id} className="rounded-3xl border border-neutral-800/80 bg-[#0f172a] p-5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-cyan-200">{project.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">{project.description}</p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-400">{project.tasks.length} tasks</span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {project.tasks.length === 0 ? (
                      <p className="text-sm text-slate-500">No tasks assigned yet.</p>
                    ) : (
                      project.tasks.map((task) => (
                        <div key={task.id} className="rounded-2xl border border-neutral-800/80 bg-slate-950/70 p-4">
                          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div>
                              <p className="text-sm font-medium text-slate-200">{task.title}</p>
                              <p className="mt-1 text-xs text-slate-500">{task.description || 'No description provided.'}</p>
                              <p className="mt-2 text-xs text-slate-500">Due {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'not set'}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`rounded-full px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] ${
                                task.status === 'DONE' ? 'bg-emerald-500/15 text-emerald-300' :
                                task.status === 'IN_PROGRESS' ? 'bg-amber-500/15 text-amber-300' :
                                'bg-slate-700/80 text-slate-300'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              {(user.role === 'ADMIN' || task.assignedToId === user.id) && task.status !== 'DONE' ? (
                                <button
                                  onClick={() => handleStatusUpdate(task.id, task.status === 'TODO' ? 'IN_PROGRESS' : 'DONE')}
                                  className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                                >
                                  {task.status === 'TODO' ? 'Start' : 'Complete'}
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {user.role === 'ADMIN' && (
            <div className="rounded-3xl border border-neutral-800/70 bg-[#111827] p-6 shadow-2xl shadow-black/20">
              <h2 className="text-xl font-semibold text-white">Admin controls</h2>
              <p className="mt-2 text-sm text-slate-400">Create a project or assign a new task to a team member.</p>

              <div className="mt-6 space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3 rounded-3xl border border-neutral-800/80 bg-slate-950/80 p-4">
                    <h3 className="text-sm font-semibold text-white">New project</h3>
                    <input
                      value={newProjectName}
                      onChange={(event) => setNewProjectName(event.target.value)}
                      placeholder="Project name"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <textarea
                      value={newProjectDescription}
                      onChange={(event) => setNewProjectDescription(event.target.value)}
                      placeholder="Project description"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={handleCreateProject}
                      disabled={loading}
                      className="w-full rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Add project
                    </button>
                  </div>

                  <div className="space-y-3 rounded-3xl border border-neutral-800/80 bg-slate-950/80 p-4">
                    <h3 className="text-sm font-semibold text-white">New task</h3>
                    <input
                      value={newTaskTitle}
                      onChange={(event) => setNewTaskTitle(event.target.value)}
                      placeholder="Task title"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <textarea
                      value={newTaskDescription}
                      onChange={(event) => setNewTaskDescription(event.target.value)}
                      placeholder="Task description"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <select
                      value={newTaskProjectId}
                      onChange={(event) => setNewTaskProjectId(event.target.value)}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    >
                      <option value="">Select project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>{project.name}</option>
                      ))}
                    </select>
                    <select
                      value={newTaskAssigneeId}
                      onChange={(event) => setNewTaskAssigneeId(event.target.value)}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    >
                      <option value="">Assign to member</option>
                      {users.map((member) => (
                        <option key={member.id} value={member.id}>{member.name} ({member.role})</option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(event) => setNewTaskDueDate(event.target.value)}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={handleCreateTask}
                      disabled={loading}
                      className="w-full rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Create task
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-neutral-800/70 bg-[#111827] p-6 shadow-2xl shadow-black/20">
            <h2 className="text-xl font-semibold text-white">Team status</h2>
            <p className="mt-2 text-sm text-slate-400">This board contains live analytics for active work and overdue tasks.</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-neutral-800/80 bg-slate-950/80 p-4">
                <p className="text-sm text-slate-400">Members</p>
                <p className="mt-2 text-2xl font-semibold text-white">{users.length || 0}</p>
              </div>
              <div className="rounded-3xl border border-neutral-800/80 bg-slate-950/80 p-4">
                <p className="text-sm text-slate-400">Projects</p>
                <p className="mt-2 text-2xl font-semibold text-white">{projects.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-800/70 bg-[#111827] p-6 shadow-2xl shadow-black/20">
            <h3 className="text-lg font-semibold text-white">Quick actions</h3>
            <p className="mt-2 text-sm text-slate-400">Admins can add projects and tasks; members can update assigned task status.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
