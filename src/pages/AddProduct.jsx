import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { canAddProduct } from '@/lib/roleUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, X, Plus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

const BRANDS = ['Nike', 'Adidas', 'Puma', 'New Balance', 'Asics', 'Vans', 'Converse', 'Purestep'];
const ALL_SIZES = [34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];

const emptyForm = {
  name: '', brand: '', category: '', price: '', discount_percent: '',
  description: '', fit_score: '', featured: false,
  image_url: '', gallery: [], sizes: [], stock_by_size: {}, tags: '',
};

export default function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const isEditing = !!editId;

  useEffect(() => {
    if (editId) {
      base44.entities.Product.get(editId).then(product => {
        setForm({
          name: product.name || '',
          brand: product.brand || '',
          category: product.category || '',
          price: product.price?.toString() || '',
          discount_percent: product.discount_percent?.toString() || '',
          description: product.description || '',
          fit_score: product.fit_score || '',
          featured: product.featured || false,
          image_url: product.image_url || '',
          gallery: product.gallery || [],
          sizes: product.sizes || [],
          stock_by_size: product.stock_by_size || {},
          tags: (product.tags || []).join(', '),
        });
      }).catch(() => toast.error('Erro ao carregar produto'));
    }
  }, [editId]);

  if (!canAddProduct(user)) {
    return (
      <div className="max-w-lg mx-auto px-4 text-center py-20">
        <p className="text-muted-foreground">Você não tem permissão para acessar esta página.</p>
        <Button className="mt-4 rounded-xl" onClick={() => navigate('/')}>Voltar</Button>
      </div>
    );
  }

  const toggleSize = (size) => {
    const current = form.sizes;
    const stock = { ...form.stock_by_size };
    if (current.includes(size)) {
      const next = current.filter(s => s !== size);
      delete stock[String(size)];
      setForm(f => ({ ...f, sizes: next, stock_by_size: stock }));
    } else {
      stock[String(size)] = stock[String(size)] ?? 5;
      setForm(f => ({ ...f, sizes: [...current, size].sort((a, b) => a - b), stock_by_size: stock }));
    }
  };

  const updateStock = (size, val) => {
    setForm(f => ({ ...f, stock_by_size: { ...f.stock_by_size, [String(size)]: Number(val) } }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const urls = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        urls.push(file_url);
      }
      setForm(f => {
        if (!f.image_url) return { ...f, image_url: urls[0], gallery: urls.slice(1) };
        return { ...f, gallery: [...f.gallery, ...urls] };
      });
      toast.success(`${urls.length} foto(s) adicionada(s)`);
    } catch {
      toast.error('Erro ao fazer upload da imagem');
    }
    setUploadingImages(false);
  };

  const removeImage = (idx) => {
    const all = [form.image_url, ...form.gallery].filter(Boolean);
    all.splice(idx, 1);
    setForm(f => ({ ...f, image_url: all[0] || '', gallery: all.slice(1) }));
  };

  const allImages = [form.image_url, ...form.gallery].filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.brand || !form.category || !form.price) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setLoading(true);
    const payload = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      price: Number(form.price),
      discount_percent: form.discount_percent ? Number(form.discount_percent) : 0,
      description: form.description,
      fit_score: form.fit_score || '',
      featured: form.featured,
      image_url: form.image_url,
      gallery: form.gallery,
      sizes: form.sizes,
      stock_by_size: form.stock_by_size,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    try {
      if (isEditing) {
        await base44.entities.Product.update(editId, payload);
        toast.success('Produto atualizado!');
      } else {
        await base44.entities.Product.create({ ...payload, rating: 5, review_count: 0 });
        toast.success('Produto adicionado!');
      }
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/');
    } catch {
      toast.error('Erro ao salvar produto');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="font-heading font-bold text-2xl mb-8">
        {isEditing ? 'Editar Produto' : 'Adicionar Produto'}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Images */}
        <div className="bg-card rounded-2xl border p-6 space-y-4">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Fotos do Produto</Label>
          <div className="flex flex-wrap gap-3">
            {allImages.map((url, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center">
                  <X className="w-3 h-3 text-white" />
                </button>
                {idx === 0 && <span className="absolute bottom-0 left-0 right-0 text-center text-xs bg-primary/80 text-white py-0.5">Principal</span>}
              </div>
            ))}
            <label className="w-24 h-24 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
              {uploadingImages ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : <Plus className="w-6 h-6 text-muted-foreground" />}
              <span className="text-xs text-muted-foreground mt-1">Adicionar</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          {isEditing && form.image_url && (
            <div>
              <Label className="text-xs">Ou cole uma URL de imagem:</Label>
              <Input
                value={form.image_url}
                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                className="rounded-xl mt-1 font-mono text-xs"
                placeholder="https://..."
              />
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-2xl border p-6 space-y-4">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Informações Básicas</Label>
          <div>
            <Label className="text-xs">Nome *</Label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="rounded-xl mt-1" placeholder="Ex: Air Max 90" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Marca *</Label>
              <Select value={form.brand} onValueChange={v => setForm(f => ({ ...f, brand: v }))}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Categoria *</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="esportivos">Esportivo</SelectItem>
                  <SelectItem value="estilosos">Estiloso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Preço (R$) *</Label>
              <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="rounded-xl mt-1 font-mono" placeholder="299.90" />
            </div>
            <div>
              <Label className="text-xs">Desconto (%)</Label>
              <Input type="number" value={form.discount_percent} onChange={e => setForm(f => ({ ...f, discount_percent: e.target.value }))} className="rounded-xl mt-1 font-mono" placeholder="0" min="0" max="100" />
            </div>
          </div>
          <div>
            <Label className="text-xs">Descrição</Label>
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="rounded-xl mt-1 resize-none" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Fit Score</Label>
              <Select value={form.fit_score} onValueChange={v => setForm(f => ({ ...f, fit_score: v }))}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true_to_size">Tamanho fiel</SelectItem>
                  <SelectItem value="runs_small">Calça pequeno</SelectItem>
                  <SelectItem value="runs_large">Calça grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Tags (separadas por vírgula)</Label>
              <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} className="rounded-xl mt-1" placeholder="corrida, casual, leve" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="rounded" />
            <Label htmlFor="featured" className="text-sm cursor-pointer">Produto em destaque</Label>
          </div>
        </div>

        {/* Sizes & Stock */}
        <div className="bg-card rounded-2xl border p-6 space-y-4">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Tamanhos e Estoque</Label>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map(size => (
              <button key={size} type="button" onClick={() => toggleSize(size)}
                className={`w-12 h-10 rounded-xl font-mono text-sm font-medium transition-all ${form.sizes.includes(size) ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                {size}
              </button>
            ))}
          </div>
          {form.sizes.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Defina o estoque por tamanho:</p>
              {form.sizes.map(size => (
                <div key={size} className="flex items-center gap-3">
                  <span className="w-10 text-sm font-mono font-medium text-center">{size}</span>
                  <Input type="number" value={form.stock_by_size[String(size)] ?? 5} onChange={e => updateStock(size, e.target.value)} className="rounded-xl w-24 font-mono" min="0" />
                  <span className="text-xs text-muted-foreground">pares</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" size="lg" className="rounded-xl h-12 flex-1" onClick={() => navigate('/')}>
            Cancelar
          </Button>
          <Button type="submit" size="lg" className="rounded-xl h-12 flex-1" disabled={loading}>
            {loading && <Loader2 className="w-5 h-5 animate-spin mr-2" />}
            {isEditing ? 'Salvar Alterações' : 'Publicar Produto'}
          </Button>
        </div>
      </form>
    </div>
  );
}