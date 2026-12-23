"use client";

import React, { useState, useEffect } from "react";
import { Search, Filter, CheckSquare, Square, Users } from "lucide-react";

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string | null;
  unsubscribed?: boolean;
};

interface RecipientSelectorProps {
  /** Ids of the chosen people. Kept by the parent, so going back and forth between steps loses nothing. */
  selected: string[];
  onRecipientsChange: (selectedIds: string[]) => void;
}

export function RecipientSelector({ selected, onRecipientsChange }: RecipientSelectorProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const selectedIds = new Set(selected);

  useEffect(() => {
    fetch('/api/v1/contacts')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('Failed to load contacts'))))
      .then(data => setContacts(data.contacts || []))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const needle = search.trim().toLowerCase();
  const shown = contacts.filter(c => `${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(needle));
  const choosable = shown.filter(c => !c.unsubscribed);
  const allChosen = choosable.length > 0 && choosable.every(c => selectedIds.has(c.id));

  // Only touches the people in view, so a search does not undo earlier choices
  const toggleAll = () => {
    const next = new Set(selectedIds);
    choosable.forEach(c => (allChosen ? next.delete(c.id) : next.add(c.id)));
    onRecipientsChange([...next]);
  };

  const toggleOne = (c: Contact) => {
    if (c.unsubscribed) return;
    const next = new Set(selectedIds);
    if (!next.delete(c.id)) next.add(c.id);
    onRecipientsChange([...next]);
  };

  return (
    <div className="glass-panel flex flex-col h-[600px]">
      <div className="p-4 border-b border-[#2E2E3E]/50 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium font-playfair flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            Select Audience
          </h3>
          <div className="bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full text-blue-400 text-xs font-medium">
            {selected.length} Selected
          </div>
        </div>

        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#151515] border border-[#2E2E3E] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
          </div>
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 px-6 text-center">
            <Filter className="w-8 h-8 mb-2 opacity-20" />
            <p>{failed ? 'The list could not be loaded. Refresh the page.' : contacts.length === 0 ? 'Your Audience is empty. Add people under Emails → Audience first.' : 'Nobody matches that search.'}</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm text-gray-400">
            <thead className="sticky top-0 bg-[#1E1E2E] text-xs uppercase text-gray-400 border-b border-[#2E2E3E]/50 z-10">
              <tr>
                <th scope="col" className="px-4 py-3 w-12">
                  <button type="button" onClick={toggleAll} title={allChosen ? 'Clear these people' : 'Choose everyone in this list'} className="text-gray-400 hover:text-white focus:outline-none flex items-center justify-center">
                    {allChosen ? <CheckSquare className="w-4 h-4 text-indigo-400" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-medium">Name</th>
                <th scope="col" className="px-4 py-3 font-medium">Email</th>
                <th scope="col" className="px-4 py-3 font-medium">Mobile</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(contact => (
                <tr
                  key={contact.id}
                  className={`border-b border-[#2E2E3E]/50 transition-colors ${contact.unsubscribed ? 'opacity-50' : 'hover:bg-[#1E1E2E]/40 cursor-pointer'} ${selectedIds.has(contact.id) ? 'bg-indigo-500/5' : ''}`}
                  onClick={() => toggleOne(contact)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center">
                      {selectedIds.has(contact.id) ? <CheckSquare className="w-4 h-4 text-indigo-400" /> : <Square className="w-4 h-4 text-gray-500" />}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{contact.firstName} {contact.lastName}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{contact.email}{contact.unsubscribed && <span className="ml-2 text-xs text-amber-400">Unsubscribed</span>}</td>
                  <td className="px-4 py-3 text-gray-400">{contact.mobile || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
