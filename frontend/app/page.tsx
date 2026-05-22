import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12 lg:px-10">
      <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/5 px-4 py-2 text-sm text-cyan-200 ring-1 ring-cyan-400/10 backdrop-blur-md">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
            Role-based workflows for teams and clients.
          </div>

          <div className="space-y-6">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              A polished task manager for teams that need secure project ownership.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              TeamFlow helps teams stay aligned with project, task, and user role controls, while exposing a clean dashboard for both Admins and Members.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-cyan-500/10 transition hover:opacity-95"
            >
              Login to dashboard
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/20"
            >
              Create account
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: 'Authentication', description: 'Secure login and signup with token-based auth.' },
              { title: 'Project control', description: 'Admins create projects and assign work across teams.' },
              { title: 'Task tracking', description: 'Members update progress while leaders view live metrics.' },
              { title: 'Professional design', description: 'A modern polished UI built for client presentations.' },
            ].map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300 shadow-sm shadow-black/10">
                <h2 className="text-base font-semibold text-white">{feature.title}</h2>
                <p className="mt-3 text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-[2rem] border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex items-center justify-between rounded-3xl bg-slate-950/80 p-6">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-300/80">Team-first dashboard</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Ready for daily project routines</h2>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-500/15 px-4 py-2 text-cyan-200">Live demo</div>
          </div>

          <div className="mt-8 space-y-5 text-slate-300">
            <div className="space-y-2 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Admins provision teams, projects and tasks.</p>
              <p className="font-medium text-white">Full access to project setup and assignment.</p>
            </div>
            <div className="space-y-2 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Members track progress and complete tasks.</p>
              <p className="font-medium text-white">A clean workflow with status updates and metrics.</p>
            </div>
            <div className="space-y-2 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Deploy-ready architecture.</p>
              <p className="font-medium text-white">Next.js frontend with Express, JWT auth, and Prisma backend.</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
