import React from 'react';
import { useStore } from '@/lib/StoreContext';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Moon, Eye, Ruler } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings } = useStore();

  const toggleCategory = (category) => {
    const hidden = settings.hiddenCategories || [];
    if (hidden.includes(category)) {
      updateSettings({ hiddenCategories: hidden.filter(c => c !== category) });
    } else {
      updateSettings({ hiddenCategories: [...hidden, category] });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="font-heading font-bold text-2xl mb-8">Configurações</h1>

      <div className="space-y-6">
        {/* Dark Mode */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Moon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">Tema Escuro</p>
                <p className="text-xs text-muted-foreground">Ativar modo escuro globalmente</p>
              </div>
            </div>
            <Switch
              checked={settings.darkMode}
              onCheckedChange={(checked) => updateSettings({ darkMode: checked })}
            />
          </div>
        </div>

        {/* Hidden Categories */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Eye className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">Categorias Visíveis</p>
              <p className="text-xs text-muted-foreground">Oculte categorias que não lhe interessam</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { id: 'esportivos', label: 'Tênis Esportivos' },
              { id: 'estilosos', label: 'Tênis Estilosos' },
            ].map(cat => (
              <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={!(settings.hiddenCategories || []).includes(cat.id)}
                  onCheckedChange={() => toggleCategory(cat.id)}
                />
                <span className="text-sm">{cat.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Foot Size */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Ruler className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">Tamanho do Pé</p>
              <p className="text-xs text-muted-foreground">Filtrar produtos pelo seu tamanho</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={34}
              max={46}
              value={settings.footSize || ''}
              onChange={(e) => updateSettings({ footSize: e.target.value ? Number(e.target.value) : null })}
              placeholder="Ex: 42"
              className="rounded-xl w-32 font-mono"
            />
            {settings.footSize && (
              <button
                onClick={() => updateSettings({ footSize: null })}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}