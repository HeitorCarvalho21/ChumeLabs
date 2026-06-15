import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useStore } from '@/lib/StoreContext';
import HeroBanner from '@/components/home/HeroBanner';
import ProductCard from '@/components/products/ProductCard';
import SideFilters from '@/components/products/SideFilters';
import { Loader2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Home() {
  const { settings } = useStore();
  const location = useLocation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(location.search);
  const catFilter = urlParams.get('cat');
  const searchQuery = urlParams.get('search') || '';

  const [sizeFilter, setSizeFilter] = useState(null);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [categoryFilter, setCategoryFilter] = useState(catFilter || '');
  const [editingProduct, setEditingProduct] = useState(null);

  React.useEffect(() => {
    setCategoryFilter(catFilter || '');
  }, [catFilter]);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const handleEdit = (product) => {
    navigate(`/add-product?edit=${product.id}`);
  };

  const handleDelete = (productId) => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
  };

  const allSizes = useMemo(() => {
    const sizes = new Set();
    products.forEach(p => (p.sizes || []).forEach(s => sizes.add(s)));
    return [...sizes].sort((a, b) => a - b);
  }, [products]);

  const maxPrice = useMemo(() => {
    return Math.ceil(Math.max(...products.map(p => p.price || 0), 1000) / 100) * 100;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    if (settings.hiddenCategories?.length > 0) {
      result = result.filter(p => !settings.hiddenCategories.includes(p.category));
    }
    const activeCat = categoryFilter !== undefined ? categoryFilter : catFilter;
      if (activeCat && activeCat !== 'foryou') {
        result = result.filter(p => p.category === activeCat);
    }
    if (catFilter === 'foryou') {
      const likes = JSON.parse(localStorage.getItem('chume_likes') || '[]');
      const likedCats = [...new Set(products.filter(p => likes.includes(p.id)).map(p => p.category))];
      if (likedCats.length > 0) result = result.filter(p => likedCats.includes(p.category));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    if (settings.footSize) {
      result = result.filter(p => {
        const sizes = p.sizes || [];
        if (!sizes.includes(Number(settings.footSize))) return false;
        const stock = p.stock_by_size?.[String(settings.footSize)];
        return stock === undefined || stock > 0;
      });
    }
    if (sizeFilter) {
  result = result.filter(p => {
    const sizes = (p.sizes || []).map(Number);
    return sizes.includes(Number(sizeFilter));
      });
    }
    result = result.filter(p => {
      const price = p.price * (1 - (p.discount_percent || 0) / 100);
      return price >= priceRange[0] && price <= priceRange[1];
    });
    return result;
  }, [products, settings, catFilter, categoryFilter, searchQuery, sizeFilter, priceRange]);

  const showHero = !catFilter && !searchQuery;
  const showFilters = !!(catFilter || searchQuery);

  const pageTitle = () => {
    if (searchQuery) return `Resultados para "${searchQuery}"`;
    if (catFilter === 'foryou') return 'Para Você ❤️';
    if (catFilter === 'esportivos') return 'Tênis Esportivos';
    if (catFilter === 'estilosos') return 'Tênis Estilosos';
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {showHero && <HeroBanner />}

      {showFilters && (
        <div className="px-4 sm:px-6 lg:px-8">
          {pageTitle() && (
            <div className="mb-6">
              <h2 className="font-heading font-semibold text-xl">{pageTitle()}</h2>
              <p className="text-sm text-muted-foreground mt-1">{filteredProducts.length} produto(s)</p>
            </div>
          )}
          <div className="flex gap-6">
            {showFilters && (
              <aside className="hidden md:block w-56 shrink-0">
                <SideFilters
                  allSizes={allSizes}
                  maxPrice={maxPrice}
                  sizeFilter={sizeFilter}
                  setSizeFilter={setSizeFilter}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                />
              </aside>
            )}
            <div className="flex-1 min-w-0">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {filteredProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
              {filteredProducts.length === 0 && (
                <div className="text-center py-20">
                  <p className="text-muted-foreground text-lg">Nenhum produto encontrado</p>
                  <p className="text-sm text-muted-foreground mt-1">Tente ajustar os filtros.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

     {showHero && !catFilter && !searchQuery && (
  <div className="px-4 sm:px-6 lg:px-8 mt-16 mb-8 space-y-12">
    <div>
      <h2 className="font-heading font-semibold text-xl mb-4">⭐ Destaques</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.filter(p => p.featured).map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
    <div>
      <h2 className="font-heading font-semibold text-xl mb-4">Todos os Produtos</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.filter(p => !p.featured).map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  </div>
)}
    </div>
  );
}