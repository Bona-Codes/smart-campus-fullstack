export default function StatCard({ label, value }) {
  return <div className="card relative overflow-hidden"><div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan to-violet"/><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 font-display text-3xl font-bold">{value}</p></div>
}
