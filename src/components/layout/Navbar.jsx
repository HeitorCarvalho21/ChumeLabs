import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap, Sparkles, Heart, HelpCircle, Settings, ShoppingBag } from 'lucide-react';

const navItems = [
  { label: 'Esportivos', path: '/?cat=esportivos', icon: Zap },
  { label: 'Estilosos', path: '/?cat=estilosos', icon: Sparkles },
  { label: 'Para Você', path: '/?cat=foryou', icon: Heart },
  { label: 'Ajuda', path: '/help', icon: HelpCircle },
  { label: 'Configurações', path: '/settings', icon: Settings },
  { label: 'Carrinho', path: '/cart', icon: ShoppingBag },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="fixed top-16 left-0 right-0 z-40 bg-background/60 backdrop-blur-lg border-b border-border/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
          {navItems.map((item) => {
            const currentFull = location.pathname + location.search;
            const isActive = item.path.startsWith('/?')
              ? currentFull === item.path
              : location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}