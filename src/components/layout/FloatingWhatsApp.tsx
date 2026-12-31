import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppQuickUrl } from '../../utils/helpers';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  return (
    <a
      href={buildWhatsAppQuickUrl(settings)}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat or order on WhatsApp"
      className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-zinc-900 hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 text-white text-xs font-medium shadow-lg transition-colors no-print"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Order</span>
    </a>
  );
}
