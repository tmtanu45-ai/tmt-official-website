import { useEffect, useState } from 'react';
import { Mail, Send, Trash2, Check, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminSubscriberService, adminCampaignService } from '@/services/api';
import type { Subscriber } from '@/types';

export function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'confirmed' | 'pending' | 'unsubscribed'>('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [rows, summary] = await Promise.all([
        adminSubscriberService.getAll({ status: status === 'all' ? undefined : status, search: search || undefined }),
        adminSubscriberService.getCounts(),
      ]);
      setSubscribers(rows);
      setCounts(summary);
    } catch (error) {
      console.error('Failed to load subscribers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [status, search]);

  const updateStatus = async (id: string, nextStatus: Subscriber['status']) => {
    try { await adminSubscriberService.updateStatus(id, nextStatus); await load(); }
    catch (error) { console.error('Failed to update subscriber:', error); }
  };

  const removeSubscriber = async (id: string) => {
    if (!window.confirm('Delete this subscriber?')) return;
    try { await adminSubscriberService.delete(id); await load(); }
    catch (error) { console.error('Failed to delete subscriber:', error); }
  };

  const sendCampaign = async () => {
    if (!window.confirm('Send a campaign to all confirmed subscribers?')) return;
    try {
      const campaign = await adminCampaignService.create({
        subject: 'TMT OFFICIAL Update',
        content: 'Thank you for following TMT OFFICIAL.',
        video_id: null,
        status: 'scheduled',
        recipient_count: counts.confirmed || 0,
        scheduled_at: new Date().toISOString(),
      });
      await adminCampaignService.send(campaign.id);
      window.alert('Campaign sent.');
    } catch (error) {
      console.error('Failed to send campaign:', error);
      window.alert('Campaign could not be sent.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="heading-1 text-3xl">Subscribers</h1><p className="body-md text-[rgb(var(--color-text-muted))]">Manage email subscribers</p></div>
        <Button onClick={sendCampaign}><Send className="w-5 h-5 mr-2" />Send Campaign</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CountCard title="Total" value={(counts.confirmed || 0) + (counts.pending || 0) + (counts.unsubscribed || 0)} icon={<Mail />} />
        <CountCard title="Confirmed" value={counts.confirmed || 0} icon={<Check />} />
        <CountCard title="Pending" value={counts.pending || 0} icon={<Clock />} />
        <CountCard title="Unsubscribed" value={counts.unsubscribed || 0} icon={<X />} />
      </div>
      <Card variant="elevated" padding="lg">
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <Input placeholder="Search subscribers..." value={search} onChange={event => setSearch(event.target.value)} />
          <select className="glass-input" value={status} onChange={event => setStatus(event.target.value as typeof status)}>
            <option value="all">All statuses</option><option value="confirmed">Confirmed</option><option value="pending">Pending</option><option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>
        {loading ? <p className="py-8 text-center">Loading subscribers…</p> : subscribers.length === 0 ? <p className="py-8 text-center text-[rgb(var(--color-text-muted))]">No subscribers found.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b border-[rgb(var(--color-glass-border))]"><th className="p-3">Email</th><th className="p-3">Status</th><th className="p-3">Subscribed</th><th className="p-3">Actions</th></tr></thead>
              <tbody>{subscribers.map(subscriber => (
                <tr key={subscriber.id} className="border-b border-[rgb(var(--color-glass-border))]">
                  <td className="p-3">{subscriber.email}</td>
                  <td className="p-3"><Badge>{subscriber.status}</Badge></td>
                  <td className="p-3">{subscriber.created_at ? new Date(subscriber.created_at).toLocaleDateString() : '—'}</td>
                  <td className="p-3"><div className="flex items-center gap-2">
                    <select className="glass-input" value={subscriber.status} onChange={event => updateStatus(subscriber.id, event.target.value as Subscriber['status'])}>
                      <option value="confirmed">Confirmed</option><option value="pending">Pending</option><option value="unsubscribed">Unsubscribed</option>
                    </select>
                    <Button variant="ghost" size="sm" onClick={() => removeSubscriber(subscriber.id)} aria-label="Delete subscriber"><Trash2 className="w-4 h-4" /></Button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function CountCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return <Card variant="elevated" padding="lg"><div className="flex items-center justify-between"><div><p className="body-sm text-[rgb(var(--color-text-muted))]">{title}</p><p className="text-3xl font-semibold">{value.toLocaleString()}</p></div><span className="text-[rgb(var(--color-accent))]">{icon}</span></div></Card>;
}
