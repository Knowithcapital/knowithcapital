"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Save, Send, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

import { StepIndicator } from "@/components/campaigns/StepIndicator";
import { TemplateCard } from "@/components/campaigns/TemplateCard";
import { RecipientSelector } from "@/components/campaigns/RecipientSelector";
import { TemplatePreview } from "@/components/campaigns/TemplatePreview";
import { findEmailProblems } from "@/lib/campaigns/checks";
import { renderMergeTags, SAMPLE_PERSON } from "@/lib/campaigns/utils/mergeTagEngine";
import { COMPANY_EMAIL, SITE_NAME } from "@/lib/site";

const STEPS = [
  'Campaign Details',
  'Choose Template',
  'Select Recipients',
  'Preview',
  'Schedule',
  'Confirmation'
];

type Template = { id: string; name: string; category: string; description?: string; updatedAt: string; subject?: string | null; htmlContent: string };

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** The time typed in the form is always India time, wherever the browser is. */
const toIndiaIso = (date: string, time: string) => `${date}T${time}:00+05:30`;

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

/** Creates a campaign, or edits a draft when opened as /admin/campaigns/new?draft=<id>. */
export default function NewCampaignWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number | null>(null);
  // Set once the draft exists, so trying again after an error updates it instead of making a second one
  const [draftId, setDraftId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    description: '',
    fromName: SITE_NAME as string,
    fromEmail: COMPANY_EMAIL,
    replyTo: COMPANY_EMAIL,
    templateId: '',
    recipients: [] as string[],
    sendMode: 'draft' as 'draft' | 'now' | 'schedule',
    scheduledDate: '',
    scheduledTime: '',
  });

  useEffect(() => {
    fetch('/api/v1/templates')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error())))
      .then(data => setTemplates(data.templates || []))
      .catch(() => setError('The templates could not be loaded. Refresh the page.'));
    fetch('/api/v1/campaigns/defaults')
      .then(res => (res.ok ? res.json() : null))
      .then(data => data && setDailyLimit(data.dailyLimit))
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const draft = params.get('draft');
    if (!draft) return;
    Promise.all([send(`/api/v1/campaigns/${draft}`, 'GET'), send(`/api/v1/campaigns/${draft}/recipients?pageSize=10000`, 'GET')])
      .then(([{ campaign: c }, { recipients }]) => {
        if (c.status !== 'DRAFT') {
          router.replace(`/admin/campaigns/${draft}`);
          return;
        }
        setDraftId(draft);
        setFormData(prev => ({
          ...prev,
          name: c.name,
          subject: c.subject,
          description: c.description || '',
          fromName: c.fromName,
          fromEmail: c.fromEmail,
          replyTo: c.replyTo || COMPANY_EMAIL,
          templateId: c.templateId || '',
          recipients: recipients.map((r: { contactId: string | null }) => r.contactId).filter(Boolean),
          sendMode: params.get('step') === '5' ? 'now' : 'draft',
        }));
        if (params.get('step') === '5') setCurrentStep(5);
      })
      .catch(err => setError((err as Error).message));
  }, [router]);

  const template = templates?.find(t => t.id === formData.templateId);
  const problems = template ? findEmailProblems(template.htmlContent, formData.subject) : [];

  const updateForm = <K extends keyof typeof formData>(key: K, value: (typeof formData)[K]) => {
    setError('');
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  /** What is still missing on a step, or an empty string. */
  const missing = (step: number): string => {
    if (step === 1) {
      if (!formData.name.trim()) return 'Give the campaign a name.';
      if (!isEmail(formData.fromEmail)) return '"From Email" is not a valid email address.';
      if (!isEmail(formData.replyTo)) return '"Replies go to" is not a valid email address.';
    }
    if (step === 2) {
      if (!formData.templateId) return 'Choose a template by clicking on it.';
      if (!formData.subject.trim()) return 'This template has no subject of its own. Go back and write a subject line.';
    }
    if (step === 3 && formData.recipients.length === 0) return 'Choose at least one person.';
    if (step === 5 && formData.sendMode !== 'draft') {
      if (problems.length > 0) return 'This email is not ready to send yet (see the Preview step). Save it as a draft, or go back and choose another template.';
      if (formData.sendMode === 'schedule') {
        if (!formData.scheduledDate || !formData.scheduledTime) return 'Choose a date and a time.';
        if (new Date(toIndiaIso(formData.scheduledDate, formData.scheduledTime)) <= new Date()) return 'Choose a date and time in the future.';
      }
    }
    return '';
  };

  const chooseTemplate = (t: Template) => {
    updateForm('templateId', t.id);
    // An empty subject takes the template's own
    if (!formData.subject.trim() && t.subject) updateForm('subject', t.subject);
  };

  const handleNext = () => {
    const problem = missing(currentStep);
    setError(problem);
    if (!problem && currentStep < 6) setCurrentStep(c => c + 1);
  };

  const handleBack = () => {
    setError('');
    if (currentStep > 1) setCurrentStep(c => c - 1);
    else router.push(draftId ? `/admin/campaigns/${draftId}` : '/admin/campaigns');
  };

  const handleSubmit = async () => {
    const problem = [1, 2, 3, 5].map(missing).find(Boolean);
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const details = {
        name: formData.name.trim(),
        subject: formData.subject.trim(),
        description: formData.description,
        templateId: formData.templateId,
        fromName: formData.fromName.trim() || SITE_NAME,
        fromEmail: formData.fromEmail.trim(),
        replyTo: formData.replyTo.trim(),
      };
      let id = draftId;
      if (id) {
        await send(`/api/v1/campaigns/${id}`, 'PUT', details);
      } else {
        id = (await send('/api/v1/campaigns', 'POST', details)).campaign.id as string;
        setDraftId(id);
      }
      await send(`/api/v1/campaigns/${id}/recipients`, 'POST', { contactIds: formData.recipients, replace: true });

      if (formData.sendMode === 'now') await send(`/api/v1/campaigns/${id}/send`, 'POST');
      if (formData.sendMode === 'schedule') {
        await send(`/api/v1/campaigns/${id}/schedule`, 'POST', { scheduledAt: toIndiaIso(formData.scheduledDate, formData.scheduledTime) });
      }
      router.push(`/admin/campaigns/${id}`);
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Campaign Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  placeholder="e.g., Q3 Market Update"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Subject Line (leave empty to use the template&rsquo;s)</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => updateForm('subject', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  placeholder="Your Portfolio Update"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-gray-300">Description (Internal)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateForm('description', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 h-24"
                  placeholder="Notes about this campaign..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">From Name</label>
                <input
                  type="text"
                  value={formData.fromName}
                  onChange={(e) => updateForm('fromName', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">From Email</label>
                <input
                  type="email"
                  value={formData.fromEmail}
                  onChange={(e) => updateForm('fromEmail', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Replies go to</label>
                <input
                  type="email"
                  value={formData.replyTo}
                  onChange={(e) => updateForm('replyTo', e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {templates && templates.length > 0 ? (
                templates.map(tpl => (
                  <div key={tpl.id} onClick={() => chooseTemplate(tpl)} className={`cursor-pointer rounded-xl border-2 transition-all ${formData.templateId === tpl.id ? 'border-blue-500 scale-[1.02]' : 'border-transparent'}`}>
                    <TemplateCard template={tpl} />
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-12 text-gray-400">{templates ? 'There are no templates yet. Add one under Emails → Templates.' : 'Loading templates...'}</div>
              )}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <RecipientSelector
              selected={formData.recipients}
              onRecipientsChange={ids => updateForm('recipients', ids)}
            />
            {dailyLimit !== null && formData.recipients.length > dailyLimit && (
              <p className="mt-4 text-sm text-amber-300">
                Up to {dailyLimit} campaign emails go out in a day, so this campaign will take about {Math.ceil(formData.recipients.length / dailyLimit)} days. The rest are sent by themselves.
              </p>
            )}
          </div>
        );
      case 4:
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
            {problems.length > 0 && template && (
              <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-sm text-amber-200 space-y-2">
                <p className="font-medium">Before this can be sent to real people, change these in the template:</p>
                <ul className="list-disc pl-5 space-y-1">{problems.map(p => <li key={p}>{p}</li>)}</ul>
                <p>
                  You can still save the campaign as a draft. Then open{' '}
                  <a href={`/admin/campaigns/templates/${template.id}/edit`} target="_blank" rel="noreferrer" className="underline">this template</a>{' '}
                  to make the changes, and come back to the draft.
                </p>
              </div>
            )}
            <p className="text-sm text-gray-400">
              Subject: <span className="text-white">{renderMergeTags(formData.subject, { ...SAMPLE_PERSON, campaignName: formData.name }, { html: false })}</span>
              <span className="block mt-1 text-xs">Shown with the sample name &ldquo;Test User&rdquo;. Each person sees their own name. An Unsubscribe link is always included.</span>
            </p>
            <div className="h-[640px] border border-[#2E2E3E] rounded-xl overflow-hidden">
              <TemplatePreview html={template?.htmlContent || ""} />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => updateForm('sendMode', 'draft')}
                className={`p-6 rounded-xl border ${formData.sendMode === 'draft' ? 'border-emerald-500 bg-emerald-500/10' : 'border-[#2E2E3E] bg-[#151515] hover:bg-[#1A1A24]'} transition-all text-left flex flex-col gap-3`}
              >
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Save className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Save as Draft</h3>
                  <p className="text-sm text-gray-400 mt-1">Nothing is sent. Send yourself a test first (recommended).</p>
                </div>
              </button>
              <button
                onClick={() => updateForm('sendMode', 'now')}
                className={`p-6 rounded-xl border ${formData.sendMode === 'now' ? 'border-blue-500 bg-blue-500/10' : 'border-[#2E2E3E] bg-[#151515] hover:bg-[#1A1A24]'} transition-all text-left flex flex-col gap-3`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Send className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Send Now</h3>
                  <p className="text-sm text-gray-400 mt-1">Starts going out to everyone right away.</p>
                </div>
              </button>
              <button
                onClick={() => updateForm('sendMode', 'schedule')}
                className={`p-6 rounded-xl border ${formData.sendMode === 'schedule' ? 'border-indigo-500 bg-indigo-500/10' : 'border-[#2E2E3E] bg-[#151515] hover:bg-[#1A1A24]'} transition-all text-left flex flex-col gap-3`}
              >
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Schedule Later</h3>
                  <p className="text-sm text-gray-400 mt-1">Choose a date and time (India time).</p>
                </div>
              </button>
            </div>
            {formData.sendMode === 'schedule' && (
              <div className="grid grid-cols-2 gap-4 bg-[#151515] p-6 rounded-xl border border-[#2E2E3E]">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Date</label>
                  <input type="date" value={formData.scheduledDate} onChange={(e) => updateForm('scheduledDate', e.target.value)} className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Time (India)</label>
                  <input type="time" value={formData.scheduledTime} onChange={(e) => updateForm('scheduledTime', e.target.value)} className="w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-4 py-2 text-white" />
                </div>
                <p className="col-span-2 text-xs text-gray-500">It starts within about 30 minutes after this time. The email is sent as it looks now, even if you change the template later.</p>
              </div>
            )}
          </div>
        );
      case 6:
        return (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2 mb-8">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-white">Ready to {formData.sendMode === 'now' ? 'Send' : formData.sendMode === 'schedule' ? 'Schedule' : 'Save'}</h2>
              <p className="text-gray-400">Review your campaign details below.</p>
            </div>
            <div className="bg-[#151515] border border-[#2E2E3E] rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-3 border-b border-[#2E2E3E] pb-4">
                <span className="text-gray-500 text-sm">Campaign Name</span>
                <span className="col-span-2 text-white font-medium">{formData.name || 'Untitled'}</span>
              </div>
              <div className="grid grid-cols-3 border-b border-[#2E2E3E] pb-4">
                <span className="text-gray-500 text-sm">Subject</span>
                <span className="col-span-2 text-white font-medium">{formData.subject}</span>
              </div>
              <div className="grid grid-cols-3 border-b border-[#2E2E3E] pb-4">
                <span className="text-gray-500 text-sm">Recipients</span>
                <span className="col-span-2 text-white font-medium">{formData.recipients.length} {formData.recipients.length === 1 ? 'person' : 'people'}</span>
              </div>
              <div className="grid grid-cols-3">
                <span className="text-gray-500 text-sm">Delivery</span>
                <span className="col-span-2 text-white font-medium">
                  {formData.sendMode === 'now' ? 'Right away' : formData.sendMode === 'draft' ? 'Not sent yet (saved as a draft)' : new Date(toIndiaIso(formData.scheduledDate, formData.scheduledTime)).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' }) + ' (India time)'}
                </span>
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-[#151515]/60 backdrop-blur-xl border border-[#2E2E3E]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col min-h-[80vh]">
          <div className="p-6 border-b border-[#2E2E3E]/50 bg-[#0A0A0F]/50">
            <StepIndicator currentStep={currentStep} steps={STEPS} />
          </div>
          
          <div className="flex-1 p-8 overflow-y-auto">
            {renderStepContent()}
          </div>

          {error && (
            <div role="alert" className="mx-6 mb-4 flex items-start gap-2 text-red-300 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-6 border-t border-[#2E2E3E]/50 bg-[#0A0A0F]/50 flex items-center justify-between">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-[#1A1A24] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {currentStep === 1 ? 'Cancel' : 'Back'}
            </button>

            {currentStep < 6 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-sm font-medium hover:bg-blue-500/20 transition-colors"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Processing...' : (formData.sendMode === 'now' ? 'Send Campaign' : formData.sendMode === 'schedule' ? 'Schedule Campaign' : 'Save Draft')}
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
