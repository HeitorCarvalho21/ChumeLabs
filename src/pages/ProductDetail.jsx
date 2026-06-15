import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingBag, ArrowLeft, Loader2, Heart, Zap, Sparkles } from 'lucide-react';
import StarRating from '@/components/products/StarRating';
import ProductCard from '@/components/products/ProductCard';
import ReviewSection from '@/components/products/ReviewSection';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { canDeleteProduct } from '@/lib/roleUtils';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [liked, setLiked] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const products = await base44.entities.Product.filter({ id });
      return products[0];
    },
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: [],
  });

  // Load liked from localStorage
  useEffect(() => {
    const likes = JSON.parse(localStorage.getItem('chume_likes') || '[]');
    setLiked(likes.includes(id));
  }, [id]);

  const toggleLike = () => {
    const likes = JSON.parse(localStorage.getItem('chume_likes') || '[]');
    let newLikes;
    if (liked) {
      newLikes = likes.filter(l => l !== id);
      toast('Removido dos favoritos');
    } else {
      newLikes = [...likes, id];
      toast.success('Adicionado aos favoritos! ❤️');
    }
    localStorage.setItem('chume_likes', JSON.stringify(newLikes));
    setLiked(!liked);
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      toast.error('Selecione um tamanho primeiro');
      return;
    }
    const discountedPrice = product.price * (1 - (product.discount_percent || 0) / 100);
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      price: Math.round(discountedPrice * 100) / 100,
      size: selectedSize,
      quantity: 1,
    });
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    toast.success('Adicionado ao carrinho! 🛒', {
      duration: 8000,
      action: {
        label: 'Ver carrinho',
        onClick: () => { window.location.href = '/cart'; },
      },
    });
  };

  const handleBuyNow = async () => {
    if (!selectedSize) {
      toast.error('Selecione um tamanho primeiro');
      return;
    }
    const discountedPrice = product.price * (1 - (product.discount_percent || 0) / 100);
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      price: Math.round(discountedPrice * 100) / 100,
      size: selectedSize,
      quantity: 1,
    });
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    navigate('/checkout');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 max-w-7xl mx-auto px-4">
        <p className="text-lg text-muted-foreground">Produto não encontrado</p>
        <Button asChild variant="outline" className="mt-4 rounded-xl">
          <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Link>
        </Button>
      </div>
    );
  }

  const discountedPrice = product.price * (1 - (product.discount_percent || 0) / 100);
  const images = [product.image_url, ...(product.gallery || [])].filter(Boolean);
  const fitLabels = { true_to_size: 'Tamanho fiel', runs_small: 'Calça pequeno', runs_large: 'Calça grande' };

  const likes = JSON.parse(localStorage.getItem('chume_likes') || '[]');
  const likedProducts = allProducts.filter(p => likes.includes(p.id) && p.category === product.category && p.id !== id);
  const forYouProducts = likedProducts.length > 0
    ? likedProducts.slice(0, 4)
    : allProducts.filter(p => p.category === product.category && p.id !== id).slice(0, 4);

  const CategoryIcon = product.category === 'esportivos' ? Zap : Sparkles;
  const categoryLabel = product.category === 'esportivos' ? 'Esportivo' : 'Estiloso';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6 rounded-xl">
        <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <motion.div
            key={selectedImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square bg-muted/30 rounded-2xl overflow-hidden"
          >
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === i ? 'border-primary shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:sticky lg:top-32 lg:self-start space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className="bg-muted text-foreground border-0 text-xs flex items-center gap-1">
                  <CategoryIcon className="w-3 h-3" />
                  {categoryLabel}
                </Badge>
                {product.featured && (
                  <Badge className="bg-amber-400/20 text-amber-700 border-0 text-xs">⭐ Destaque</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider mb-1">
                {product.brand}
              </p>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl">{product.name}</h1>
            </div>
            {/* Like button */}
            <button
              onClick={toggleLike}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                liked ? 'bg-red-500 text-white shadow-md' : 'bg-muted text-muted-foreground hover:bg-red-50 hover:text-red-500'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} />
            <span className="text-sm text-muted-foreground font-mono">
              ({product.review_count || 0} avaliações)
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-mono font-bold text-3xl text-primary">
              R$ {discountedPrice.toFixed(2)}
            </span>
            {product.discount_percent > 0 && (
              <>
                <span className="font-mono text-lg text-muted-foreground line-through">
                  R$ {product.price.toFixed(2)}
                </span>
                <Badge className="bg-accent text-accent-foreground font-mono">
                  -{product.discount_percent}%
                </Badge>
              </>
            )}
          </div>

          {product.fit_score && (
            <div className="bg-muted/50 rounded-xl px-4 py-3">
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">
                Chume Labs Fit Score
              </p>
              <p className="text-sm font-medium">{fitLabels[product.fit_score] || product.fit_score}</p>
            </div>
          )}

          {product.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          {/* Sizes with stock */}
          <div>
            <p className="text-sm font-medium mb-3">Tamanho</p>
            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).map(size => {
                const stock = product.stock_by_size?.[String(size)];
                const outOfStock = stock === 0;
                return (
                  <div key={size} className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => !outOfStock && setSelectedSize(size)}
                      disabled={outOfStock}
                      className={`w-12 h-12 rounded-xl font-mono text-sm font-medium transition-all relative ${
                        outOfStock
                          ? 'bg-muted/40 text-muted-foreground/40 cursor-not-allowed line-through'
                          : selectedSize === size
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-muted hover:bg-muted/80 text-foreground'
                      }`}
                    >
                      {size}
                    </button>
                    {stock !== undefined && stock > 0 && (
                      <span className="text-xs text-muted-foreground font-mono">{stock}p</span>
                    )}
                    {outOfStock && <span className="text-xs text-red-400">Esgot.</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button onClick={handleAddToCart} size="lg" className="flex-1 rounded-xl h-12">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Adicionar ao Carrinho
            </Button>
            <Button onClick={handleBuyNow} size="lg" variant="outline" className="rounded-xl h-12">
              Comprar Agora
            </Button>
          </div>
        </div>
      </div>

      <ReviewSection productId={id} />

      {/* Para Você / Similar Products */}
      {forYouProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-heading font-semibold text-xl mb-2">Para Você</h2>
          <p className="text-sm text-muted-foreground mb-6">
            {likedProducts.length > 0 ? 'Baseado nos seus favoritos ❤️' : 'Produtos similares que você pode gostar'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {forYouProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}