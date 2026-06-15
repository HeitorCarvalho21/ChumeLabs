import React from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'Todas' },
  { value: 'esportivos', label: '⚡ Esportivos' },
  { value: 'estilosos', label: '✨ Estilosos' },
];

export default function SideFilters({
  allSizes, maxPrice,
  sizeFilter, setSizeFilter,
  priceRange, setPriceRange,
  categoryFilter, setCategoryFilter,
}) {
  const hasActiveFilters = sizeFilter || priceRange[0] > 0 || priceRange[1] < maxPrice;

  const clearAll = () => {
    setSizeFilter(null);
    setPriceRange([0, maxPrice]);
  };

  return (
    <div className="bg-card rounded-2xl border p-5 space-y-6 sticky top-32">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-sm">Filtros</h3>
        {hasActiveFilters && (
          <button onClick={clearAll} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
            <X className="w-3 h-3" /> Limpar
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Categoria</p>
        <div className="space-y-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setCategoryFilter(cat.value)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                categoryFilter === cat.value
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Tamanho</p>
        <div className="flex flex-wrap gap-1.5">
          {allSizes.map(size => (
            <button
              key={size}
              onClick={() => setSizeFilter(sizeFilter === size ? null : size)}
              className={`w-10 h-10 rounded-lg font-mono text-xs font-medium transition-all ${
                sizeFilter === size
                  ? 'bg-primary text-primary-foreground shadow'
                  : 'bg-muted hover:bg-muted/80 text-foreground'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Faixa de Preço</p>
        <div className="px-1">
          <Slider
            min={0}
            max={maxPrice}
            step={50}
            value={priceRange}
            onValueChange={setPriceRange}
            className="mb-3"
          />
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>R$ {priceRange[0]}</span>
            <span>R$ {priceRange[1]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}