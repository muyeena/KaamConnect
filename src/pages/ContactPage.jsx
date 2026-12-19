import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import Button from '../components/common/Button';
import { submitContactMessage } from '../services/reportService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: 'General Inquiry', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.message.trim().length < 5) {
      toast.error('Please enter your name and a brief message.');
      return;
    }
    if (!isFirebaseConfigured) {
      toast.warning('Connect Firebase credentials in .env to save contact messages to Firestore.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      toast.success('Message received! Our local support desk will reach out soon.');
      setForm({ name: '', phone: '', email: '', subject: 'General Inquiry', message: '' });
    } catch (err) {
      toast.error(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-14 sm:py-16">
      <div className="kc-container">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="kc-section-title">Contact Us</h1>
          <p className="kc-section-subtitle mx-auto">
            Have a question about finding jobs, posting listings, or community partnerships? We’re
            happy to help.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              {
                icon: MapPin,
                title: 'Community Support Desk',
                body: 'Mangalore, Dakshina Kannada, Karnataka — 575001',
              },
              {
                icon: Phone,
                title: 'Helpline (Demo)',
                body: '+91 824 200 0000 (Mon–Sat, 9 AM – 6 PM)',
              },
              {
                icon: Mail,
                title: 'Email Support',
                body: 'support@kaamconnect.example',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="kc-card flex items-start gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-navy-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="kc-card p-6 sm:p-8 lg:col-span-3">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-3 font-display text-xl font-bold text-navy-900">
                  Thank you for contacting us!
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Your message has been saved securely in Firestore.
                </p>
                <div className="mt-6">
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="kc-label">Full Name *</label>
                    <input
                      type="text"
                      className="kc-input"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="kc-label">Mobile Number</label>
                    <input
                      type="tel"
                      className="kc-input"
                      placeholder="+91 98XXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="kc-label">Email (optional)</label>
                    <input
                      type="email"
                      className="kc-input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="kc-label">Topic</label>
                    <select
                      className="kc-input"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    >
                      <option>General Inquiry</option>
                      <option>Worker Account Help</option>
                      <option>Employer Job Posting</option>
                      <option>Safety & Reporting</option>
                      <option>Community Partnership</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="kc-label">Message *</label>
                  <textarea
                    className="kc-input min-h-[130px]"
                    placeholder="How can we help you?"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>

                <Button type="submit" variant="secondary" size="lg" loading={submitting}>
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
