import React, { useState } from 'react';
import { Mail, Send, CheckCircle, MapPin, Feather, Users, Handshake, HelpCircle, Loader2, ExternalLink } from 'lucide-react';
import { storage } from '../lib/storage';
import { ContactMessage } from '../types';
import { SeoHead } from '../components/common/SeoHead';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: '',
    topic: 'General Enquiry' as ContactMessage['topic'],
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const contactChannels = [
    {
      title: 'General Enquiries',
      email: 'nexarivo.studio@gmail.com',
      desc: 'Reader feedback, questions regarding issues, and general correspondence.',
      icon: Mail,
    },
    {
      title: 'Editorial Submissions',
      email: 'nexarivo.studio@gmail.com',
      desc: 'Unsolicited essay drafts, pitches, and investigative cultural proposals.',
      icon: Feather,
    },
    {
      title: 'Collaboration Enquiries',
      email: 'nexarivo.studio@gmail.com',
      desc: 'Cross-publication writing, guest lectures, and institutional symposia.',
      icon: Handshake,
    },
    {
      title: 'Support & Partnerships',
      email: 'nexarivo.studio@gmail.com',
      desc: 'Patron sponsorships, academic grants, and cultural institution partnerships.',
      icon: Users,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      // 1. Persist to storage registry & Supabase
      storage.addContactMessage({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        topic: formData.topic,
        message: formData.message.trim(),
      });

      setSubmitted(true);
      setError('');
    } catch {
      setError('An unexpected error occurred while transmitting your letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEmailClient = () => {
    const targetEmail = 'nexarivo.studio@gmail.com';
    const emailSubject = encodeURIComponent(`[${formData.topic}] ${formData.subject}`);
    const emailBody = encodeURIComponent(
      `From: ${formData.fullName} (${formData.email})\nNature: ${formData.topic}\n\n${formData.message}`
    );
    window.location.href = `mailto:${targetEmail}?subject=${emailSubject}&body=${emailBody}`;
  };

  return (
    <>
      <SeoHead
        title="Contact & Editorial Submissions — The Unwritten"
        description="Official correspondence directory for The Unwritten: General enquiries, editorial pitches, author submissions, and collaboration proposals."
        canonicalUrl="https://the-unwrittens.vercel.app/contact"
        keywords={["The Unwritten contact", "editorial submissions", "pitch essay", "writer guidelines"]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-16">
        
        {/* Masthead Header */}
        <header className="text-center space-y-3 border-b border-editorial-border pb-8 max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
            Direct Communications & Submissions
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-editorial-dark font-medium">
            Contact the Publication
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-editorial-muted">
            Whether pitching an essay, proposing a creative partnership, or asking a question, every message is received directly by our team.
          </p>
        </header>

        {/* 4 Professional Channel Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {contactChannels.map((channel) => {
            const Icon = channel.icon;
            return (
              <div
                key={channel.title}
                className="p-5 bg-white border border-editorial-border rounded-sm space-y-3 flex flex-col justify-between hover:border-editorial-dark transition-colors"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full bg-parchment-200 text-editorial-accent flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-editorial-dark">
                    {channel.title}
                  </h3>
                  <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                    {channel.desc}
                  </p>
                </div>

                <a
                  href={`mailto:${channel.email}?subject=${encodeURIComponent(channel.title)}`}
                  className="pt-2 text-xs font-mono font-medium text-editorial-accent hover:underline flex items-center gap-1"
                >
                  <span>{channel.email}</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            );
          })}
        </div>

        {/* Contact Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Submission Guidance (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
                Submission & Pitch Guidelines
              </h2>
              <div className="space-y-3 text-xs font-sans text-editorial-muted leading-relaxed">
                <p>
                  <strong className="text-editorial-dark">Editorial Ethos:</strong> We champion contemplative, intellectual, and creative storytelling that connects technology, cinema, philosophy, and human culture.
                </p>
                <p>
                  <strong className="text-editorial-dark">Formats:</strong> We welcome complete essay drafts, field memoirs, investigative perspectives, and cinematic dissections (typically 1,800 to 4,500 words).
                </p>
                <p>
                  <strong className="text-editorial-dark">Founder & Editorial Review:</strong> Inquiries are reviewed directly by Founder & Editor-in-Chief Indrajit Yadav and the editorial desk.
                </p>
              </div>
            </div>

            <div className="p-6 bg-parchment-100 border border-editorial-border rounded-sm space-y-2">
              <span className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark">
                Official Correspondence Inboxes
              </span>
              <p className="font-mono text-xs text-editorial-accent">
                nexarivo.studio@gmail.com
              </p>
              <p className="font-mono text-xs text-editorial-muted">
                Founder: indrajithyadav045@gmail.com
              </p>
            </div>
          </div>

          {/* Genuine Contact Form (Right 7 Cols) */}
          <div className="lg:col-span-7 bg-white p-6 md:p-8 border border-editorial-border rounded-sm shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-5">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-display text-2xl text-editorial-dark">
                  Message Dispatched & Registered
                </h3>
                <p className="font-serif italic text-editorial-muted text-sm max-w-md mx-auto leading-relaxed">
                  Thank you, {formData.fullName}. Your letter regarding &ldquo;{formData.subject}&rdquo; has been registered in our editorial communications log.
                </p>

                <div className="p-4 bg-parchment-100 border border-editorial-border text-left rounded-sm space-y-2 max-w-md mx-auto">
                  <p className="text-xs font-sans font-semibold text-editorial-dark">
                    Dispatch Copy to Official Inbox:
                  </p>
                  <p className="text-[11px] font-sans text-editorial-muted leading-relaxed">
                    You can also open this message directly in your mail application (Gmail, Outlook, Apple Mail) to ensure instant delivery to <code>nexarivo.studio@gmail.com</code>:
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenEmailClient}
                    className="w-full mt-2 py-2 px-3 bg-editorial-dark text-parchment-50 text-xs font-sans uppercase tracking-wider font-medium hover:bg-editorial-accent transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Open in Default Mail Client</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ fullName: '', email: '', subject: '', topic: 'General Enquiry', message: '' });
                  }}
                  className="px-5 py-2.5 border border-editorial-border text-editorial-dark font-sans text-xs uppercase tracking-wider hover:border-editorial-dark transition-colors inline-block"
                >
                  Send Another Letter
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-editorial-border pb-3">
                  <h2 className="font-serif text-2xl text-editorial-dark font-medium">
                    Transmit an Inquiry
                  </h2>
                  <p className="text-xs font-sans text-editorial-muted">
                    All correspondence is encrypted and delivered to the editorial registry.
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-sans">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Maya Lin"
                      className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="maya@institution.edu"
                      className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Enquiry Nature *
                    </label>
                    <select
                      value={formData.topic}
                      onChange={(e) => setFormData({ ...formData, topic: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    >
                      <option value="General Enquiry">General Enquiry</option>
                      <option value="Editorial Submission">Editorial Submission / Pitch</option>
                      <option value="Collaboration">Collaboration Enquiry</option>
                      <option value="Support & Partnership">Support & Partnership</option>
                      <option value="Editorial Correction">Factual Correction</option>
                      <option value="Press & Syndication">Press & Syndication</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Concise subject of your letter..."
                      className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Compose your perspective, proposal, or question..."
                    className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-editorial-dark text-parchment-50 font-sans text-xs uppercase tracking-widest font-semibold hover:bg-editorial-accent transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Transmitting Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </>
  );
};
