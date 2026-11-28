import { Construction } from 'lucide-react'

export default function PlaceholderPage({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-4 fade-up">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
        <Construction size={24} color="#818cf8" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{desc}</p>
      </div>
      <span className="badge badge-info">Coming Soon</span>
    </div>
  )
}
