import { useSearchParams } from 'react-router-dom';
import { MenuSection } from '../components/menu/MenuSection';

export function MenuPage({
  menuItems = [],
  categories = [],
  cartItems = [],
  onAdd,
  onIncrement,
  onDecrement,
  onSelectProduct,
}) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  return (
    <div className="bg-editorial-canvas min-h-screen">
      <section className="mx-auto max-w-7xl px-4 pt-28 pb-24 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
            SNACKCHAT ~SRN • VIT-AP Main Gate
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-midnight sm:text-5xl">
            The Complete Menu
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-midnight/75 sm:text-base">
            Freshly prepared to order. Choose your favourites, place your order without
            any login or advance payment, and pay at collection.
          </p>
        </div>

        <MenuSection
          items={menuItems}
          categories={categories}
          cartItems={cartItems}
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
