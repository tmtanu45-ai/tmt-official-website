import { useEffect, useState } from 'react';
import { Calendar, BarChart3, Users, FileText } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { adminAnalyticsService } from '@/services/api';

type SummaryRow = { event_name: string; count: number; unique_sessions: number };
type DailyRow = { date: string; event_name: string; count: number };

export function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [daily, setDaily] = useState<DailyRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([adminAnalyticsService.getSummary(days), adminAnalyticsService.getDaily(days)])
      .then(([summaryRows, dailyRows]) => {
        if (active) { setSummary(summaryRows); setDaily(dailyRows); }
      })
      .catch(error => console.error('Failed to load analytics:', error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [days]);

  const events = summary.reduce((total, row) => total + row.count, 0);
  const sessions = summary.reduce((total, row) => total + row.unique_sessions, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="heading-1 text-3xl">Analytics</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Platform activity overview</p></div>
        <select className="glass-input py-2 px-4 w-auto" value={days} onChange={event => setDays(Number(event.target.value))}>
          {[7, 30, 90, 365].map(value => <option key={value} value={value}>{value} days</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric title="Total Events" value={events} icon={<BarChart3 />} />
        <Metric title="Unique Sessions" value={sessions} icon={<Users />} />
        <Metric title="Event Types" value={summary.length} icon={<FileText />} />
        <Metric title="Period" value={days} icon={<Calendar />} />
      </div>
      {loading ? <p className="p-8 text-center">Loading analytics…</p> : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card variant="elevated" padding="lg"><CardHeader><CardTitle>Events Summary</CardTitle><CardDescription>Last {days} days</CardDescription></CardHeader><CardContent>
            {summary.length ? <div className="space-y-3">{summary.map(row => <div key={row.event_name} className="flex justify-between gap-4 border-b border-[rgb(var(--color-glass-border))] pb-2"><span>{row.event_name.replace(/_/g, ' ')}</span><strong>{row.count.toLocaleString()}</strong></div>)}</div> : <p>No analytics data available.</p>}
          </CardContent></Card>
          <Card variant="elevated" padding="lg"><CardHeader><CardTitle>Daily Activity</CardTitle><CardDescription>Daily event counts</CardDescription></CardHeader><CardContent>
            {daily.length ? <div className="space-y-2">{daily.slice(-30).map((row, index) => <div key={row.date + row.event_name + index} className="flex justify-between gap-4"><span>{row.date} · {row.event_name}</span><strong>{row.count}</strong></div>)}</div> : <p>No daily activity data available.</p>}
          </CardContent></Card>
        </div>
      )}
    </div>
  );
}

function Metric({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return <Card variant="elevated" padding="lg"><div className="flex justify-between gap-3"><div><p className="body-sm text-[rgb(var(--color-text-muted))]">{title}</p><p className="text-3xl font-semibold">{value.toLocaleString()}</p></div><span className="text-[rgb(var(--color-accent))]">{icon}</span></div></Card>;
}
