import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, ChevronDown, ChevronUp, Zap, Sparkles, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { canEditProduct, canDeleteProduct } from '@/lib/roleUtils';

const showCartToast = () => {
  toast.success('Adicionado ao carrinho! 🛒', {
    duration: 8000,
    action: {
      label: 'Ver carrinho',
      onClick: () => { window.location.href = '/cart'; },
    },
  });
};

export default function ProductCard({ product, onEdit, onDelete }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [showBuySizePicker, setShowBuySizePicker] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [buySelectedSizes, setBuySelectedSizes] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const discountedPrice = product.price * (1 - (product.discount_percent || 0) / 100);

  const canEdit = canEditProduct(user, product);
  const canDelete = canDeleteProduct(user);
  const showDots = canEdit || canDelete;

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
  });

  const addToCart = async (size) => {
    const sz = size || product.sizes?.[Math.floor((product.sizes?.length || 1) / 2)] || 40;
    const existing = cartItems.find(item => item.product_id === product.id && item.size === sz);
    if (existing) {
      toast.error('Esse produto já está no seu carrinho!');
      setShowSizePicker(false);
      setSelectedSize(null);
      return;
    }
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      price: Math.round(discountedPrice * 100) / 100,
      size: sz,
      quantity: 1,
    });
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    showCartToast();
    setShowSizePicker(false);
    setSelectedSize(null);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.sizes && product.sizes.length > 0) {
      setShowSizePicker(prev => !prev);
      setShowBuySizePicker(false);
    } else {
      addToCart(null);
    }
  };

  const toggleBuySize = (size) => {
    setBuySelectedSizes(prev =>
      prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    );
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.sizes && product.sizes.length > 0) {
      setShowBuySizePicker(true);
      setShowSizePicker(false);
      setBuySelectedSizes([]);
    } else {
      base44.entities.CartItem.create({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        price: Math.round(discountedPrice * 100) / 100,
        size: 40,
        quantity: 1,
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['cartItems'] });
        navigate('/checkout');
      });
    }
  };

  const handleConfirmBuy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (buySelectedSizes.length === 0) return;
    for (const sz of buySelectedSizes) {
      const existing = cartItems.find(item => item.product_id === product.id && item.size === sz);
      if (existing) {
        await base44.entities.CartItem.update(existing.id, { quantity: existing.quantity + 1 });
      } else {
        await base44.entities.CartItem.create({
          product_id: product.id,
          product_name: product.name,
          product_image: product.image_url,
          price: Math.round(discountedPrice * 100) / 100,
          size: sz,
          quantity: 1,
        });
      }
    }
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    setShowBuySizePicker(false);
    setBuySelectedSizes([]);
    navigate('/checkout');
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    if (!confirm(`Remover "${product.name}"? Ele será removido do carrinho de todos os usuários.`)) return;
    try {
      // Remove do carrinho de todos os usuários
      await fetch(`/api/entities/CartItem/byProduct/${product.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('chume_token')}` },
      });
      await base44.entities.Product.delete(product.id);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
      toast.success('Produto removido!');
      if (onDelete) onDelete(product.id);
    } catch (err) {
      toast.error('Erro ao remover produto');
    }
  };

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    if (onEdit) onEdit(product);
  };

  const categoryLabel = product.category === 'esportivos' ? 'Esportivo' : 'Estiloso';
  const CategoryIcon = product.category === 'esportivos' ? Zap : Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="relative"
    >

      {/* Menu 3 pontinhos */}
      {showDots && (
        <div className="absolute top-2 right-2 z-30" ref={menuRef}>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowMenu(prev => !prev); }}
            className="w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background shadow-sm"
          >
            <MoreVertical className="w-4 h-4 text-foreground" />
          </button>
          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                transition={{ duration: 0.1 }}
                className="absolute right-0 mt-1 w-40 bg-popover border border-border rounded-xl shadow-lg overflow-hidden"
              >
                {canEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-muted transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-blue-500" />
                    Personalizar
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-muted transition-colors text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                    Apagar
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <Link to={`/product/${product.id}`} className="group block">
        <div className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
          <div className="relative aspect-square bg-muted/30 overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3 flex gap-1 flex-wrap">
              <Badge className="bg-background/80 backdrop-blur-sm text-foreground border-0 text-xs font-medium flex items-center gap-1 px-2 py-0.5">
                <CategoryIcon className="w-3 h-3" />
                {categoryLabel}
              </Badge>
              {product.discount_percent > 0 && (
                <Badge className="bg-accent text-accent-foreground font-mono text-xs px-2 py-0.5">
                  -{product.discount_percent}%
                </Badge>
              )}
            </div>
          </div>

          <div className="p-4 space-y-2">
           <div className="flex items-center gap-2">
  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.brand}</p>
  {product.featured && (
    <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">
      ⭐ Destaque
                </span>
              )}
            </div>
            <h3 className="font-heading font-semibold text-sm leading-tight line-clamp-2">{product.name}</h3>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
              ))}
              <span className="text-xs text-muted-foreground font-mono ml-1">({product.review_count || 0})</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-semibold text-lg text-primary">R$ {discountedPrice.toFixed(2)}</span>
              {product.discount_percent > 0 && (
                <span className="font-mono text-xs text-muted-foreground line-through">R$ {product.price.toFixed(2)}</span>
              )}
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" className="flex-1 rounded-xl h-9 text-xs font-medium" onClick={handleAddToCart}>
                <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                Adicionar
                {product.sizes?.length > 0 && (showSizePicker ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />)}
              </Button>
              <Button size="sm" variant="outline" className="rounded-xl h-9 text-xs font-medium" onClick={handleBuyNow}>
                Comprar
              </Button>
            </div>

            <AnimatePresence>
              {showSizePicker && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" onClick={(e) => e.preventDefault()}>
                  <p className="text-xs text-muted-foreground mb-2">Selecione o tamanho:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(product.sizes || []).map(size => (
                      <button key={size} onClick={(e) => { e.preventDefault(); e.stopPropagation(); addToCart(size); }} className="w-9 h-9 rounded-lg font-mono text-xs font-medium bg-muted hover:bg-primary hover:text-primary-foreground transition-all">
                        {size}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showBuySizePicker && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" onClick={(e) => e.preventDefault()}>
                  <div className="bg-muted/50 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium">Qual tamanho deseja selecionar?</p>
                      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowBuySizePicker(false); setBuySelectedSizes([]); }} className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(product.sizes || []).map(size => (
                        <button key={size} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleBuySize(size); }} className={`w-9 h-9 rounded-lg font-mono text-xs font-medium transition-all ${buySelectedSizes.includes(size) ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-primary/20'}`}>
                          {size}
                        </button>
                      ))}
                    </div>
                    {buySelectedSizes.length > 0 && (
                      <Button size="sm" className="w-full rounded-xl text-xs" onClick={handleConfirmBuy}>
                        Comprar {buySelectedSizes.length} par{buySelectedSizes.length > 1 ? 'es' : ''}
                      </Button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}