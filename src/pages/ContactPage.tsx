import React, { useState } from 'react';
import { Mail, MessageSquare, Building2, CheckCircle } from 'lucide-react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !message || !consent) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        alert('Failed to send your message. Please try again or email us at hello@defjobs.eu.');
      }
    } catch (err) {
      console.error('Failed to send message', err);
      alert('Failed to send your message. Please try again or email us at hello@defjobs.eu.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-shield-bg-light">
      {/* Header */}
      <div className="bg-shield-black py-16 px-4 text-center">
        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-shield-off-white uppercase tracking-tight mb-4">
          Contact Us
        </h1>
        <p className="text-shield-silver text-base max-w-xl mx-auto">
          Have a question or need a tailored solution? We'd love to hear from you.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 bg-shield-navy-lt/10 rounded-xl flex items-center justify-center">
                  <Mail className="h-5 w-5 text-shield-link" />
                </div>
                <h3 className="font-bold text-shield-text-l">Email Us</h3>
              </div>
              <p className="text-shield-text-lm text-sm mb-2">For general enquiries:</p>
              <a href="mailto:hello@defjobs.eu" className="text-shield-link font-semibold hover:underline">
                hello@defjobs.eu
              </a>
            </div>

            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 bg-shield-navy-lt/10 rounded-xl flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-shield-link" />
                </div>
                <h3 className="font-bold text-shield-text-l">For Employers</h3>
              </div>
              <p className="text-shield-text-lm text-sm leading-relaxed">
                Looking to post a job, discuss pricing or explore a custom recruitment solution? We're here to help you find the right defense talent.
              </p>
            </div>

            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 bg-shield-navy-lt/10 rounded-xl flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-shield-link" />
                </div>
                <h3 className="font-bold text-shield-text-l">For Candidates</h3>
              </div>
              <p className="text-shield-text-lm text-sm leading-relaxed">
                Need help with your application or have a question about a listing? Reach out and we'll get back to you as soon as possible.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-8">
            {submitted ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <div className="h-16 w-16 bg-green-50 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-8 w-8 text-green-500" />
                  </div>
                </div>
                <h3 className="font-heading font-bold text-xl text-shield-text-l mb-2">Message Sent</h3>
                <p className="text-shield-text-lm text-sm">We'll get back to you as soon as possible.</p>
              </div>
            ) : (
              <>
                <h3 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-6">Send a Message</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-shield-text-lm uppercase tracking-wider mb-1.5">Your Name</label>
                    <input
                      type="text"
                      maxLength={200}
                      className="w-full border-[1.5px] border-shield-border-l rounded-xl px-4 py-3 text-sm outline-none focus:border-shield-navy-lt transition-colors"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="John Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-shield-text-lm uppercase tracking-wider mb-1.5">Email Address</label>
                    <input
                      type="email"
                      className="w-full border-[1.5px] border-shield-border-l rounded-xl px-4 py-3 text-sm outline-none focus:border-shield-navy-lt transition-colors"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="john@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-shield-text-lm uppercase tracking-wider mb-1.5">Message</label>
                    <textarea
                      maxLength={5000}
                      className="w-full border-[1.5px] border-shield-border-l rounded-xl px-4 py-3 text-sm outline-none focus:border-shield-navy-lt transition-colors resize-none"
                      rows={5}
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder="How can we help you?"
                    />
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={e => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-shield-border-l text-shield-link focus:ring-shield-navy-lt cursor-pointer"
                    />
                    <span className="text-xs text-shield-text-lm leading-relaxed">
                      I agree to be contacted and accept the{' '}
                      <a href="/privacy" className="text-shield-link hover:underline">Privacy Policy</a>.
                    </span>
                  </label>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !consent}
                    className="w-full bg-shield-black hover:bg-shield-navy-lt text-white font-bold py-3 rounded-xl transition-all hover:-translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}