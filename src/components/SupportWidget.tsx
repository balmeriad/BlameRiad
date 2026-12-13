import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Headphones,
  Inbox,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  SiteConfigData,
  SupportMessageChannel,
  SupportMessageTopic,
} from '../firebase';

type SupportTab = 'chat' | 'inbox';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

interface SupportWidgetProps {
  siteConfig: SiteConfigData;
  whatsappLink: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  activeTab?: SupportTab;
  onTabChange?: (tab: SupportTab) => void;
  onSubmitSupportMessage: (payload: {
    visitorName: string;
    visitorContact: string;
    topic: SupportMessageTopic;
    message: string;
    channelSource: SupportMessageChannel;
    aiTranscript: string;
  }) => Promise<void>;
}

const SUPPORT_TOPICS: SupportMessageTopic[] = [
  'Promo Ad Support',
  'Collab / Press',
  'General Question',
  'Technical Help',
  'Live Chat Handoff',
];

const QUICK_PROMPTS = [
  'Promo ad packages & pricing?',
  'How do I book a Facebook Reel?',
  'Direct WhatsApp & media kit info',
];

function nowTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function SupportWidget({
  siteConfig,
  whatsappLink,
  isOpen: controlledOpen,
  onOpenChange,
  activeTab: controlledTab,
  onTabChange,
  onSubmitSupportMessage,
}: SupportWidgetProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [internalTab, setInternalTab] = useState<SupportTab>('chat');

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const activeTab = controlledTab !== undefined ? controlledTab : internalTab;

  const setIsOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(isOpen) : next;
    if (onOpenChange) {
      onOpenChange(resolved);
    } else {
      setInternalOpen(resolved);
    }
  };

  const setActiveTab = (next: SupportTab) => {
    if (onTabChange) {
      onTabChange(next);
    } else {
      setInternalTab(next);
    }
  };

  // Live AI Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      text: `Hi! I'm Blame Riad's 24/7 AI Customer Support assistant. Ask me about promotional ad packages, Facebook & YouTube collaborations, or switch to Support Inbox to message the team directly.`,
      timestamp: nowTimeLabel(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Support Inbox Form state
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [topic, setTopic] = useState<SupportMessageTopic>('Promo Ad Support');
  const [inboxMessage, setInboxMessage] = useState('');
  const [pendingTranscript, setPendingTranscript] = useState('');
  const [pendingSource, setPendingSource] = useState<SupportMessageChannel>('support_inbox');
  const [isSendingInbox, setIsSendingInbox] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [inboxError, setInboxError] = useState<string | null>(null);

  useEffect(() => {
    if (!chatScrollRef.current) return;
    chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [messages, isThinking, activeTab, isOpen]);

  const sendChatText = async (rawText: string, isRetry = false) => {
    const clean = rawText.trim();
    if (!clean || isThinking) return;
    setChatError(null);
    setFailedPrompt(null);

    const nextHistory = isRetry
      ? messages
      : [
          ...messages,
          {
            id: `u-${Date.now()}`,
            role: 'user' as const,
            text: clean,
            timestamp: nowTimeLabel(),
          },
        ];

    if (!isRetry) {
      setMessages(nextHistory);
      setChatInput('');
    }
    setIsThinking(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);
    const botMsgId = `a-${Date.now()}`;

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome-msg')
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/support-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiMessages,
          siteContext: {
            facebookHandle: siteConfig.facebookHandle,
            officialShortUrl: siteConfig.officialShortUrl,
            contactWhatsApp: siteConfig.contactWhatsApp,
            contactPhone: siteConfig.contactPhone,
          },
        }),
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      if (response.ok && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';
        let streamError: string | null = null;
        let hasCreatedBubble = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((line) => line.startsWith('data:'));
            if (!dataLine) continue;
            const rawJson = dataLine.slice(5).trim();
            if (!rawJson) continue;
            let parsed: { delta?: string; done?: boolean; reply?: string; error?: string };
            try {
              parsed = JSON.parse(rawJson);
            } catch {
              continue;
            }
            if (parsed.error) {
              streamError = parsed.error;
              break;
            }
            if (parsed.delta) {
              streamedText += parsed.delta;
              if (!hasCreatedBubble) {
                hasCreatedBubble = true;
                setMessages((prev) => [
                  ...prev,
                  {
                    id: botMsgId,
                    role: 'model',
                    text: streamedText,
                    timestamp: nowTimeLabel(),
                  },
                ]);
              } else {
                setMessages((prev) =>
                  prev.map((m) => (m.id === botMsgId ? { ...m, text: streamedText } : m))
                );
              }
            } else if (parsed.done && parsed.reply && !hasCreatedBubble) {
              hasCreatedBubble = true;
              streamedText = parsed.reply;
              setMessages((prev) => [
                ...prev,
                {
                  id: botMsgId,
                  role: 'model',
                  text: streamedText,
                  timestamp: nowTimeLabel(),
                },
              ]);
            }
          }
          if (streamError) break;
        }

        if (streamError) {
          setChatError(streamError);
          setFailedPrompt(clean);
          return;
        }
        if (!streamedText.trim()) {
          setChatError(
            'AI Support could not generate a reply right now. Try again or send a direct message via Support Inbox.'
          );
          setFailedPrompt(clean);
        }
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setChatError(
          data.error ||
            'AI Support could not respond right now. Please send a direct message via Support Inbox.'
        );
        setFailedPrompt(clean);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          role: 'model',
          text: data.reply!,
          timestamp: nowTimeLabel(),
        },
      ]);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === 'AbortError';
      setChatError(
        timedOut
          ? 'Live AI reply took longer than expected. Click Try Again or send your message to Support Inbox.'
          : 'Connection interrupted. Try again or use Support Inbox to leave a direct message for the Admin Panel.'
      );
      setFailedPrompt(clean);
    } finally {
      window.clearTimeout(timeoutId);
      setIsThinking(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendChatText(chatInput);
  };

  const handleHandoffToInbox = () => {
    const transcriptLines = messages
      .filter((m) => m.id !== 'welcome-msg')
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Visitor' : 'AI'}: ${m.text}`)
      .join('\n');

    setPendingTranscript(transcriptLines.slice(0, 3900));
    setPendingSource('ai_live_chat');
    setTopic('Live Chat Handoff');
    if (!inboxMessage.trim()) {
      const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
      if (lastUserMsg) {
        setInboxMessage(lastUserMsg.text);
      }
    }
    setSubmittedTicketId(null);
    setActiveTab('inbox');
  };

  const handleInboxSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !visitorName.trim() ||
      !visitorContact.trim() ||
      !inboxMessage.trim() ||
      isSendingInbox
    ) {
      return;
    }

    setInboxError(null);
    setSubmittedTicketId(null);
    setIsSendingInbox(true);
    try {
      await onSubmitSupportMessage({
        visitorName: visitorName.trim(),
        visitorContact: visitorContact.trim(),
        topic,
        message: inboxMessage.trim(),
        channelSource: pendingSource,
        aiTranscript: pendingTranscript,
      });
      setSubmittedTicketId(`SUP-${Date.now().toString().slice(-5)}`);
      setVisitorName('');
      setVisitorContact('');
      setInboxMessage('');
      setPendingTranscript('');
      setPendingSource('support_inbox');
    } catch (error) {
      setInboxError(
        error instanceof Error
          ? error.message
          : 'Could not deliver your message right now. Please try again or reach out on WhatsApp.'
      );
    } finally {
      setIsSendingInbox(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="support-widget-panel"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-[calc(100vw-2.25rem)] sm:w-[380px] rounded-2xl border border-slate-700/80 bg-[#0B111F] text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-[#080C17] border-b border-slate-800 px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4 text-red-400" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-display font-semibold text-white truncate">
                      24/7 AI Customer Support
                    </p>
                  </div>
                  <p className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Chat &amp; Admin Inbox Ready</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close customer support"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dual Mode Switcher: Live Chat vs Support Inbox */}
            <div className="grid grid-cols-2 border-b border-slate-800 bg-[#080C17]/70 p-1.5 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                Live Chat (AI)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inbox')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeTab === 'inbox'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                Support Inbox
              </button>
            </div>

            {/* TAB 1: LIVE AI CHAT */}
            {activeTab === 'chat' ? (
              <div className="flex flex-col h-[390px]">
                <div
                  ref={chatScrollRef}
                  className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#090D16]"
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user'
                            ? 'bg-red-600 text-white rounded-br-sm'
                            : 'bg-[#121A2D] text-slate-100 border border-slate-800 rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 mt-1 px-1">
                        {msg.role === 'user' ? 'You' : 'Blame Riad AI'} · {msg.timestamp}
                      </span>
                    </div>
                  ))}

                  {isThinking && (
                    <div className="flex items-start">
                      <div className="bg-[#121A2D] border border-slate-800 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-300 inline-flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-red-400 animate-spin" />
                        <span>Typing reply...</span>
                      </div>
                    </div>
                  )}

                  {chatError && (
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/70 text-[11px] text-amber-200 space-y-2.5">
                      <p>{chatError}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        {failedPrompt && (
                          <button
                            type="button"
                            onClick={() => void sendChatText(failedPrompt, true)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            Try Again
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleHandoffToInbox}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <Inbox className="w-3.5 h-3.5" />
                          Send to Admin Support Inbox
                        </button>
                      </div>
                    </div>
                  )}

                  {messages.length === 1 && (
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendChatText(q)}
                          className="text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Handoff Bar + Chat Input */}
                <div className="border-t border-slate-800 bg-[#080C17] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={handleHandoffToInbox}
                      className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Send conversation to Admin Inbox</span>
                    </button>
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      maxLength={1500}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask 24/7 AI support anything..."
                      className="flex-1 min-h-[40px] px-3 py-2 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <button
                      type="submit"
                      disabled={isThinking || !chatInput.trim()}
                      aria-label="Send message"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white transition-colors shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              /* TAB 2: DIRECT SUPPORT INBOX (SAVED TO FIRESTORE -> ADMIN PANEL) */
              <div className="p-4 bg-[#090D16] max-h-[420px] overflow-y-auto space-y-4">
                {submittedTicketId && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-800/70 text-xs text-emerald-200 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-white">
                        Sent to Admin Support Inbox ({submittedTicketId})
                      </p>
                      <p className="mt-0.5 text-emerald-200/90">
                        Your message is now visible to Blame Riad inside the Website Admin Panel.
                      </p>
                    </div>
                  </div>
                )}

                {pendingTranscript && (
                  <div className="p-2.5 rounded-lg bg-cyan-950/35 border border-cyan-800/60 text-[11px] text-cyan-200 flex items-center justify-between gap-2">
                    <span>AI Live Chat transcript attached for Admin review</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingTranscript('');
                        setPendingSource('support_inbox');
                      }}
                      className="text-slate-400 hover:text-white underline"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <form onSubmit={handleInboxSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="sup-name" className="block text-[11px] text-slate-300 mb-1">
                        Your Name
                      </label>
                      <input
                        id="sup-name"
                        type="text"
                        required
                        maxLength={100}
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        placeholder="Name or Brand"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="sup-contact" className="block text-[11px] text-slate-300 mb-1">
                        WhatsApp or Email
                      </label>
                      <input
                        id="sup-contact"
                        type="text"
                        required
                        maxLength={160}
                        value={visitorContact}
                        onChange={(e) => setVisitorContact(e.target.value)}
                        placeholder="017... or email"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sup-topic" className="block text-[11px] text-slate-300 mb-1">
                      Support Topic
                    </label>
                    <select
                      id="sup-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as SupportMessageTopic)}
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      {SUPPORT_TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sup-msg" className="block text-[11px] text-slate-300 mb-1">
                      Message for Admin Support Inbox
                    </label>
                    <textarea
                      id="sup-msg"
                      rows={3}
                      required
                      maxLength={2000}
                      value={inboxMessage}
                      onChange={(e) => setInboxMessage(e.target.value)}
                      placeholder="Write your question, promo inquiry, or support request..."
                      className="w-full p-3 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  {inboxError && (
                    <div
                      role="alert"
                      className="p-2.5 rounded-lg bg-red-950/60 border border-red-800/80 text-[11px] text-red-200 flex items-start gap-2"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      <span>{inboxError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSendingInbox}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSendingInbox ? 'Sending to Admin Panel...' : 'Send Support Message'}
                  </button>
                </form>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Direct WhatsApp: {siteConfig.contactWhatsApp}</span>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    Open WhatsApp →
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating 24/7 AI Customer Support Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        aria-label={isOpen ? 'Close 24/7 AI Customer Support' : 'Open 24/7 AI Customer Support'}
        className="group relative inline-flex items-center gap-2.5 min-h-[48px] px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white border border-red-400/40 shadow-[0_12px_36px_rgba(220,38,38,0.45)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
        </span>
        <MessageSquare className="w-4 h-4 shrink-0" />
        <span className="text-xs font-semibold tracking-tight whitespace-nowrap">
          24/7 AI Support
        </span>
      </motion.button>
    </div>
  );
}
