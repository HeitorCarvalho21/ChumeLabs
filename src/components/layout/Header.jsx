import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useStore } from '@/lib/StoreContext';
import { useAuth } from '@/lib/AuthContext';

// SVG Lab Flask Icon
const LabFlaskIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 3H15V10L19.5 17.5C20.3 18.9 19.3 20.5 17.7 20.5H6.3C4.7 20.5 3.7 18.9 4.5 17.5L9 10V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M9 3H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M6 16H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="9.5" cy="17.5" r="1" fill="currentColor"/>
    <circle cx="13" cy="16" r="0.7" fill="currentColor"/>
    <circle cx="15.5" cy="18" r="0.8" fill="currentColor"/>
  </svg>
);

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { settings } = useStore();
  const { user } = useAuth();

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
    initialData: [],
  });

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length >= 2) {
      navigate(`/?search=${encodeURIComponent(val.trim())}`, { replace: true });
    } else if (val.trim().length === 0) {
      navigate('/', { replace: true });
    }
  };

  const appRole = user?.app_role || 'user';
  const isCEO = appRole === 'ceo';
  const isDev = appRole === 'dev';
  const isEcommerce = appRole === 'ecommerce';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo - text + SVG icon */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <span className="text-primary group-hover:text-primary/80 transition-colors">
              <LabFlaskIcon />
            </span>
            <span className="font-heading font-bold text-lg tracking-tight">
              Chume <span className="text-primary">Labs</span>
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar tênis..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 bg-muted/50 border-transparent focus:border-primary/30 h-10 rounded-xl"
              />
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {(isCEO || isDev || isEcommerce) && (
              <Button variant="ghost" size="icon" asChild className="rounded-xl" title="Adicionar produto">
                <Link to="/add-product">
                  <span className="text-lg font-bold text-primary">+</span>
                </Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" asChild className="rounded-xl">
              <Link to="/profile">
                <User className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="rounded-xl relative">
              <Link to="/cart">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs font-mono font-medium flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="rounded-xl">
              <Link to="/settings">
                <Settings className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}