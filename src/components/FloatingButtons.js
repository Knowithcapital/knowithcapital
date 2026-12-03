"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import styles from './FloatingButtons.module.css';
import { WHATSAPP_URL } from '@/lib/site';

export default function FloatingButtons() {
  const pathname = usePathname();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hello! I am the Knowith Capital AI Assistant. How can I help you plan your wealth today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Analyzing query...');
  const messagesEndRef = useRef(null);

  const [sessionId, setSessionId] = useState(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, loadingMessage]);

  useEffect(() => {
    let interval;
    if (isTyping) {
      const msgs = ['Analyzing query...', 'Reviewing markets...', 'Generating insights...'];
      let i = 0;
      setLoadingMessage(msgs[0]);
      interval = setInterval(() => {
        i = (i + 1) % msgs.length;
        setLoadingMessage(msgs[i]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isTyping]);

  if (pathname?.startsWith('/games')) return null;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const newUserMsg = { id: Date.now(), sender: 'user', text: inputValue };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const user = JSON.parse(localStorage.getItem('knowith_user') || '{}');
      const res = await fetch('/api/v1/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: newUserMsg.text,
          sessionId: sessionId,
          userId: user.id || null
        })
      });

      const data = await res.json();
      
      if (data.sessionId && !sessionId) {
        setSessionId(data.sessionId);
      }

      setIsTyping(false);
      const aiResponse = { 
        id: Date.now() + 1, 
        sender: 'ai', 
        text: data.message || "I'm sorry, I couldn't process that." 
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: 'Error connecting to support.' }]);
    }
  };

  return (
    <>
      {/* AI Chat Bot Button - Left */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsChatOpen(true)}
            className={`${styles.fab} ${styles.fabLeft}`} 
            aria-label="AI Assistant"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* The Chat Window Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            className={styles.chatWindow}
            initial={{ opacity: 0, y: 20, scale: 0.95, originX: 0, originY: 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className={styles.chatHeader}>
              <div className={styles.chatHeaderInfo}>
                <h3>Knowith AI</h3>
                <p>Virtual Wealth Assistant</p>
              </div>
              <button onClick={() => setIsChatOpen(false)} className={styles.closeChat}>×</button>
            </div>
            
            <div className={styles.chatBody}>
              {messages.map(msg => (
                <div key={msg.id} className={`${styles.message} ${styles[msg.sender]}`}>
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ))}
              {isTyping && (
                <div className={`${styles.message} ${styles.ai}`} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className={styles.typingIndicator}>
                    <div className={styles.dot}></div>
                    <div className={styles.dot}></div>
                    <div className={styles.dot}></div>
                  </div>
                  <span style={{ fontSize: '11px', opacity: 0.7 }}>{loadingMessage}</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className={styles.chatInputArea}>
              <input 
                type="text" 
                placeholder="Ask about mutual funds..." 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <button type="submit" className={styles.sendBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp - Right */}
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`${styles.fab} ${styles.fabRight}`} aria-label="WhatsApp">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
      </a>
    </>
  );
}
