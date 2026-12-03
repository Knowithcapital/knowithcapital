"use client";

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const PAGE_SIZES = [10, 25, 50, 100];

/** Page numbers to show: always first and last, the current page and its neighbours, "…" for gaps. */
function pageList(page: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const out: (number | '…')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) out.push('…');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < totalPages - 1) out.push('…');
  out.push(totalPages);
  return out;
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** When given, a "per page" selector is shown. */
  onPageSizeChange?: (size: number) => void;
  /** Word for what is being counted, e.g. "clients". */
  itemLabel?: string;
  /** Narrow layout for side panels: "21–40 of 394" with previous / next only. */
  compact?: boolean;
  className?: string;
}

/** Page controls for the admin lists: "Showing 1–25 of 394", previous / next and numbered pages. */
export default function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange, itemLabel = 'items', compact = false, className = '' }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // Nothing to page through
  if (total <= PAGE_SIZES[0] && totalPages <= 1) return null;

  const current = Math.min(Math.max(page, 1), totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);
  const btn = 'p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors';

  if (compact) {
    return (
      <nav aria-label="Pagination" className={`flex items-center justify-between gap-2 text-xs text-gray-400 ${className}`}>
        <button type="button" className={btn} onClick={() => onPageChange(current - 1)} disabled={current === 1} aria-label="Previous page">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-center">
          <span className="text-white">{from}–{to}</span> of {total} {itemLabel}
          <span className="block text-[10px] text-gray-600">Page {current} of {totalPages}</span>
        </span>
        <button type="button" className={btn} onClick={() => onPageChange(current + 1)} disabled={current === totalPages} aria-label="Next page">
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    );
  }

  return (
    <nav aria-label="Pagination" className={`flex flex-wrap items-center justify-between gap-3 pt-4 text-sm ${className}`}>
      <div className="flex items-center gap-4 text-gray-400">
        <span>
          Showing <span className="font-medium text-white">{from}</span>–<span className="font-medium text-white">{to}</span> of{' '}
          <span className="font-medium text-white">{total}</span> {itemLabel}
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-2">
            <span className="hidden sm:inline">Per page</span>
            <select
              value={pageSize}
              onChange={e => onPageSizeChange(Number(e.target.value))}
              className="bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-2 py-1 text-white focus:outline-none focus:border-blue-500"
            >
              {PAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button type="button" className={btn} onClick={() => onPageChange(current - 1)} disabled={current === 1} aria-label="Previous page">
            <ChevronLeft className="w-5 h-5" />
          </button>
          {pageList(current, totalPages).map((p, i) =>
            p === '…' ? (
              <span key={`gap-${i}`} className="w-8 text-center text-gray-600">…</span>
            ) : (
              <button
                type="button"
                key={p}
                onClick={() => onPageChange(p)}
                aria-current={p === current ? 'page' : undefined}
                className={`min-w-8 h-8 px-2 rounded-md transition-colors ${p === current ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-medium shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                {p}
              </button>
            )
          )}
          <button type="button" className={btn} onClick={() => onPageChange(current + 1)} disabled={current === totalPages} aria-label="Next page">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </nav>
  );
}

/**
 * Pages a list that is already loaded in the browser.
 * `resetKey` (a search text, filter or tab) sends the list back to page 1 whenever it changes.
 */
export function usePagination<T>(items: T[], opts: { pageSize?: number; resetKey?: string | number } = {}) {
  const resetKey = opts.resetKey ?? '';
  const [pageSize, setPageSize] = useState(opts.pageSize ?? 25);
  const [state, setState] = useState<{ page: number; key: string | number }>({ page: 1, key: resetKey });

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = state.key === resetKey ? Math.min(state.page, totalPages) : 1;
  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);

  return {
    pageItems,
    pagerProps: {
      page,
      pageSize,
      total: items.length,
      onPageChange: (p: number) => setState({ page: p, key: resetKey }),
      onPageSizeChange: (s: number) => { setPageSize(s); setState({ page: 1, key: resetKey }); },
    },
  };
}
