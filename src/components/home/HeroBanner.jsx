import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const brandLogos = [
  { name: 'Nike', color: 'text-foreground' },
  { name: 'Adidas', color: 'text-foreground' },
  { name: 'Puma', color: 'text-foreground' },
  { name: 'New Balance', color: 'text-foreground' },
  { name: 'Asics', color: 'text-foreground' },
  { name: 'Vans', color: 'text-foreground' },
];

export default function HeroBanner() {
  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 mb-12">
      {/* Main Hero */}
      <section className="relative overflow-hidden rounded-3xl min-h-[420px] sm:min-h-[520px]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400&q=80"
            alt="Chume Labs Hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/75 to-transparent" />
        </div>
        <div className="relative px-8 sm:px-12 lg:px-16 py-16 sm:py-24 max-w-2xl flex flex-col justify-center min-h-[420px] sm:min-h-[520px]">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-accent/20 text-accent font-mono text-xs px-3 py-1 rounded-full font-semibold tracking-widest uppercase">Nova Coleção 2026</span>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
              </div>
            </div>
            <h1 className="font-heading font-black text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-4">
              Evolua<br />
              <span className="text-primary">seu estilo</span>
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg max-w-md mb-8 leading-relaxed">
              Tênis que combinam tecnologia de ponta com design exclusivo. Do treino às ruas — seja o próximo passo.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button asChild size="lg" className="rounded-xl px-7 h-13 text-base font-semibold shadow-lg shadow-primary/30">
                <Link to="/?cat=esportivos">
                  Explorar Coleção
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-xl px-7 h-13 text-base bg-background/80 backdrop-blur-sm">
                <Link to="/?cat=estilosos">Estilo Urbano</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        {/* Floating stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="absolute bottom-6 right-6 hidden sm:flex gap-3"
        >
          <div className="bg-card/90 backdrop-blur-sm rounded-2xl px-4 py-3 border border-border/50 shadow-lg">
            <p className="font-mono font-bold text-2xl text-primary">500+</p>
            <p className="text-xs text-muted-foreground">Modelos disponíveis</p>
          </div>
          <div className="bg-card/90 backdrop-blur-sm rounded-2xl px-4 py-3 border border-border/50 shadow-lg">
            <p className="font-mono font-bold text-2xl text-accent">98%</p>
            <p className="text-xs text-muted-foreground">Satisfação</p>
          </div>
        </motion.div>
      </section>

      {/* Category banners */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/?cat=esportivos">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="relative overflow-hidden rounded-2xl h-48 cursor-pointer group"
          >
            <img
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80"
              alt="Esportivos"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <span className="text-xs text-white/70 font-mono uppercase tracking-wider">Categoria</span>
              <h3 className="text-white font-heading font-bold text-xl">⚡ Esportivos</h3>
              <p className="text-white/80 text-xs mt-1">Performance máxima</p>
            </div>
          </motion.div>
        </Link>
        <Link to="/?cat=estilosos">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="relative overflow-hidden rounded-2xl h-48 cursor-pointer group"
          >
            <img
              src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80"
              alt="Estilosos"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <span className="text-xs text-white/70 font-mono uppercase tracking-wider">Categoria</span>
              <h3 className="text-white font-heading font-bold text-xl">✨ Estilosos</h3>
              <p className="text-white/80 text-xs mt-1">Estilo urbano</p>
            </div>
          </motion.div>
        </Link>
      </div>

      {/* Lifestyle banner */}
      <div className="relative overflow-hidden rounded-2xl h-52">
        <img
          src="https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1400&q=80"
          alt="Lifestyle"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-0 flex items-center px-8">
          <div>
            <p className="text-white/70 text-xs font-mono uppercase tracking-widest mb-2">Vida ativa</p>
            <h3 className="text-white font-heading font-bold text-2xl sm:text-3xl">Feito para quem<br />não para</h3>
          </div>
        </div>
      </div>

      {/* Brands strip */}
      <div className="bg-card rounded-2xl border py-5 px-6">
        <p className="text-xs text-muted-foreground text-center mb-4 uppercase tracking-widest font-mono">Marcas disponíveis</p>
        <div className="flex items-center justify-around gap-4 overflow-x-auto no-scrollbar">
          {brandLogos.map(brand => (
            <span key={brand.name} className="font-heading font-black text-sm sm:text-base text-muted-foreground/60 hover:text-foreground transition-colors whitespace-nowrap cursor-default">
              {brand.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}