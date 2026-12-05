import { useSearchParams } from 'react-router-dom';
import { Truck, Clock } from 'lucide-react';
import { MenuSection } from '../components/menu/MenuSection';

export function MenuPage({
  menuItems = [],
  categories = [],
  schedule = {},
  cartItems = [],
  onAdd,
  onIncrement,
  onDecrement,
  onSelectProduct,
}) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const orderingOpen = schedule?.isOpen !== false;

  return (
    <div className="bg-editorial-canvas min-h-screen">
      <section className="mx-auto max-w-7xl px-4 pt-28 pb-24 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              SNACKCHAT ~SRN • VIT-AP Main Gate
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-midnight sm:text-5xl">
              The Complete Menu
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-midnight/75 sm:text-base">
              Freshly prepared to order. No login or advance payment required — pay at
              collection.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 text-xs">
            <span className="inline-flex items-center gap-2 rounded-full border border-midnight/15 bg-white px-4 py-2 font-medium text-midnight shadow-sm">
              <Clock className="h-3.5 w-3.5 text-emerald-brand" />
              <span>{schedule.statusBanner || 'ORDERING OPEN'}</span>
            </span>
            {schedule.deliveryWindow && (
              <span className="inline-flex items-center gap-2 rounded-full bg-midnight px-4 py-2 font-mono text-champagne shadow-sm">
                <Truck className="h-3.5 w-3.5" />
                <span>Delivery: {schedule.deliveryWindow}</span>
              </span>
            )}
          </div>
        </div>

        <MenuSection
          items={menuItems}
          categories={categories}
          cartItems={cartItems}
          orderingOpen={orderingOpen}
          onAdd={onAdd}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          onSelectProduct={onSelectProduct}
          initialCategory={initialCategory}
        />
      </section>
    </div>
  );
}
