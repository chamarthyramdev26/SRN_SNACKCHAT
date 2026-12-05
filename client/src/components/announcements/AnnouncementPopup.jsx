import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowRight, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AnnouncementPopup({ announcement, onClose }) {
  const navigate = useNavigate();

  if (!announcement) return null;

  const handleAction = () => {
    onClose();
    if (announcement.linked_url) {
      if (announcement.linked_url.startsWith('http')) {
        window.open(announcement.linked_url, '_blank', 'noopener,noreferrer');
      } else {
        navigate(announcement.linked_url);
      }
      return;
    }
    if (announcement.linked_product_id) {
      navigate(`/menu?highlight=${encodeURIComponent(announcement.linked_product_id)}`);
      return;
    }
    navigate('/menu');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[92] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-midnight/70 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-champagne/40 bg-ivory shadow-editorial-lg"
          role="dialog"
          aria-modal="true"
          aria-label={announcement.title}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-midnight/80 text-champagne hover:bg-champagne hover:text-midnight"
            aria-label="Close announcement"
          >
            <X className="h-4 w-4" />
          </button>

          {announcement.image_url && (
            <div className="relative aspect-[16/9] overflow-hidden bg-midnight">
              <img
                src={announcement.image_url}
                alt={announcement.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-midnight">
                <Sparkles className="h-3 w-3" />
                Special Announcement
              </span>
            </div>
          )}

          <div className="space-y-3 p-6">
            <h3 className="font-display text-2xl font-semibold text-midnight">
              {announcement.title}
            </h3>

            {announcement.description && (
              <p className="text-sm leading-relaxed text-midnight/75">
                {announcement.description}
              </p>
            )}

            {announcement.offer_details && (
              <div className="rounded-2xl border border-emerald-brand/25 bg-emerald-brand/10 px-4 py-2.5 text-xs font-medium text-midnight">
                {announcement.offer_details}
              </div>
            )}

            {announcement.expires_at && (
              <p className="flex items-center gap-1.5 font-mono text-[11px] text-midnight/60">
                <Calendar className="h-3.5 w-3.5 text-emerald-brand" />
                Valid until{' '}
                {new Date(announcement.expires_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-midnight/20 py-3 text-xs font-semibold uppercase tracking-wider text-midnight hover:bg-white"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleAction}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-midnight py-3 text-xs font-semibold uppercase tracking-wider text-champagne transition hover:bg-emerald-brand hover:text-white"
              >
                <span>{announcement.cta_text || 'Explore Offer'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
