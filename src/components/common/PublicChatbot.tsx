import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, MessageSquare, X, Send, RotateCcw, 
  ExternalLink, BookOpen, Film, Cpu, Compass, ArrowRight, Minimize2
} from 'lucide-react';
import { ChatMessage, Article } from '../../types';
import { storage } from '../../lib/storage';
import { aiApi } from '../../lib/aiApi';

export const PublicChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [publishedArticles, setPublishedArticles] = useState<Article[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  const INITIAL_WELCOME: ChatMessage = {
    id: 'welcome-msg',
    role: 'assistant',
    content: "Welcome to The Unwritten Seven. What are you curious about today?",
    timestamp: new Date().toISOString(),
  };

  useEffect(() => {
    // Load articles for client context grounding
    storage.getPublishedArticles().then(setPublishedArticles);

    // Load persisted session chat history
    const saved = storage.getPublicChatHistory();
    if (saved && saved.length > 0) {
      setMessages(saved);
    } else {
      setMessages([INITIAL_WELCOME]);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const handleSendMessage = async (userPrompt?: string) => {
    const textToSend = (userPrompt || inputMessage).trim();
    if (!textToSend || isTyping) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await aiApi.sendPublicChat(textToSend, updatedMessages, publishedArticles);

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: response.timestamp,
        suggestedArticles: response.suggestedArticles,
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      storage.savePublicChatHistory(finalMessages);
    } catch (err) {
      console.error('Chat send error:', err);
      const fallbackMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: "I apologize; my contemplative faculties encountered a brief pause. Please ask again or explore our published archives.",
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...updatedMessages, fallbackMessage];
      setMessages(finalMessages);
    } finally {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    storage.clearPublicChatHistory();
    setMessages([INITIAL_WELCOME]);
    setInputMessage('');
  };

  const suggestedTopics = [
    { label: 'Books & Literature', icon: BookOpen, prompt: 'Recommend deep, contemplative books on solitude and the architecture of reading.' },
    { label: 'Cinema & 35mm', icon: Film, prompt: 'Why does analog photochemical film convey temporal mortality differently than digital sensors?' },
    { label: 'AI & Philosophy', icon: Cpu, prompt: 'What does synthetic fluency discard in human thought, according to The Unwritten Seven?' },
    { label: 'Explore Categories', icon: Compass, prompt: 'Guide me through the eight editorial disciplines of The Unwritten Seven.' },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-3 bg-[#171615] text-[#FAF7F2] border border-[#A64B2A]/40 rounded-full shadow-2xl hover:bg-[#A64B2A] transition-all duration-300 hover:scale-105 active:scale-95"
          aria-label="Open Editorial Companion"
        >
          <Sparkles className="w-4 h-4 text-[#E7E2D8] group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-serif italic text-xs tracking-wider font-medium hidden sm:inline">
            Ask Editorial Companion
          </span>
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#A64B2A] rounded-full ring-2 ring-[#FAF7F2] animate-pulse" />
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh] bg-[#FAF7F2] border border-editorial-border rounded-lg shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          
          {/* Header */}
          <div className="px-4 py-3.5 bg-white border-b border-editorial-border/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#171615] text-[#FAF7F2] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-editorial-accent" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-semibold text-editorial-dark tracking-wide">
                  The Editorial Companion
                </h3>
                <p className="text-[10px] font-sans uppercase tracking-widest text-editorial-muted">
                  The Unwritten Seven • AI Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleResetChat}
                title="Reset conversation"
                className="p-1.5 text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200/50 rounded-sm transition-colors"
                aria-label="Reset Conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize chat"
                className="p-1.5 text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200/50 rounded-sm transition-colors"
                aria-label="Close Chat"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar bg-[#FAF7F2]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-sm text-xs sm:text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#171615] text-[#FAF7F2] font-sans'
                      : 'bg-white border border-editorial-border text-editorial-dark font-serif shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Suggested Article Chips */}
                  {msg.suggestedArticles && msg.suggestedArticles.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-editorial-border/60 space-y-1.5">
                      <p className="text-[10px] font-sans uppercase tracking-widest text-editorial-accent font-semibold">
                        Recommended from the Journal:
                      </p>
                      {msg.suggestedArticles.map((art) => (
                        <Link
                          key={art.slug}
                          to={`/article/${art.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center justify-between gap-2 p-2 bg-parchment-50 hover:bg-parchment-100/80 border border-editorial-border/50 rounded-sm text-[11px] font-sans text-editorial-dark hover:text-editorial-accent transition-colors group"
                        >
                          <span className="line-clamp-1 italic font-serif">{art.title}</span>
                          <ArrowRight className="w-3 h-3 text-editorial-muted group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-editorial-muted/70 px-1 pt-1 font-sans">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start">
                <div className="p-3 bg-white border border-editorial-border rounded-sm shadow-sm flex items-center gap-1.5">
                  <span className="text-[11px] font-serif italic text-editorial-muted">Contemplating</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-editorial-accent animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-editorial-accent animate-bounce [animation-delay:0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-editorial-accent animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Starter Pills (Shown when only welcome message exists) */}
          {messages.length <= 1 && (
            <div className="px-4 py-2 border-t border-editorial-border/40 bg-white/60">
              <p className="text-[10px] font-sans uppercase tracking-wider text-editorial-muted mb-1.5 font-medium">
                Inquire about:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {suggestedTopics.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(item.prompt)}
                    className="flex items-center gap-1.5 p-1.5 text-left text-[11px] font-sans text-editorial-charcoal bg-parchment-50 hover:bg-parchment-100 border border-editorial-border/60 rounded-sm transition-colors"
                  >
                    <item.icon className="w-3 h-3 text-editorial-accent flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-editorial-border flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask an editorial or philosophical question..."
              maxLength={1500}
              className="flex-1 px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark rounded-sm text-editorial-dark placeholder:text-editorial-muted/70"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              className="p-2 bg-[#171615] text-[#FAF7F2] hover:bg-editorial-accent disabled:opacity-40 disabled:hover:bg-[#171615] transition-colors rounded-sm"
              aria-label="Send Message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
