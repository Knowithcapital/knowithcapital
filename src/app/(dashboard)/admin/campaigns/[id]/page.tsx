"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, XCircle, Copy, Trash2, Send, Activity, Users, MousePointerClick, MailOpen, Edit2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

import { CampaignStatusBadge } from "@/components/campaigns/CampaignStatusBadge";
import { AnalyticsDashboard } from "@/components/campaigns/AnalyticsDashboard";
import { CampaignTimeline } from "@/components/campaigns/CampaignTimeline";
import { TestEmailModal } from "@/components/campaigns/TestEmailModal";
import { ConfirmationModal } from "@/components/campaigns/ConfirmationModal";
import Pagination from "@/components/ui/Pagination";

const inIndia = (d?: string | null) =>
  d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '-';

const PERSON_STATUS: Record<string, string> = {
  PENDING: 'Waiting', QUEUED: 'Sending', SENT: 'Sent', OPENED: 'Opened', CLICKED: 'Clicked', FAILED: 'Failed', UNSUBSCRIBED: 'Unsubscribed',
};

type Action = 'delete' | 'duplicate' | 'pause' | 'resume' | 'cancel';

const ACTIONS: Record<Action, { title: string; message: string; button: string }> = {
  delete: { title: 'Delete Campaign', message: 'The campaign and its results are removed for good. Emails already sent cannot be taken back.', button: 'Delete' },
  duplicate: { title: 'Copy Campaign', message: 'This makes a new draft with the same email and people. Nothing is sent.', button: 'Copy' },
  pause: { title: 'Pause Campaign', message: 'No more emails go out until you press Resume.', button: 'Pause' },
  resume: { title: 'Resume Campaign', message: 'It carries on where it stopped. If its scheduled time has already passed, it starts within about 30 minutes.', button: 'Resume' },
  cancel: { title: 'Stop Campaign', message: 'It stops for good. Emails already sent cannot be taken back.', button: 'Stop it' },
};

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [campaign, setCampaign] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  // Recipients are loaded one page at a time (a campaign can go to hundreds of people)
  const [recipients, setRecipients] = useState<{ email: string; status: string; errorMessage?: string | null; openedAt?: string | null; clickedAt?: string | null }[]>([]);
  const [recTotal, setRecTotal] = useState(0);
  const [recPage, setRecPage] = useState(1);
  const [recPageSize, setRecPageSize] = useState(25);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; action: Action | null }>({ isOpen: false, action: null });
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0); // goes up to reload the page's numbers

  const fetchCampaign = async () => {
    try {
      const res = await fetch(`/api/v1/campaigns/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCampaign(data.campaign);
        setAnalytics(data.analytics);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCampaign();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tick]);

  // While it is being sent, keep the numbers up to date
  const status = campaign?.status;
  useEffect(() => {
    if (status !== 'SENDING') return;
    const timer = setInterval(() => setTick(t => t + 1), 5000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetch(`/api/v1/campaigns/${id}/recipients?page=${recPage}&pageSize=${recPageSize}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (cancelled || !data) return;
        setRecipients(data.recipients || []);
        setRecTotal(data.pagination?.total ?? 0);
      })
      .catch(err => console.error(err));
    return () => { cancelled = true; };
  }, [id, recPage, recPageSize, tick]);

  const handleAction = async () => {
    const action = confirmModal.action;
    if (!action) return;
    setError('');
    try {
      const url = `/api/v1/campaigns/${id}`;
      const res = action === 'delete'
        ? await fetch(url, { method: 'DELETE' })
        : await fetch(`${url}/${action === 'resume' ? 'pause' : action}`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'That did not work. Please try again.');

      if (action === 'delete') router.push('/admin/campaigns');
      else if (action === 'duplicate') router.push(`/admin/campaigns/${data.campaign.id}`);
      else setTick(t => t + 1);
    } catch (err) {
      setError((err as Error).message);
      setTick(t => t + 1);
    } finally {
      setConfirmModal({ isOpen: false, action: null });
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#050505] p-8 text-white flex items-center justify-center">Loading...</div>;
  }

  if (!campaign) {
    return <div className="min-h-screen bg-[#050505] p-8 text-white flex items-center justify-center">Campaign not found</div>;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <Link href="/admin/campaigns" className="text-sm text-gray-400 hover:text-white flex items-center gap-1 mb-4 w-max">
              <ArrowLeft className="w-4 h-4" /> Back to Campaigns
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-white">{campaign.name}</h1>
              <CampaignStatusBadge status={campaign.status} />
            </div>
            <p className="text-gray-400 mt-2">{campaign.subject}</p>
            {campaign.status === 'SCHEDULED' && <p className="text-blue-300 mt-1 text-sm">Goes out on {inIndia(campaign.scheduledAt)} (India time)</p>}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {campaign.status === 'DRAFT' && (
              <>
                <Link
                  href={`/admin/campaigns/new?draft=${id}&step=5`}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                  Send or Schedule
                </Link>
                <Link
                  href={`/admin/campaigns/new?draft=${id}`}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
                >
                  <Edit2 className="w-4 h-4 text-gray-400" />
                  Edit
                </Link>
              </>
            )}
            <button
              onClick={() => setTestModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
            >
              <Send className="w-4 h-4 text-blue-400" />
              Test Email
            </button>
            {(campaign.status === 'SCHEDULED' || campaign.status === 'SENDING') && (
              <button
                onClick={() => setConfirmModal({ isOpen: true, action: 'pause' })}
                className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
              >
                <Pause className="w-4 h-4 text-yellow-400" />
                Pause
              </button>
            )}
            {campaign.status === 'PAUSED' && (
              <button
                onClick={() => setConfirmModal({ isOpen: true, action: 'resume' })}
                className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
              >
                <Play className="w-4 h-4 text-green-400" />
                Resume
              </button>
            )}
            {['SCHEDULED', 'SENDING', 'PAUSED'].includes(campaign.status) && (
              <button
                onClick={() => setConfirmModal({ isOpen: true, action: 'cancel' })}
                className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
              >
                <XCircle className="w-4 h-4 text-red-400" />
                Stop
              </button>
            )}
            <button
              onClick={() => setConfirmModal({ isOpen: true, action: 'duplicate' })}
              className="flex items-center gap-2 px-4 py-2 bg-[#1A1A24] border border-[#2E2E3E] rounded-lg text-sm hover:bg-[#252535] transition-colors"
            >
              <Copy className="w-4 h-4 text-gray-400" />
              Duplicate
            </button>
            <button
              onClick={() => setConfirmModal({ isOpen: true, action: 'delete' })}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm hover:bg-red-500/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 text-red-300 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Analytics & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-blue-400" />
              <h3 className="text-gray-400 text-sm">Recipients</h3>
            </div>
            <p className="text-3xl font-bold">{analytics?.totalRecipients || 0}</p>
          </div>
          <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-green-400" />
              <h3 className="text-gray-400 text-sm">Sent</h3>
            </div>
            <p className="text-3xl font-bold">{analytics?.totalDelivered || 0}</p>
          </div>
          <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <MailOpen className="w-5 h-5 text-purple-400" />
              <h3 className="text-gray-400 text-sm">Open Rate</h3>
            </div>
            <p className="text-3xl font-bold">{analytics?.openRate || 0}%</p>
          </div>
          <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <MousePointerClick className="w-5 h-5 text-indigo-400" />
              <h3 className="text-gray-400 text-sm">Click Rate</h3>
            </div>
            <p className="text-3xl font-bold">{analytics?.clickRate || 0}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6">Performance</h2>
              <AnalyticsDashboard analytics={analytics} campaignId={id} />
            </div>

            <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6">Recipients</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-400">
                  <thead className="bg-[#1A1A24] text-white">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Opened At</th>
                      <th className="px-4 py-3 rounded-r-lg font-medium">Clicked At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2E2E3E]">
                    {recipients.map((rec: any, idx: number) => (
                      <tr key={idx} className="hover:bg-[#1A1A24]/50 transition-colors">
                        <td className="px-4 py-3 text-white">{rec.email}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-[#2E2E3E] rounded-md text-xs">{PERSON_STATUS[rec.status] ?? rec.status}</span>
                          {rec.errorMessage && <span className="block mt-1 text-xs text-red-300 max-w-xs">{rec.errorMessage}</span>}
                        </td>
                        <td className="px-4 py-3">{inIndia(rec.openedAt)}</td>
                        <td className="px-4 py-3">{inIndia(rec.clickedAt)}</td>
                      </tr>
                    ))}
                    {recipients.length === 0 && (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No recipients data available.</td></tr>
                    )}
                  </tbody>
                </table>
                <Pagination page={recPage} pageSize={recPageSize} total={recTotal} itemLabel="recipients" onPageChange={setRecPage} onPageSizeChange={sz => { setRecPageSize(sz); setRecPage(1); }} />
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6">Timeline</h2>
              <CampaignTimeline activities={campaign.activities || []} />
            </div>
          </div>
        </div>

      </div>

      <TestEmailModal 
        isOpen={testModalOpen} 
        onClose={() => setTestModalOpen(false)} 
        campaignId={id} 
        onSent={() => setTick(t => t + 1)}
      />

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, action: null })}
        onConfirm={handleAction}
        title={confirmModal.action ? ACTIONS[confirmModal.action].title : ''}
        message={confirmModal.action ? ACTIONS[confirmModal.action].message : ''}
        confirmLabel={confirmModal.action ? ACTIONS[confirmModal.action].button : undefined}
        variant={confirmModal.action === 'delete' ? 'danger' : 'warning'}
      />

    </div>
  );
}
