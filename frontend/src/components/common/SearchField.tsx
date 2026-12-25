import { useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '@/types';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from './EmptyState';
import { useDismiss } from '@/hooks/useDismiss';
import { cn } from '@/utils/cn';

const MAX_VISIBLE_RESULTS = 5;

export interface SearchFieldProps {
  products: Product[];
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}

/**
 * Frontend search over the demo product catalogue.
 * Results link to the Inventory placeholder with the query string until
 * real product search is available in Sprint 2.
 */
export function SearchField({
  products,
  className,
  inputClassName,
  autoFocus = false,
  onNavigate,
}: SearchFieldProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const panelId = useId();

  const trimmed = query.trim();

  const results = useMemo(() => {
    if (!trimmed) return [];
    const needle = trimmed.toLowerCase();
    return products.filter((product) =>
      [product.name, product.sku, product.category].some((field) =>
        field.toLowerCase().includes(needle),
      ),
    );
  }, [products, trimmed]);

  useDismiss(
    containerRef,
    () => {
      setOpen(false);
    },
    open,
  );

  const goToInventory = (searchTerm: string) => {
    setOpen(false);
    onNavigate?.();
    navigate(`/inventory?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    if (results.length > 0) {
      goToInventory(results[0].name);
    } else {
      goToInventory(trimmed);
    }
  };

  const showPanel = open && trimmed.length > 0;
  const visibleResults = results.slice(0, MAX_VISIBLE_RESULTS);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <form role="search" onSubmit={handleSubmit}>
        <label htmlFor={`${panelId}-input`} className="sr-only">
          Search products
        </label>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle">
          <Icon name="search" className="h-4 w-4" />
        </span>
        <input
          ref={inputRef}
          id={`${panelId}-input`}
          type="search"
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Search products, SKU or category"
          className={cn(
            'h-9 w-full rounded-lg border border-line bg-canvas/70 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle transition-colors hover:border-ink-subtle/50 focus:border-primary-500 focus:bg-surface',
            inputClassName,
          )}
        />
      </form>

      {showPanel ? (
        <div
          id={panelId}
          role="region"
          aria-label="Search results"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[22rem] overflow-y-auto rounded-card border border-line bg-surface shadow-popover sm:min-w-[20rem]"
        >
          {results.length > 0 ? (
            <>
              <div className="flex items-center justify-between px-3 py-2 text-xs text-ink-muted">
                <span>Products</span>
                <span>
                  {results.length} {results.length === 1 ? 'match' : 'matches'}
                </span>
              </div>
              <ul className="border-t border-line py-1">
                {visibleResults.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => goToInventory(product.name)}
                      className="flex w-full items-start gap-3 px-3 py-2 text-left hover:bg-canvas focus-visible:bg-canvas"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                        <Icon name="package" className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">
                          {product.name}
                        </span>
                        <span className="block text-xs text-ink-muted">
                          {product.category} · {product.sku}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {results.length > MAX_VISIBLE_RESULTS ? (
                <div className="border-t border-line p-2">
                  <button
                    type="button"
                    onClick={() => goToInventory(trimmed)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50"
                  >
                    View all matching products
                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              compact
              icon="search"
              title="No products found"
              description={`Nothing matches "${trimmed}". Try a product name, category or SKU.`}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
