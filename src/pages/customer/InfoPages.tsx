import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppQuickUrl } from '../../utils/helpers';
import { Button, Input, Textarea } from '../../components/common/UI';

export function AboutPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-wider text-orange-600 uppercase mb-2">About {settings.name}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white leading-tight">
          Built around fresh fire, real crunch, and reliable delivery.
        </h1>
      </div>
      <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {settings.description} Every patty is smashed fresh on a screaming-hot flat-top, every pizza dough ball is cold-fermented and stone-baked, and every broast order is fried on demand so it arrives hot and crisp at your doorstep.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-1.5">Quality Sourcing</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Daily chilled beef and chicken deliveries, house-blended spice rubs, and fresh bakery brioche buns.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-1.5">Kitchen Transparency</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Live status updates from placement to rider dispatch so you always know when your meal hits the road.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-1.5">Local Hours</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Serving {settings.openingHours} – {settings.closingHours} daily from {settings.address}.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, pushToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushToast('success', 'Message saved', 'Our kitchen team will follow up via phone or WhatsApp.');
    setName('');
    setEmail('');
    setMsg('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
      <div className="md:col-span-5 space-y-5">
        <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">Contact Us</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Questions about group catering, bulk combo orders, or an active delivery? Reach us directly.
        </p>
        <div className="space-y-3 text-sm pt-2">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
            <span>{settings.address}</span>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
            <span>{settings.phone}</span>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
            <span>{settings.email}</span>
          </div>
        </div>
        <a
          href={buildWhatsAppQuickUrl(settings)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 dark:bg-orange-600 text-white text-sm font-medium hover:bg-zinc-800 dark:hover:bg-orange-700 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Chat on WhatsApp
        </a>
      </div>

      <form
        onSubmit={handleSubmit}
        className="md:col-span-7 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4"
      >
        <Input label="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Textarea label="Message" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} required />
        <Button type="submit" className="w-full">Send Message</Button>
      </form>
    </div>
  );
}

const FAQS = [
  {
    q: 'How do digital payments (Easypaisa, JazzCash, Bank Transfer) work?',
    a: 'Select your preferred digital payment method at checkout to view account details. Orders are saved as "Awaiting Payment Verification" until you share your transfer receipt via WhatsApp.',
  },
  {
    q: 'How is the delivery charge calculated?',
    a: 'Delivery charges depend on your selected neighborhood zone. Orders above our configured free delivery threshold automatically qualify for free delivery.',
  },
  {
    q: 'Where is my order and account data stored?',
    a: 'In this demo edition, all menu items, orders, cart data, customer profiles, and admin changes persist strictly in your browser LocalStorage.',
  },
  {
    q: 'Can I customize sizes, cheese, toppings, and sauces?',
    a: 'Yes! Open any dish detail page (or click Edit options in your cart) to choose sizes, extra cheese, toppings, dipping sauces, and special kitchen notes.',
  },
  {
    q: 'How can I track an existing order?',
    a: 'Visit the Track Order page and enter your unique Order ID (such as EC-10427). You can also optionally verify with the phone number used at checkout.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white mb-2">
        Frequently Asked Questions
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
        Quick answers about ordering, delivery zones, promo codes, and local demo storage.
      </p>
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {FAQS.map((item, idx) => (
          <div key={item.q} className="py-4">
            <button
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full flex items-center justify-between gap-4 text-left font-medium text-sm text-zinc-900 dark:text-white cursor-pointer"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`}
              />
            </button>
            {openIdx === idx && (
              <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { settings } = useStore();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-5">
      <h1 className="font-display text-3xl font-bold text-zinc-900 dark:text-white">
        {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      </h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
        This storefront for {settings.name} operates using client-side browser LocalStorage to store products, shopping carts, orders, demo customer profiles, reviews, and restaurant settings. No personal data is transmitted to external payment gateways or remote backend servers in this local demonstration.
      </p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {type === 'privacy'
          ? 'You can clear or export all locally stored data at any time through the Admin Settings Backup & Restore tools or by clearing your browser site storage.'
          : 'For production business deployment, real server-side authentication, encrypted databases, verified payment webhooks, and official WhatsApp Business API integration are required.'}
      </p>
    </div>
  );
}
