"use client";

import React, { useEffect, useRef, useState } from "react";
import { Link as LinkIcon } from "lucide-react";
import { MergeTagSelector } from "./MergeTagSelector";

/**
 * Edits a ready-made (plain HTML) email in place: click any text and type. Clicking a button or a link
 * shows its web address so it can be changed. The layout around the text is kept as it is.
 */
export function HtmlTemplateEditor({ html, onChange }: { html: string; onChange: (html: string) => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const [link, setLink] = useState<{ text: string; href: string } | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const save = () => {
    const doc = frameRef.current?.contentDocument;
    if (doc) onChangeRef.current(`<!DOCTYPE html>\n${doc.documentElement.outerHTML}`);
  };

  // The email is loaded once; after that the frame itself holds the current text
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(html);
    doc.close();
    doc.designMode = "on";
    doc.addEventListener("input", save);
    doc.addEventListener("click", e => {
      // A triple click also selects the start of the next box, and typing would then merge the two
      if (e.detail === 3) {
        const block = (e.target as HTMLElement).closest?.("p,h1,h2,h3,h4,li,td,div");
        if (block) doc.getSelection()?.selectAllChildren(block);
      }
      const a = (e.target as HTMLElement).closest?.("a") ?? null;
      if (a) e.preventDefault();
      linkRef.current = a;
      setLink(a ? { text: a.textContent?.trim() || "picture", href: a.getAttribute("href") ?? "" } : null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insertTag = (tag: string) => {
    const frame = frameRef.current;
    frame?.contentWindow?.focus();
    frame?.contentDocument?.execCommand("insertText", false, tag);
  };

  const setHref = (href: string) => {
    linkRef.current?.setAttribute("href", href.trim());
    setLink(l => (l ? { ...l, href } : l));
    save();
  };

  const automatic = link && /^(mailto:)?\{\{/.test(link.href);

  return (
    <div className="flex flex-col h-[750px] border border-[#2E2E3E]/50 rounded-xl overflow-visible">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-b border-[#2E2E3E]/50 bg-[#151515]">
        {link ? (
          <label className="flex flex-1 items-center gap-2 text-sm text-gray-300 min-w-[280px]">
            <LinkIcon className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="whitespace-nowrap">&ldquo;{link.text}&rdquo; opens:</span>
            {automatic ? (
              <span className="text-gray-500">filled in automatically</span>
            ) : (
              <input
                type="url"
                value={link.href === "#" ? "" : link.href}
                onChange={e => setHref(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-[#0A0A0F] border border-[#2E2E3E] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            )}
          </label>
        ) : (
          <p className="text-sm text-gray-400">Click any text below and type to change it. Click a button to set the web address it opens.</p>
        )}
        <MergeTagSelector onInsert={insertTag} />
      </div>
      <iframe ref={frameRef} title="Email design" className="flex-1 w-full border-0 bg-white" sandbox="allow-same-origin" />
    </div>
  );
}
