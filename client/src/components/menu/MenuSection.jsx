import { useState, useMemo, useEffect } from 'react';
import { Search, SlidersHorizontal, Info } from 'lucide-react';
import { MENU_CATEGORIES } from '../../data/menuData';
import { ProductCard } from './ProductCard';

export function MenuSection({
  items,
  categories = [],
  cartItems = [],
  orderingOpen = true,
  onAdd,
  onIncrement,
  onDecrement,
  onSelectProduct,
  initialCategory = 'all',
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [dietaryFilter, setDietaryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const resolvedCategories = useMemo(() => {
    if (categories.length > 0) {
      return [
        { id: 'all', label: 'All Offerings', subtitle: 'Every signature bite & sip' },
        ...categories.map((c) => ({
          id: c.id,
          label: c.name || c.label,
          subtitle: c.subtitle || c.description || '',
          image_url: c.image_url,
        })),
      ];
    }
    return MENU_CATEGORIES;
  }, [categories]);

  const quantityMap = useMemo(() => {
    const map = {};
    for (const ci of cartItems) {
      map[ci.id] = (map[ci.id] || 0) + ci.quantity;
    }
    return map;
  }, [cartItems]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (dietaryFilter !== 'all' && item.dietary !== dietaryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.name} ${item.description} ${item.subcategory || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, dietaryFilter, searchQuery]);

  const activeCatMeta = resolvedCategories.find((c) => c.id === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Search + Dietary Filter Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight/45" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search momos, pizzas, popcorn, mojito..."
            className="w-full rounded-full border border-midnight/15 bg-white py-3 pl-11 pr-4 text-sm text-midnight placeholder:text-midnight/45 shadow-sm focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="mr-1 h-4 w-4 text-midnight/50 hidden sm:block" />
          {[
            { id: 'all', label: 'All' },
            { id: 'veg', label: 'Veg Only' },
            { id: 'non-veg', label: 'Non-Veg' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDietaryFilter(opt.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                dietaryFilter === opt.id
                  ? 'bg-midnight text-champagne shadow-sm'
                  : 'border border-midnight/15 bg-white text-midnight/75 hover:border-midnight/35'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
        {resolvedCategories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                active
                  ? 'bg-emerald-brand text-white shadow-editorial'
                  : 'border border-midnight/12 bg-white/85 text-midnight/80 hover:border-emerald-brand/40 hover:bg-white'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Momo Mania Serving Callout */}
      {(selectedCategory === 'momo-mania' || selectedCategory === 'all') && (
        <div className="flex items-center gap-3 rounded-2xl border border-champagne/60 bg-champagne/20 px-4 py-3 text-xs sm:text-sm text-midnight">
          <Info className="h-4 w-4 shrink-0 text-emerald-brand" />
          <span>
            <strong className="font-semibold">Momo Mania:</strong> Each serving contains 6 pieces
            with momo chutney and ketchup.
          </span>
        </div>
      )}

      {/* Active Category Header */}
      {activeCatMeta && (
        <div className="flex items-baseline justify-between border-b border-midnight/10 pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-midnight sm:text-3xl">
              {activeCatMeta.label}
            </h2>
            <p className="text-xs text-midnight/65 sm:text-sm">{activeCatMeta.subtitle}</p>
          </div>
          <span className="font-mono text-xs text-midnight/60">
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      )}

      {/* Product Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-midnight/10 bg-white/80 p-12 text-center">
          <p className="font-display text-xl text-midnight">No matching dishes found</p>
          <p className="mt-2 text-sm text-midnight/65">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setDietaryFilter('all');
              setSearchQuery('');
            }}
            className="mt-5 rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
              <ProductCard
                key={item.id}
                item={item}
                index={idx}
                quantity={quantityMap[item.id] || 0}
                orderingOpen={orderingOpen}
                onAdd={onAdd}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onSelect={onSelectProduct}
              />
          ))}
        </div>
      )}
    </div>
  );
}
