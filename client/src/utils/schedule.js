export const DEFAULT_STORE_CONFIG = {
  contact_phone: '7032593577',
  ordering_enabled: true,
  order_start_time: '16:00',
  advance_order_deadline: '15:30',
  ordering_close_time: '22:30',
  delivery_window_start: '17:00',
  delivery_window_end: '18:00',
};

export function parseTimeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string') return null;
  const m = hhmm.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatTime12h(hhmm) {
  const mins = parseTimeToMinutes(hhmm);
  if (mins === null) return hhmm || '';
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDeliveryWindow(startHHMM, endHHMM) {
  const s = formatTime12h(startHHMM);
  const e = formatTime12h(endHHMM);
  if (!s || !e) return '';
  return `${s} – ${e}`;
}

export function getISTMinutes(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  return hour * 60 + minute;
}

export function isWithinWindow(nowMin, startMin, endMin) {
  if (startMin === null || endMin === null) return true;
  if (startMin === endMin) return true;
  if (startMin < endMin) return nowMin >= startMin && nowMin < endMin;
  return nowMin >= startMin || nowMin < endMin;
}

export function evaluateClientSchedule(rawConfig = {}, serverOffsetMs = 0) {
  const cfg = { ...DEFAULT_STORE_CONFIG, ...(rawConfig || {}) };
  const syncedNow = new Date(Date.now() + serverOffsetMs);
  const nowMin = getISTMinutes(syncedNow);

  const startMin = parseTimeToMinutes(cfg.order_start_time);
  const closeMin = parseTimeToMinutes(cfg.ordering_close_time);
  const deadlineMin = parseTimeToMinutes(cfg.advance_order_deadline);

  const startLabel = formatTime12h(cfg.order_start_time);
  const deadlineLabel = formatTime12h(cfg.advance_order_deadline);
  const closeLabel = formatTime12h(cfg.ordering_close_time);
  const deliveryStartLabel = formatTime12h(cfg.delivery_window_start);
  const deliveryEndLabel = formatTime12h(cfg.delivery_window_end);
  const deliveryWindow = formatDeliveryWindow(
    cfg.delivery_window_start,
    cfg.delivery_window_end
  );

  let isOpen = false;
  let state = 'CLOSED_BY_OWNER';
  let statusBanner = 'Ordering is currently closed.';
  let deadlinePassed = false;
  let deadlineMessage = '';

  if (!cfg.ordering_enabled) {
    isOpen = false;
    state = 'CLOSED_BY_OWNER';
    statusBanner = `Ordering is currently closed. Call ${cfg.contact_phone} for assistance.`;
  } else if (!isWithinWindow(nowMin, startMin, closeMin)) {
    isOpen = false;
    state = 'BEFORE_OPEN';
    statusBanner = `Ordering has not started yet. Ordering begins at ${startLabel} IST.`;
  } else {
    isOpen = true;
    state = 'OPEN';
    statusBanner = `ORDERING OPEN • Accepting orders until ${closeLabel} IST.`;

    if (deadlineMin !== null) {
      const deadlineIsAfterStart =
        startMin !== null && closeMin !== null && isWithinWindow(deadlineMin, startMin, closeMin);
      const beforeDeadline = isWithinWindow(nowMin, startMin, deadlineMin);
      if (deadlineIsAfterStart && beforeDeadline) {
        deadlinePassed = false;
        deadlineMessage = `Place your order before ${deadlineLabel} IST.`;
      } else {
        deadlinePassed = true;
        deadlineMessage = `Advance-order deadline (${deadlineLabel} IST) has passed.`;
      }
    }
  }

  return {
    isOpen,
    state,
    statusBanner,
    deadlinePassed,
    deadlineMessage,
    startLabel,
    deadlineLabel,
    closeLabel,
    deliveryWindow,
    deliveryStartLabel,
    deliveryEndLabel,
    contactPhone: cfg.contact_phone,
    config: cfg,
  };
}
