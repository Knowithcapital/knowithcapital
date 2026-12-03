"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Pagination, { usePagination } from '@/components/ui/Pagination';
import { AlertCircle, CheckCircle2, Download, Eye, EyeOff, Pencil, Plus, Trash2, Upload, X, Package } from 'lucide-react';
import { uploadFile } from '@/lib/uploadClient';
import {
  PRODUCT_CATEGORIES, PRODUCT_FIELDS, productFieldForHeader, RETURN_PERIODS,
  type Product, type ProductCategory, type ProductFieldKey, type ProductInput,
} from '@/lib/products';

type Row = Product & { isActive: boolean };

const inputClass = 'w-full bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500';

const DATE_FIELDS = new Set<ProductFieldKey>(['inceptionDate', 'returnsAsOn']);
const NUMBER_FIELDS = new Set<ProductFieldKey>(['aumCr', 'rank3y', 'rankOf', ...RETURN_PERIODS.map(r => r.key)]);

// ── Spreadsheet import ──────────────────────────────────────────

/** Splits a CSV line, honouring quoted fields. */
function splitCsv(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted;
    } else if (ch === ',' && !quoted) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim());
}

function tableToRows(table: string[][]): ProductInput[] {
  if (table.length < 2) return [];
  const claimed = new Set<string>();
  const columns = table[0].map(h => {
    const f = productFieldForHeader(h);
    if (!f || claimed.has(f)) return null; // first matching column wins
    claimed.add(f);
    return f;
  });
  if (!claimed.has('name')) return [];
  return table.slice(1)
    .map(cells => {
      const row: ProductInput = {};
      columns.forEach((f, i) => { if (f) row[f] = (cells[i] ?? '').toString().trim(); });
      return row;
    })
    .filter(r => r.name);
}

async function parseFile(file: File): Promise<ProductInput[]> {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser');
    const table = await readSheet(file); // first sheet
    return tableToRows(table.map(r => r.map(c => (c == null ? '' : c instanceof Date ? c.toISOString().slice(0, 10) : String(c)))));
  }
  const text = await file.text();
  return tableToRows(text.split(/\r?\n/).filter(l => l.trim()).map(splitCsv));
}

function downloadTemplate(category: ProductCategory) {
  const headers = PRODUCT_FIELDS.map(f => f.header).join(',');
  const example = [
    'Core Fund', 'Example Asset Pvt Ltd', 'https://example.com/logo.png', 'Multi Cap & Flexi Cap', 'Equity', 'BSE 500 TRI',
    '2018-10-01', '10673.62', '1', '383', '-4.36', '0.97', '13.71', '11.20', '8.57', '29.83', '22.89', 'NA', '27.26',
    '2026-10-31', '"₹50 lakh"', '"2% + 20% over 12%"', 'Short note shown on the card', 'https://example.com',
  ].join(',');
  const blob = new Blob([`﻿${headers}\n${example}\n`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${category.toLowerCase()}-products-template.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ── Page ────────────────────────────────────────────────────────

const EMPTY: Record<string, string> = Object.fromEntries(PRODUCT_FIELDS.map(f => [f.key, '']));

const fieldLabel = (key: ProductFieldKey) => {
  const period = RETURN_PERIODS.find(r => r.key === key);
  return period ? `${period.label} return (%)` : PRODUCT_FIELDS.find(f => f.key === key)!.header;
};

export default function ProductsAdminPage() {
  const [category, setCategory] = useState<ProductCategory>('PMS');
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null); // 'new' for the add form
  const [form, setForm] = useState<Record<string, string>>(EMPTY);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [logoBusy, setLogoBusy] = useState(false);
  const { pageItems, pagerProps } = usePagination(rows, { pageSize: 25, resetKey: category });

  const meta = PRODUCT_CATEGORIES.find(c => c.id === category)!;

  const load = useCallback(async (cat: ProductCategory) => {
    try {
      const res = await fetch(`/api/v1/admin/products?category=${cat}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not load products');
      setRows(json.products || []);
    } catch (e) {
      setRows([]);
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/v1/admin/products?category=${category}`)
      .then(async res => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not load products');
        return (json.products || []) as Row[];
      })
      .then(list => { if (!cancelled) setRows(list); })
      .catch(e => { if (!cancelled) { setRows([]); setMessage({ ok: false, text: (e as Error).message }); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category]);

  const call = async (url: string, init: RequestInit, success?: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Something went wrong');
      if (success) setMessage({ ok: true, text: success.replace('{added}', String(json.added ?? '')).replace('{skipped}', String(json.skipped ?? 0)) });
      await load(category);
      return true;
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const switchCategory = (c: ProductCategory) => { setLoading(true); setCategory(c); setEditingId(null); setMessage(null); setConfirmDelete(null); };

  const startAdd = () => { setEditingId('new'); setForm(EMPTY); setMessage(null); };
  const startEdit = (r: Row) => {
    setEditingId(r.id);
    setForm(Object.fromEntries(PRODUCT_FIELDS.map(f => {
      const v = (r as unknown as Record<string, unknown>)[f.key];
      return [f.key, v === null || v === undefined ? '' : DATE_FIELDS.has(f.key) ? String(v).slice(0, 10) : String(v)];
    })));
    setMessage(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = editingId === 'new'
      ? await call('/api/v1/admin/products', { method: 'POST', body: JSON.stringify({ category, product: form }) }, 'Product added.')
      : await call(`/api/v1/admin/products/${editingId}`, { method: 'PATCH', body: JSON.stringify({ product: form }) }, 'Product updated.');
    if (ok) setEditingId(null);
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = await parseFile(file);
      if (parsed.length === 0) throw new Error('No rows with a Name column were found. Use “Download template” for the expected columns.');
      if (importMode === 'replace' && !window.confirm(`Replace all ${rows.length} existing ${meta.label} rows with these ${parsed.length}?`)) return;
      await call('/api/v1/admin/products', { method: 'POST', body: JSON.stringify({ category, rows: parsed, mode: importMode }) },
        importMode === 'replace' ? 'List replaced — {added} products imported.' : '{added} products imported ({skipped} skipped).');
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    }
  };

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return;
    setLogoBusy(true);
    try {
      const url = await uploadFile(file, 'logos');
      setForm(f => ({ ...f, logoUrl: url }));
    } catch (e) {
      setMessage({ ok: false, text: `Logo upload failed: ${(e as Error).message}` });
    } finally {
      setLogoBusy(false);
    }
  };

  const toggle = (r: Row) => call(`/api/v1/admin/products/${r.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !r.isActive }) });
  const remove = async (id: string) => {
    await call(`/api/v1/admin/products/${id}`, { method: 'DELETE' }, 'Product deleted.');
    setConfirmDelete(null);
  };

  const live = useMemo(() => rows.filter(r => r.isActive).length, [rows]);

  const inputFor = (key: ProductFieldKey) => {
    if (key === 'notes') return <textarea rows={2} maxLength={1000} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className={inputClass} />;
    if (key === 'logoUrl') {
      return (
        <div className="flex items-center gap-2">
          {form.logoUrl && <img src={form.logoUrl} alt="" className="h-9 w-14 object-contain rounded bg-white p-0.5" />}
          <input value={form.logoUrl} onChange={e => setForm({ ...form, logoUrl: e.target.value })} className={inputClass} placeholder="https://… or upload" />
          <label className="shrink-0 px-3 py-2 rounded-lg text-xs bg-[#1E1E2E] border border-[#2E2E3E] cursor-pointer hover:border-blue-500">
            {logoBusy ? '…' : 'Upload'}
            <input type="file" accept="image/*" className="hidden" disabled={logoBusy} onChange={e => { uploadLogo(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
      );
    }
    return (
      <input
        required={key === 'name'}
        type={DATE_FIELDS.has(key) ? 'date' : 'text'}
        inputMode={NUMBER_FIELDS.has(key) ? 'decimal' : undefined}
        value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        className={inputClass}
        placeholder={NUMBER_FIELDS.has(key) ? 'number, or blank for NA' : ''}
      />
    );
  };

  const formEl = (
    <form onSubmit={save} className="p-5 rounded-2xl border border-blue-500/40 bg-[#0A0A0F] flex flex-col gap-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PRODUCT_FIELDS.map(f => (
          <div key={f.key} className={f.key === 'notes' || f.key === 'logoUrl' ? 'sm:col-span-2 lg:col-span-3' : ''}>
            <label className="text-xs text-gray-400 mb-1 block">{fieldLabel(f.key)}{f.key === 'name' ? ' *' : ''}</label>
            {inputFor(f.key)}
          </div>
        ))}
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 rounded-lg text-sm bg-[#1E1E2E] border border-[#2E2E3E]">Cancel</button>
        <button disabled={busy} className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-500 to-indigo-600 disabled:opacity-50">
          {editingId === 'new' ? 'Add product' : 'Save changes'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">Products</h1>
            <p className="text-gray-400 mt-2 text-sm max-w-2xl">
              Curated lists for the Indian Market page (Markets → Indian Market → SIF / AIF / Gift City / PMS). Each product shows its manager, category,
              inception, AUM, benchmark and returns from 1 month to since inception. There is no free data feed for these, so add them here or upload an Excel/CSV sheet.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-[#151515] border border-[#2E2E3E] text-sm">
            <span className="text-gray-400">Live on site</span> <span className="font-semibold ml-1">{live}</span>
            <span className="text-gray-600"> / {rows.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist">
          {PRODUCT_CATEGORIES.map(c => (
            <button key={c.id} role="tab" aria-selected={c.id === category} onClick={() => switchCategory(c.id)}
              className={`px-4 py-2 rounded-full text-sm border ${c.id === category ? 'bg-blue-500/20 border-blue-500 text-white' : 'bg-[#151515] border-[#2E2E3E] text-gray-400 hover:text-white'}`}>
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl border-2 border-dashed border-[#2E2E3E] bg-[#0A0A0F] flex flex-col gap-3">
            <label className="flex items-center gap-4 cursor-pointer">
              <Upload className="w-8 h-8 text-gray-500 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Upload Excel or CSV for {meta.label}</div>
                <div className="text-xs text-gray-500 mt-1">First row = headings. Only <b>Name</b> is required. Headings like 1M, 3Y, AUM (Cr), Since Inception and Category Rank (3Y) are recognised. “NA” is read as blank.</div>
              </div>
              <input type="file" accept=".xlsx,.csv" className="hidden" disabled={busy}
                onChange={e => { importFile(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
              <label className="inline-flex items-center gap-1.5"><input type="radio" checked={importMode === 'append'} onChange={() => setImportMode('append')} /> Add to the list</label>
              <label className="inline-flex items-center gap-1.5"><input type="radio" checked={importMode === 'replace'} onChange={() => setImportMode('replace')} /> Replace the whole list</label>
              <button type="button" onClick={() => downloadTemplate(category)} className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 ml-auto"><Download className="w-3.5 h-3.5" /> Download template</button>
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-[#2E2E3E] bg-[#0A0A0F] flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">{meta.full}</div>
              <div className="text-xs text-gray-500 mt-1">Add or correct a single product by hand.</div>
            </div>
            {editingId === null && (
              <button onClick={startAdd} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-500 to-indigo-600 shrink-0">
                <Plus className="w-4 h-4" /> Add product
              </button>
            )}
          </div>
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
          ) : rows.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <Package className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              No {meta.label} products yet — the public page shows a “we are curating this list” message until you add some.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pageItems.map(r => (
                editingId === r.id ? <div key={r.id}>{formEl}</div> : (
                  <div key={r.id} className={`flex gap-3 p-4 rounded-xl border border-[#2E2E3E] bg-[#0A0A0F] ${r.isActive ? '' : 'opacity-60'}`}>
                    {r.logoUrl && <img src={r.logoUrl} alt="" className="h-10 w-16 object-contain rounded bg-white p-0.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white">{r.provider ? `${r.provider} — ` : ''}{r.name}</div>
                      <div className="text-xs text-gray-400 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        {r.subCategory && <span>{r.subCategory}</span>}
                        {r.strategy && <span>{r.strategy}</span>}
                        {r.rank3y !== null && r.rankOf !== null && <span>Rank (3Y) {r.rank3y} of {r.rankOf}</span>}
                        {r.aumCr !== null && <span>AUM ₹{r.aumCr.toLocaleString('en-IN')} Cr</span>}
                        {r.return1y !== null && <span>1Y {r.return1y}%</span>}
                        {r.return3y !== null && <span>3Y {r.return3y}%</span>}
                        {r.returnSinceInception !== null && <span>Since inception {r.returnSinceInception}%</span>}
                      </div>
                      {!r.isActive && <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-gray-500/15 text-gray-400 border border-gray-500/30">Hidden from the site</span>}
                    </div>
                    <div className="flex items-start gap-1.5 shrink-0">
                      {confirmDelete === r.id ? (
                        <span className="inline-flex gap-2">
                          <button onClick={() => remove(r.id)} className="text-xs px-2 py-1 rounded bg-red-600 text-white">Delete</button>
                          <button onClick={() => setConfirmDelete(null)} className="text-xs px-2 py-1 rounded bg-[#1E1E2E]">Cancel</button>
                        </span>
                      ) : (
                        <>
                          <button onClick={() => toggle(r)} title={r.isActive ? 'Hide from site' : 'Show on site'} className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:border-blue-500">
                            {r.isActive ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                          </button>
                          <button onClick={() => startEdit(r)} title="Edit" className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:border-blue-500"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setConfirmDelete(r.id)} title="Delete" className="p-2 rounded-lg bg-[#1E1E2E] border border-[#2E2E3E] hover:bg-red-900/30"><Trash2 className="w-4 h-4 text-red-400" /></button>
                        </>
                      )}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
          <Pagination {...pagerProps} itemLabel="products" />
        </div>
      </div>
    </div>
  );
}
