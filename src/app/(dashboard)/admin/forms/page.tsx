"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, FileText, Pencil, Trash2, Upload, X } from 'lucide-react';
import { uploadFile } from '@/lib/uploadClient';
import { FORM_CATEGORIES } from '@/lib/site';

interface FormRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  fileUrl: string;
  fileName: string;
  isActive: boolean;
}

const inputClass = 'w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500';
const MAX_MB = 30;

export default function FormsAdminPage() {
  const [forms, setForms] = useState<FormRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null); // 'new' for the add form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('KYC');
  const [file, setFile] = useState<File | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/admin/forms');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not load forms');
      setForms(json.forms || []);
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/v1/admin/forms')
      .then(async res => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not load forms');
        return (json.forms || []) as FormRow[];
      })
      .then(list => { if (!cancelled) setForms(list); })
      .catch(e => { if (!cancelled) setMessage({ ok: false, text: (e as Error).message }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const request = async (url: string, method: string, body?: unknown) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Something went wrong');
    return json;
  };

  const startAdd = () => { setEditingId('new'); setTitle(''); setDescription(''); setCategory('KYC'); setFile(null); setMessage(null); };
  const startEdit = (f: FormRow) => { setEditingId(f.id); setTitle(f.title); setDescription(f.description ?? ''); setCategory(f.category); setFile(null); setMessage(null); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (file && file.size > MAX_MB * 1024 * 1024) { setMessage({ ok: false, text: `The file must be smaller than ${MAX_MB} MB.` }); return; }
    if (editingId === 'new' && !file) { setMessage({ ok: false, text: 'Choose the form file to upload.' }); return; }
    setBusy(true);
    setMessage(null);
    try {
      const uploaded = file ? await uploadFile(file, 'forms') : null;
      const file$ = uploaded ? { fileUrl: uploaded, fileName: file!.name } : {};
      if (editingId === 'new') await request('/api/v1/admin/forms', 'POST', { title, description, category, ...file$ });
      else await request(`/api/v1/admin/forms/${editingId}`, 'PATCH', { title, description, category, ...file$ });
      setMessage({ ok: true, text: editingId === 'new' ? 'Form added.' : 'Form updated.' });
      setEditingId(null);
      await load();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (f: FormRow) => {
    try { await request(`/api/v1/admin/forms/${f.id}`, 'PATCH', { isActive: !f.isActive }); await load(); }
    catch (err) { setMessage({ ok: false, text: (err as Error).message }); }
  };

  const remove = async (id: string) => {
    try { await request(`/api/v1/admin/forms/${id}`, 'DELETE'); setMessage({ ok: true, text: 'Form deleted.' }); await load(); }
    catch (err) { setMessage({ ok: false, text: (err as Error).message }); }
    setConfirmDelete(null);
  };

  const formEl = (
    <form onSubmit={save} className="p-5 rounded-2xl border border-blue-500/40 bg-[#0A0A0F] flex flex-col gap-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Title *</label>
          <input required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} className={inputClass} placeholder="e.g. Individual KYC form" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Group</label>
          <select value={category} onChange={e => setCategory(e.target.value)} className={inputClass}>
            {FORM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Short description (optional)</label>
          <input maxLength={500} value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">{editingId === 'new' ? 'File (PDF or image) *' : 'Replace the file (optional)'}</label>
          <input type="file" accept="application/pdf,image/png,image/jpeg" onChange={e => setFile(e.target.files?.[0] ?? null)} className="text-sm text-gray-300" />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 rounded-lg text-sm bg-[#1E1E2E] border border-[#2E2E3E]">Cancel</button>
        <button disabled={busy} className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-500 to-indigo-600 disabled:opacity-50">
          {busy ? 'Saving…' : editingId === 'new' ? 'Add form' : 'Save changes'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">Forms</h1>
            <p className="text-gray-400 mt-2 text-sm max-w-2xl">
              The downloadable forms listed on the website’s <b>Forms</b> page (linked from the footer): KYC, transfer, transmission and transaction forms.
              Upload a PDF, give it a title and group, and it appears within a minute. Replace a file to update a form without changing its link.
            </p>
          </div>
          {editingId === null && (
            <button onClick={startAdd} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-500 to-indigo-600">
              <Upload className="w-4 h-4" /> Add form
            </button>
          )}
        </div>

        {message && (
          <div className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${message.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
            {message.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span className="flex-1">{message.text}</span>
            <button onClick={() => setMessage(null)} aria-label="Dismiss"><X className="w-4 h-4" /></button>
          </div>
        )}

        {editingId === 'new' && formEl}

        <div className="bg-[#151515]/60 border border-[#2E2E3E]/50 rounded-2xl p-4 sm:p-6">
          {loading ? (
            <p className="text-gray-400 py-12 text-center">Loading…</p>
          ) : forms.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              No forms yet — the public page says “Our forms are being added” until you upload some.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {forms.map(f => (
                editingId === f.id ? <div key={f.id}>{formEl}</div> : (
                  <div key={f.id} className={`flex items-center gap-3 p-4 rounded-xl border border-[#2E2E3E] bg-[#0A0A0F] ${f.isActive ? '' : 'opacity-60'}`}>
                    <FileText className="w-5 h-5 text-blue-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold">{f.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{f.category} · {f.fileName}{f.description ? ` · ${f.description}` : ''}</div>
                      {!f.isActive && <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-gray-500/15 text-gray-400 border border-gray-500/30">Hidden from the site</span>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {confirmDelete === f.id ? (
                        <span className="inline-flex gap-2">
                          <button onClick={() => remove(f.id)} className="text-xs px-2 py-1 rounded bg-red-600 text-white">Delete</button>
                          <button onClick={() => setConfirmDelete(null)} className="text-xs px-2 py-1 rounded bg-[#1E1E2E]">Cancel</button>
                        </span>
                      ) : (
                        <>
                          <button onClick={() => toggle(f)} title={f.isActive ? 'Hide from site' : 'Show on site'} className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:border-blue-500">
                            {f.isActive ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                          </button>
                          <button onClick={() => startEdit(f)} title="Edit" className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:border-blue-500"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setConfirmDelete(f.id)} title="Delete" className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:bg-red-900/30"><Trash2 className="w-4 h-4 text-red-400" /></button>
                        </>
                      )}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
