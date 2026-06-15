import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Cart() {
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list()
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CartItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cartItems'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CartItem.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cartItems'] }),
  });

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartItems.length === 0 && !isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="font-heading font-bold text-2xl mb-2">Carrinho vazio</h1>
        <p className="text-muted-foreground mb-6">Adicione alguns tênis incríveis!</p>
        <Button asChild className="rounded-xl">
          <Link to="/">Explorar produtos</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6 rounded-xl">
        <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Continuar comprando</Link>
      </Button>

      <h1 className="font-heading font-bold text-2xl mb-8">Carrinho</h1>

      <div className="space-y-4 mb-8">
        <AnimatePresence>
          {cartItems.map(item => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="bg-card rounded-2xl border p-4 flex gap-4 items-center"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-muted/30 shrink-0">
                <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product_id}`} className="font-medium text-sm hover:text-primary transition-colors line-clamp-1">
                  {item.product_name}
                </Link>
                <p className="text-xs text-muted-foreground font-mono mt-1">Tam: {item.size}</p>
                <p className="font-mono font-semibold text-primary mt-1">R$ {item.price.toFixed(2)}</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="w-8 h-8 rounded-lg"
                  onClick={() => {
                    if (item.quantity <= 1) {
                      deleteMutation.mutate(item.id);
                    } else {
                      updateMutation.mutate({ id: item.id, data: { quantity: item.quantity - 1 } });
                    }
                  }}
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <span className="font-mono text-sm w-6 text-center">{item.quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="w-8 h-8 rounded-lg"
                  onClick={() => updateMutation.mutate({ id: item.id, data: { quantity: item.quantity + 1 } })}
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive shrink-0"
                onClick={() => deleteMutation.mutate(item.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="bg-card rounded-2xl border p-6 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-mono font-semibold text-xl">R$ {subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>Frete</span>
          <span className="text-accent font-medium">Grátis</span>
        </div>
        <hr className="border-border" />
        <div className="flex justify-between items-center">
          <span className="font-heading font-semibold text-lg">Total</span>
          <span className="font-mono font-bold text-2xl text-primary">R$ {subtotal.toFixed(2)}</span>
        </div>
        <Button asChild size="lg" className="w-full rounded-xl h-12">
          <Link to="/checkout">
            Finalizar Compra
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </Button>
      </div>
    </div>
  );
}