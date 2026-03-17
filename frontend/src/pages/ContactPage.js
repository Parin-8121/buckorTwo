import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Mail, Send } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STORE_HOURS = [
  { day: 'Monday', hours: '10 a.m. - 7 p.m.' },
  { day: 'Tuesday', hours: '10 a.m. - 7 p.m.' },
  { day: 'Wednesday', hours: '10 a.m. - 7 p.m.' },
  { day: 'Thursday', hours: '10 a.m. - 7 p.m.' },
  { day: 'Friday', hours: '10 a.m. - 7 p.m.' },
  { day: 'Saturday', hours: '9 a.m. - 6 p.m.' },
  { day: 'Sunday', hours: '10 a.m. - 5 p.m.' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSending(true);
    try {
      await axios.post(`${API}/contact`, form);
      toast.success('Message sent! We\'ll get back to you soon.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (e) {
      toast.error('Failed to send message. Please try again.');
    }
    setSending(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen" data-testid="contact-page">
      <div className="relative overflow-hidden bg-[#1E40AF]">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#DC2626]/20 rounded-full blur-[80px]" />
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16 relative z-10">
          <motion.h1
            className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-3"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            Contact & Store Info
          </motion.h1>
          <motion.p
            className="text-blue-100 text-base md:text-lg max-w-xl"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            Find us in Caledonia or send us a message. We'd love to hear from you!
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left - Info */}
          <div>
            {/* Store Details */}
            <motion.div
              className="bg-white rounded-2xl border border-slate-100 p-6 mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              data-testid="store-info-card"
            >
              <h2 className="font-heading font-bold text-xl text-[#0F172A] mb-5">Buck or Two Plus Caledonia</h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                    <MapPin size={18} className="text-[#DC2626]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Address</p>
                    <p className="text-sm text-slate-500">172 Argyle St N Unit 2/3/4<br/>Caledonia, ON N3W 2J7</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Phone size={18} className="text-[#1E40AF]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Phone</p>
                    <a href="tel:9057650269" className="text-sm text-[#1E40AF] hover:underline">(905) 765-0269</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Mail size={18} className="text-[#1E40AF]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Email</p>
                    <p className="text-sm text-slate-500">Contact us via the form below</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Store Hours */}
            <motion.div
              className="bg-white rounded-2xl border border-slate-100 p-6 mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              data-testid="store-hours-card"
            >
              <h3 className="font-heading font-semibold text-lg text-[#0F172A] mb-4 flex items-center gap-2">
                <Clock size={18} className="text-[#1E40AF]" /> Store Hours
              </h3>
              <div className="space-y-2">
                {STORE_HOURS.map(({ day, hours }) => (
                  <div
                    key={day}
                    className={`flex justify-between py-2 px-3 rounded-lg text-sm ${
                      day === today ? 'bg-blue-50 font-semibold text-[#1E40AF]' : 'text-slate-600'
                    }`}
                    data-testid={`hours-${day.toLowerCase()}`}
                  >
                    <span>{day}</span>
                    <span>{hours}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Directions */}
            <a
              href="https://www.google.com/maps/dir//172+Argyle+St+N+Unit+2%2F3%2F4,+Caledonia,+ON+N3W+2J7"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#1E40AF] text-white text-sm font-semibold rounded-full px-6 py-3 hover:bg-[#1E3A8A] transition-all"
              data-testid="get-directions-btn"
            >
              <MapPin size={16} /> Get Directions
            </a>
          </div>

          {/* Right - Map & Form */}
          <div>
            {/* Google Maps */}
            <motion.div
              className="rounded-2xl overflow-hidden border border-slate-100 mb-6 aspect-video"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              data-testid="google-map-embed"
            >
              <iframe
                title="Buck or Two Plus Caledonia Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2917.123456789!2d-79.9526!3d43.0725!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882c6d6e8f8f8f8f%3A0x1234567890abcdef!2s172%20Argyle%20St%20N%2C%20Caledonia%2C%20ON%20N3W%202J7%2C%20Canada!5e0!3m2!1sen!2sca!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </motion.div>

            {/* Contact Form */}
            <motion.div
              className="bg-white rounded-2xl border border-slate-100 p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              data-testid="contact-form"
            >
              <h3 className="font-heading font-semibold text-lg text-[#0F172A] mb-4">Send Us a Message</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                    placeholder="Your name"
                    data-testid="contact-name-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Email *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                    placeholder="your@email.com"
                    data-testid="contact-email-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                    placeholder="(905) 000-0000"
                    data-testid="contact-phone-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Message *</label>
                  <textarea
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent resize-none"
                    placeholder="How can we help you?"
                    data-testid="contact-message-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-2 bg-[#DC2626] text-white font-semibold rounded-full py-3 text-sm hover:bg-[#B91C1C] transition-all disabled:opacity-50"
                  data-testid="contact-submit-btn"
                >
                  <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
