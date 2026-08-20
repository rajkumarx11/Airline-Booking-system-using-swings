import React, { useState, useRef, useEffect } from 'react';
import { Bot, MessageSquare, X, Send, Sparkles, HelpCircle, Luggage, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export const HelpChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'bot',
      text: 'Namaste! I am your AI Flight Assistant. How can I assist you with your booking, baggage rules, seat selections, or flight delay alerts today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const faqPrompts = [
    {
      q: 'What is the baggage weight allowance?',
      a: 'Standard Economy tickets include 15 kg of check-in baggage and 7 kg of cabin hand luggage. Premium Economy includes 25 kg check-in, and Business Class includes 35 kg check-in. You can also purchase additional weight tiers during booking at discounted rates (+5kg, +10kg, +15kg, +25kg).',
    },
    {
      q: 'What are the cancellation and refund rules?',
      a: 'Cancellations made more than 48 hours prior to flight departure attract a standard fee of ₹1,500. Cancellations within 24 hours incur ₹2,500 fee. Fully flexible and Business class tickets are 100% refundable. Instant refunds are credited to your account or payment mode within 2-4 business days.',
    },
    {
      q: 'How do I choose or change my flight seat?',
      a: 'During the flight booking process, you can select your preferred seat directly on our interactive aircraft seat map! Business rows (Rows 01-03) feature extra legroom, while Economy seats (Rows 04-12) let you pick window or aisle seats easily.',
    },
    {
      q: 'How do flight status delay alerts work?',
      a: 'You can subscribe to Email and SMS alerts during booking or anytime in the "My Bookings" tab. When enabled, you receive automated alerts for departure gate changes, boarding notices, and delay updates in real time.',
    },
    {
      q: 'What ID documents are required at Indian airports?',
      a: 'For domestic flights within India, valid government-issued photo IDs include Aadhaar Card, Passport, PAN Card, Driving License, or Voter ID. Original physical IDs or official DigiLocker mobile verification are accepted.',
    },
  ];

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || inputMsg).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMsg('');
    setIsTyping(true);

    setTimeout(() => {
      let replyText = '';
      const lower = query.toLowerCase();

      const matchedFaq = faqPrompts.find((f) =>
        lower.includes(f.q.toLowerCase().slice(0, 15)) ||
        f.q.toLowerCase().split(' ').some((w) => w.length > 4 && lower.includes(w))
      );

      if (matchedFaq) {
        replyText = matchedFaq.a;
      } else if (lower.includes('baggage') || lower.includes('luggage') || lower.includes('weight') || lower.includes('kg')) {
        replyText = 'Standard check-in baggage is 15 kg for Economy and 7 kg cabin baggage. Extra luggage can be added in booking options for ₹750 (+5kg) up to ₹3,200 (+25kg).';
      } else if (lower.includes('cancel') || lower.includes('refund') || lower.includes('change')) {
        replyText = 'Tickets can be cancelled anytime under "My Bookings". Standard cancellation fee is ₹1,500. Refunds are processed within 24-48 hours.';
      } else if (lower.includes('seat') || lower.includes('map') || lower.includes('aisle') || lower.includes('window')) {
        replyText = 'You can select your seats on our interactive aircraft map during booking. Row 01-03 is Business class, and Rows 04-12 are Economy class.';
      } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        replyText = 'Hello! Welcome to Indian Airlines Support. How can I help you today regarding your flight reservations or policies?';
      } else {
        replyText = `Thank you for your question regarding "${query}". For Indian domestic flights, you can view your e-tickets and manage subscriptions under "My Bookings", or select preferred seats and extra baggage during search.`;
      }

      const botMsg: ChatMessage = {
        id: `b_${Date.now()}`,
        sender: 'bot',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          id="btn-open-help-chat"
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-3 rounded-full shadow-2xl shadow-blue-600/50 border border-blue-400/30 transition-all hover:scale-105 active:scale-95"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full"></span>
          </div>
          <span className="font-bold text-xs pr-1">Flight Assistant</span>
          <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full font-mono">FAQ AI</span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-black/80 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 p-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/20">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-white text-xs">AI Flight Assistant</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                </div>
                <p className="text-[10px] text-slate-300">24/7 Baggage & Policy Helper</p>
              </div>
            </div>

            <button
              id="btn-close-help-chat"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 space-y-1 ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-600/20'
                      : 'bg-slate-950 text-slate-200 border border-slate-800/90 rounded-bl-none'
                  }`}
                >
                  <div className="flex items-center space-x-1 mb-0.5">
                    {m.sender === 'bot' && (
                      <Sparkles className="w-3 h-3 text-amber-400 inline mr-1" />
                    )}
                    <span className="text-[10px] opacity-75">{m.sender === 'user' ? 'You' : 'AI Assistant'}</span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                  <span className="text-[9px] opacity-60 block text-right font-mono">{m.time}</span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-950 text-slate-400 p-2.5 rounded-2xl border border-slate-800 text-[11px] flex items-center space-x-2">
                  <Bot className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                  <span>Assistant is generating response...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick FAQ Suggestion Pills */}
          <div className="p-2 bg-slate-950 border-t border-slate-800/80">
            <div className="text-[10px] text-slate-400 px-1 mb-1 font-mono font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Frequent Questions:</span>
            </div>
            <div className="flex space-x-1.5 overflow-x-auto pb-1 scrollbar-none text-[10px]">
              {faqPrompts.slice(0, 3).map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(f.q)}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-800 whitespace-nowrap transition-colors flex items-center space-x-1"
                >
                  <span>{f.q}</span>
                  <ChevronRight className="w-3 h-3 text-blue-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-3 bg-slate-950 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Ask about baggage, refunds, seats..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!inputMsg.trim()}
                className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
