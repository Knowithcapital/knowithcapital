"use client";

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, X } from 'lucide-react';

interface Page {
  slug: string;
  title: string;
  defaultTitle: string;
  body: string;
  updatedAt: string | null;
  path: string;
}

const inputClass = 'w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500';

export default function LegalAdminPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [active, setActive] = useState('privacy');
  const [drafts, setDrafts] = useState<Record<string, { title: string; body: string }>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/v1/admin/legal')
      .then(async res => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not load the pages');
        return json.pages as Page[];
      })
      .then(list => {
        if (cancelled) return;
        setPages(list);
        setDrafts(Object.fromEntries(list.map(p => [p.slug, { title: p.title, body: p.body }])));
      })
      .catch(e => { if (!cancelled) setMessage({ ok: false, text: (e as Error).message }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const page = pages.find(p => p.slug === active);
  const draft = drafts[active];
  const dirty = page && draft && (draft.title !== page.title || draft.body !== page.body);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/v1/admin/legal/${active}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not save');
      setPages(list => list.map(p => (p.slug === active ? { ...p, title: draft.title, body: draft.body.trim(), updatedAt: json.updatedAt } : p)));
      setMessage({ ok: true, text: 'Saved. The page updates on the website within a minute.' });
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 sm:p-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">Legal Pages</h1>
          <p className="text-gray-400 mt-2 text-sm max-w-2xl">
            The text of the Privacy Policy, Terms of Service and Disclosures pages linked from the footer. Paste the final wording here; until a page has text,
            visitors see “This page is being finalised”. Have your adviser or compliance officer approve the wording before you publish it.
          </p>
        </div>

        {message && (
          <div className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${message.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
            {message.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span className="flex-1">{message.text}</span>
            <button onClick={() => setMessage(null)} aria-label="Dismiss"><X className="w-4 h-4" /></button>
          </div>
        )}

        {loading ? (
          <p className="text-gray-400 py-12 text-center">Loading…</p>
        ) : page && draft ? (
          <>
            <div className="flex flex-wrap gap-2" role="tablist">
              {pages.map(p => (
                <button key={p.slug} role="tab" aria-selected={p.slug === active} onClick={() => { setActive(p.slug); setMessage(null); }}
                  className={`px-4 py-2 rounded-full text-sm border ${p.slug === active ? 'bg-blue-500/20 border-blue-500 text-white' : 'bg-[#151515] border-[#2E2E3E] text-gray-400 hover:text-white'}`}>
                  {p.defaultTitle}{p.body ? '' : ' (empty)'}
                </button>
              ))}
            </div>

            <form onSubmit={save} className="p-5 rounded-2xl border border-[#2E2E3E] bg-[#0A0A0F] flex flex-col gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Page title</label>
                <input value={draft.title} maxLength={120} onChange={e => setDrafts({ ...drafts, [active]: { ...draft, title: e.target.value } })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Text</label>
                <textarea rows={22} value={draft.body} onChange={e => setDrafts({ ...drafts, [active]: { ...draft, body: e.target.value } })}
                  className={`${inputClass} font-mono leading-relaxed`} placeholder={'# 1. Who we are\n\nKnowith Capital is …\n\n## Information we collect\n\n- Your name and email address\n- …'} />
                <p className="text-xs text-gray-500 mt-2">
                  Formatting: start a line with <code># </code> for a heading or <code>## </code> for a sub-heading, <code>- </code> for bullet points, and leave a blank line between paragraphs. Leave the box empty to show “being finalised”.
                </p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <a href={page.path} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300">
                  View on the website <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <div className="flex items-center gap-3">
                  {page.updatedAt && <span className="text-xs text-gray-500">Last saved {new Date(page.updatedAt).toLocaleString('en-IN')}</span>}
                  <button disabled={busy || !dirty} className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-500 to-indigo-600 disabled:opacity-40">
                    {busy ? 'Saving…' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
}
