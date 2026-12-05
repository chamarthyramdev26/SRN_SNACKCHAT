import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Loader2, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

function StarRow({ label, value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-medium text-midnight/80">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hover || value);
          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              onClick={() => onChange(star)}
              className="p-0.5 transition-transform hover:scale-110"
              aria-label={`${label}: ${star} stars`}
            >
              <Star
                className={`h-5 w-5 transition-colors ${
                  active ? 'fill-champagne text-midnight' : 'text-midnight/20'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FeedbackModal({ isOpen, orderId, onClose }) {
  const [rating, setRating] = useState(0);
  const [foodQualityRating, setFoodQualityRating] = useState(0);
  const [orderingExperienceRating, setOrderingExperienceRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please select an overall star rating.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.submitFeedback({
        orderId,
        rating,
        foodQualityRating: foodQualityRating || undefined,
        orderingExperienceRating: orderingExperienceRating || undefined,
        review: review.trim() || undefined,
      });
      setDone(true);
    } catch (err) {
      setError(err?.message || 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && orderId && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-midnight/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-champagne/40 bg-ivory shadow-editorial-lg"
            role="dialog"
            aria-modal="true"
            aria-label="Order feedback"
          >
            <div className="flex items-center justify-between bg-midnight px-6 py-4 text-ivory">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-champagne" />
                <h3 className="font-display text-xl font-semibold">Share Your Vibe</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne/25 text-champagne hover:bg-champagne hover:text-midnight"
                aria-label="Close feedback"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {done ? (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-brand" />
                  <h4 className="font-display text-2xl font-semibold text-midnight">
                    Thank You!
                  </h4>
                  <p className="text-xs text-midnight/70">
                    Your feedback for <span className="font-mono font-semibold">{orderId}</span>{' '}
                    has been saved.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 rounded-full bg-midnight px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-xs text-midnight/70">
                    How was your experience for order{' '}
                    <span className="font-mono font-semibold text-midnight">{orderId}</span>?
                  </p>

                  <div className="space-y-3 rounded-2xl border border-midnight/10 bg-white p-4">
                    <StarRow
                      label="Overall Rating"
                      value={rating}
                      onChange={setRating}
                    />
                    <StarRow
                      label="Food Quality"
                      value={foodQualityRating}
                      onChange={setFoodQualityRating}
                    />
                    <StarRow
                      label="Ordering Experience"
                      value={orderingExperienceRating}
                      onChange={setOrderingExperienceRating}
                    />
                  </div>

                  <textarea
                    rows={3}
                    maxLength={500}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Optional written comments..."
                    className="w-full rounded-2xl border border-midnight/15 bg-white px-4 py-3 text-xs text-midnight placeholder:text-midnight/45 focus:border-emerald-brand focus:outline-none"
                  />

                  {error && <p className="text-xs text-red-600">{error}</p>}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 rounded-full border border-midnight/20 py-3 text-xs font-semibold uppercase tracking-wider text-midnight hover:bg-white"
                    >
                      Skip
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-brand py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-midnight disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        'Submit Feedback'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
