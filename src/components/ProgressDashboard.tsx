import { ReactNode } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { getLearningStats } from "../lib/srs";
import { Trophy, Target, BookOpen } from "lucide-react";

export default function ProgressDashboard() {
  const stats = getLearningStats();

  const chartData = stats.levelDistribution.map((count, level) => ({
    name: level === 0 ? 'Neu' : `Lvl ${level}`,
    value: count
  }));

  const pieData = [
    { name: 'Gelernt', value: stats.started, color: '#5A5A40' },
    { name: 'Offen', value: stats.notStarted, color: '#D9C5B2' },
  ];

  return (
    <div className="p-8 h-full space-y-8 overflow-y-auto">
      <div className="space-y-2">
        <h2 className="text-3xl font-serif font-bold text-voyage-ink">Ihr Fortschritt</h2>
        <p className="text-voyage-ink/60 font-serif italic text-sm">Beständigkeit ist der Schlüssel zum Erfolg.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Target size={18} className="text-voyage-olive" />} 
          label="Gestartet" 
          value={stats.started} 
          total={stats.total}
        />
        <StatCard 
          icon={<Trophy size={18} className="text-voyage-earth" />} 
          label="Meister" 
          value={stats.mastered} 
          total={stats.total}
        />
      </div>

      <div className="bg-voyage-white p-6 rounded-[24px] border border-voyage-olive/5 shadow-[0_8px_20px_rgba(90,90,64,0.1)] space-y-6">
        <h3 className="text-xs uppercase tracking-widest font-bold text-voyage-ink/40">Level-Verteilung</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#2C2C2C', opacity: 0.4 }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={index === 5 ? '#5A5A40' : '#D9C5B2'} 
                    fillOpacity={0.3 + (index * 0.14)} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-voyage-white p-6 rounded-[24px] border border-voyage-olive/5 shadow-[0_8px_20px_rgba(90,90,64,0.1)] flex items-center gap-6">
        <div className="h-24 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={30}
                outerRadius={45}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-xs uppercase tracking-widest font-bold text-voyage-ink/40">Gesamtpaket</h3>
          <p className="font-serif text-lg font-bold">{Math.round((stats.started / stats.total) * 100)}% aller Vokabeln</p>
          <p className="text-xs text-voyage-ink/60">{stats.started} von {stats.total} Wörtern in Arbeit</p>
        </div>
      </div>

      <div className="p-6 bg-voyage-olive/5 rounded-[24px] border border-voyage-olive/10 flex items-start gap-4">
        <div className="bg-voyage-olive h-10 w-10 rounded-full flex items-center justify-center shrink-0">
          <BookOpen className="text-white" size={20} />
        </div>
        <div className="space-y-1">
          <h4 className="font-serif font-bold">Heutiger Tipp</h4>
          <p className="text-sm text-voyage-ink/70 leading-relaxed italic">
            "Wußten Sie schon? Wenn Sie Vokabeln laut aussprechen, behält Ihr Gehirn sie 20% besser."
          </p>
        </div>
      </div>

      {/* Spacer for bottom nav */}
      <div className="h-10" />
    </div>
  );
}

function StatCard({ icon, label, value, total }: { icon: ReactNode, label: string, value: number, total: number }) {
  return (
    <div className="bg-voyage-white p-5 rounded-[24px] border border-voyage-olive/5 shadow-[0_8px_20px_rgba(90,90,64,0.1)] flex flex-col gap-3">
      <div className="flex items-center justify-between">
        {icon}
        <span className="text-[20px] font-serif font-bold text-voyage-ink">{value}</span>
      </div>
      <div>
        <span className="text-[10px] uppercase tracking-widest font-bold text-voyage-ink/40 block">{label}</span>
        <div className="h-1 w-full bg-voyage-ink/5 rounded-full mt-1 overflow-hidden">
          <div 
            className="h-full bg-voyage-olive/40" 
            style={{ width: `${(value / total) * 100}%` }} 
          />
        </div>
      </div>
    </div>
  );
}
