import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '../../lib/site';

export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink('Hello Boatmech, I would like to make an enquiry.')}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-transform hover:scale-105"
      aria-label="Chat with Boatmech on WhatsApp"
    >
      <MessageCircle className="h-5 w-5 fill-white/20" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
