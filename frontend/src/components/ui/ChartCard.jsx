import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'
export default function ChartCard({ title, data }) {
  return <section className="card"><h2 className="mb-3 font-semibold">{title}</h2>
    <ResponsiveContainer height={230}><AreaChart data={data.map(([name, value]) => ({ name, value }))}>
      <XAxis dataKey="name" stroke="#64748b"/><YAxis stroke="#64748b" width={40}/><Tooltip contentStyle={{ background: '#0b1430', border: 0, color: '#fff' }}/>
      <Area dataKey="value" stroke="#22d3ee" strokeWidth={3} fill="#22d3ee" fillOpacity={0.18}/>
    </AreaChart></ResponsiveContainer></section>
}
