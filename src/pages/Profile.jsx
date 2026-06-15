import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Save, Loader2, MapPin, LogOut, Package, Camera, RotateCw, X, CheckCircle2, Clock, Truck, Home, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ESTADOS, getCidades } from '@/lib/brazilData';
import { motion, AnimatePresence } from 'framer-motion';
import { getUserAppRole } from '@/lib/roleUtils';
import { Link } from 'react-router-dom';

const maskCEP = (v) => v.replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 9);
const maskNumber = (v) => v.replace(/\D/g, '').slice(0, 6);

function PhotoCropperModal({ src, onConfirm, onCancel }) {
  const [rotation, setRotation] = useState(0);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-semibold">Pré-visualizar Foto</h3>
          <button onClick={onCancel} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 flex flex-col items-center gap-4">
          <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-primary/30 bg-muted flex items-center justify-center">
            <img src={src} alt="Preview" className="w-full h-full object-cover transition-transform" style={{ transform: `rotate(${rotation}deg)` }} />
          </div>
          <Button variant="outline" size="sm" className="rounded-xl gap-2" onClick={() => setRotation(r => (r + 90) % 360)}>
            <RotateCw className="w-4 h-4" /> Girar 90°
          </Button>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <Button variant="outline" className="flex-1 rounded-xl" onClick={onCancel}>Cancelar</Button>
          <Button className="flex-1 rounded-xl" onClick={() => onConfirm(rotation)}>Confirmar Foto</Button>
        </div>
      </motion.div>
    </div>
  );
}

function OrderTracker({ order, address, onCancel }) {
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  if (order.status === 'cancelled') {
    return (
      <div className="bg-muted/50 rounded-2xl border p-5 text-center">
        <p className="text-muted-foreground text-sm">Pedido cancelado.</p>
      </div>
    );
  }

  const createdDate = new Date(order.created_date);
  const diffHours = (Date.now() - createdDate) / (1000 * 60 * 60);
  const canCancel = diffHours < 24;

  // Use stored distance_km or generate a stable fallback from order id
  const distance = order.distance_km || (() => {
    let seed = 0;
    const id = order.id || '0';
    for (let i = 0; i < id.length; i++) seed += id.charCodeAt(i);
    return (seed * 3 % 251) + 50;
  })();

  const deliveryDays = (() => {
    const id = order.id || '0';
    const seed = id.charCodeAt(2) || 3;
    return (seed % 3) + 2;
  })();

  const steps = [
    { label: 'Pedido confirmado', icon: CheckCircle2, done: true, desc: 'Seu pedido foi recebido' },
    { label: 'Em separação', icon: Package, done: true, desc: 'Centro de distribuição Sorocaba-SP' },
    { label: 'A caminho', icon: Truck, done: order.status !== 'pending', desc: `Previsão em ${deliveryDays} dias úteis` },
    { label: 'Entregue', icon: Home, done: order.status === 'delivered', desc: address || 'Endereço cadastrado' },
  ];

  const trackCode = `CL${(order.id || '').slice(0, 8).toUpperCase()}`;

  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) { toast.error('Informe o motivo'); return; }
    await onCancel(order.id, cancelReason);
    setShowCancel(false);
  };

  return (
    <div className="bg-card rounded-2xl border p-5 space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-sm">Pedido #{trackCode}</p>
          <p className="text-xs text-muted-foreground">R$ {order.total?.toFixed(2)} • {order.payment_method}</p>
        </div>
        <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-medium">
          {order.status === 'delivered' ? 'Entregue' : 'A caminho'}
        </span>
      </div>

      <div className="relative">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-3 mb-4 last:mb-0 relative">
            {i < steps.length - 1 && (
              <div className={`absolute left-3 top-6 w-0.5 h-full -bottom-2 ${step.done ? 'bg-primary' : 'bg-muted'}`} />
            )}
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${step.done ? 'bg-primary' : 'bg-muted'}`}>
              <step.icon className={`w-3 h-3 ${step.done ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
            </div>
            <div className="pt-0.5">
              <p className={`text-sm font-medium ${step.done ? 'text-foreground' : 'text-muted-foreground'}`}>{step.label}</p>
              <p className="text-xs text-muted-foreground">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-muted/50 rounded-xl p-3 text-xs text-muted-foreground">
        📍 Pacote a <strong className="text-foreground">{distance} km</strong> do destino
      </div>

      {canCancel && !showCancel && (
        <Button variant="outline" size="sm" className="rounded-xl text-destructive hover:text-destructive w-full" onClick={() => setShowCancel(true)}>
          Cancelar entrega
        </Button>
      )}
      {showCancel && (
        <div className="space-y-2">
          <Input placeholder="Motivo do cancelamento..." value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="rounded-xl text-sm" />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1 rounded-xl" onClick={() => setShowCancel(false)}>Voltar</Button>
            <Button size="sm" className="flex-1 rounded-xl bg-destructive hover:bg-destructive/90" onClick={handleConfirmCancel}>Confirmar</Button>
          </div>
        </div>
      )}
      {!canCancel && <p className="text-xs text-muted-foreground text-center">Cancelamento disponível apenas no primeiro dia.</p>}
    </div>
  );
}

export default function Profile() {
  const { user, checkUserAuth } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('profile');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoCropSrc, setPhotoCropSrc] = useState(null);
  const [photoRotation, setPhotoRotation] = useState(0);
  const fileInputRef = useRef();

  const [stateSearch, setStateSearch] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const [profile, setProfile] = useState({
    display_name: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    zip: '',
    avatar_url: '',
  });

  const { data: orders = [], refetch: refetchOrders } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => base44.entities.Order.filter({ created_by_id: user?.id }),
    enabled: !!user?.id,
    initialData: [],
    staleTime: 0,
  });

  const activeOrders = orders.filter(o => o.status !== 'cancelled');

  useEffect(() => {
    if (user) {
      setProfile({
        display_name: user.display_name || user.full_name || '',
        street: user.street || '',
        number: user.number || '',
        complement: user.complement || '',
        neighborhood: user.neighborhood || '',
        city: user.city || '',
        state: user.state || '',
        zip: user.zip || '',
        avatar_url: user.avatar_url || '',
      });
      setStateSearch(user.state || '');
      setCitySearch(user.city || '');
      setPhotoPreview(user.avatar_url || null);
    }
  }, [user]);

  // Name change rate limiting
  const getNameChanges = () => {
    const raw = localStorage.getItem(`name_changes_${user?.id}`);
    if (!raw) return [];
    return JSON.parse(raw).filter(t => Date.now() - t < 7 * 24 * 60 * 60 * 1000);
  };

  const canChangeName = (newName) => {
    if (!user || newName === (user.display_name || user.full_name || '')) return true;
    const changes = getNameChanges();
    if (changes.length >= 2) return false;
    if (changes.length > 0 && Date.now() - changes[changes.length - 1] < 10 * 60 * 1000) return false;
    return true;
  };

  const nameChangeBlocked = (() => {
    if (!user) return false;
    const currentName = user.display_name || user.full_name || '';
    if (profile.display_name === currentName) return false;
    const changes = getNameChanges();
    if (changes.length >= 2) return true;
    if (changes.length > 0 && Date.now() - changes[changes.length - 1] < 10 * 60 * 1000) return true;
    return false;
  })();

  const handleSave = async () => {
    const currentName = user?.display_name || user?.full_name || '';
    const nameChanged = profile.display_name !== currentName;
    if (nameChanged && !canChangeName(profile.display_name)) {
      toast.error('Não é possível alterar o nome agora.');
      return;
    }
    setLoading(true);
    const dataToSave = { ...profile, avatar_url: photoPreview || '' };
    await base44.auth.updateMe(dataToSave);
    if (nameChanged) {
      const changes = getNameChanges();
      changes.push(Date.now());
      localStorage.setItem(`name_changes_${user?.id}`, JSON.stringify(changes));
    }
    await checkUserAuth();
    setLoading(false);
    toast.success('Dados salvos com sucesso! ✅', { duration: 4000 });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoCropSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleCropConfirm = async (rotation) => {
    setPhotoRotation(rotation);
    const response = await fetch(photoCropSrc);
    const blob = await response.blob();
    const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setPhotoPreview(file_url);
    setProfile(p => ({ ...p, avatar_url: file_url }));
    setPhotoCropSrc(null);
    toast.success('Foto atualizada!');
  };

  const handleCancelOrder = async (orderId, reason) => {
    await base44.entities.Order.update(orderId, { status: 'cancelled' });
    await refetchOrders();
    toast.success('Pedido cancelado com sucesso.');
  };

  const filteredStates = ESTADOS.filter(e =>
    e.nome.toLowerCase().includes(stateSearch.toLowerCase()) ||
    e.sigla.toLowerCase().includes(stateSearch.toLowerCase())
  );
  const selectedStateObj = ESTADOS.find(e => e.sigla === profile.state || e.nome === profile.state);
  const cidades = selectedStateObj ? getCidades(selectedStateObj.sigla) : [];
  const filteredCities = cidades.filter(c => c.toLowerCase().includes(citySearch.toLowerCase()));
  const deliveryAddress = [profile.neighborhood, profile.city, profile.state].filter(Boolean).join(', ');

  const appRole = getUserAppRole(user);
  const isCEO = appRole === 'ceo';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      {photoCropSrc && (
        <PhotoCropperModal src={photoCropSrc} onConfirm={handleCropConfirm} onCancel={() => setPhotoCropSrc(null)} />
      )}

      <h1 className="font-heading font-bold text-2xl mb-6">Meu Perfil</h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'profile', label: 'Dados pessoais' },
          { id: 'orders', label: `Meus Pedidos${activeOrders.length > 0 ? ` (${activeOrders.length})` : ''}` },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.id ? 'bg-primary text-primary-foreground shadow' : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
        {isCEO && (
          <Link to="/collaborators" className="px-4 py-2 rounded-xl text-sm font-medium bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 transition-all flex items-center gap-1.5">
            <Users className="w-4 h-4" /> Colaboradores
          </Link>
        )}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
            <div className="bg-card rounded-2xl border p-6 sm:p-8 space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 overflow-hidden flex items-center justify-center">
                    {photoPreview
                      ? <img src={photoPreview} alt="avatar" className="w-full h-full object-cover" style={{ transform: `rotate(${photoRotation}deg)` }} />
                      : <User className="w-8 h-8 text-primary" />
                    }
                  </div>
                  <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow">
                    <Camera className="w-3 h-3 text-primary-foreground" />
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </div>
                <div>
                  <p className="font-heading font-semibold">{profile.display_name || user?.full_name || 'Usuário'}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                  {appRole !== 'user' && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold mt-1 inline-block ${
                      appRole === 'ceo' ? 'bg-amber-500 text-white' :
                      appRole === 'dev' ? 'bg-blue-600 text-white' :
                      'bg-purple-600 text-white'
                    }`}>
                      {appRole === 'ceo' ? 'CEO' : appRole === 'dev' ? 'Dev' : 'E-commerce'}
                    </span>
                  )}
                </div>
              </div>

              <hr className="border-border" />

              {/* Display Name */}
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Nome de exibição</Label>
                <Input
                  value={profile.display_name}
                  onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                  className={`rounded-xl mt-1 ${nameChangeBlocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                  placeholder="Seu nome"
                  disabled={nameChangeBlocked}
                />
                {nameChangeBlocked && (
                  <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                    ⚠️ Espere um pouco! Você não pode mudar o nome tão rápido assim, tente novamente mais tarde.
                  </p>
                )}
              </div>

              <hr className="border-border" />

              {/* Address */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Endereço de entrega</Label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Rua</Label>
                    <Input value={profile.street} onChange={(e) => setProfile({ ...profile, street: e.target.value })} className="rounded-xl mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Número</Label>
                    <Input value={profile.number} onChange={(e) => setProfile({ ...profile, number: maskNumber(e.target.value) })} className="rounded-xl mt-1 font-mono" placeholder="000" maxLength={6} />
                  </div>
                  <div>
                    <Label className="text-xs">Complemento</Label>
                    <Input value={profile.complement} onChange={(e) => setProfile({ ...profile, complement: e.target.value })} className="rounded-xl mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Bairro</Label>
                    <Input value={profile.neighborhood} onChange={(e) => setProfile({ ...profile, neighborhood: e.target.value })} className="rounded-xl mt-1" />
                  </div>

                  {/* State */}
                  <div className="relative">
                    <Label className="text-xs">Estado</Label>
                    <Input value={stateSearch} onChange={(e) => { setStateSearch(e.target.value); setShowStateDropdown(true); }} onFocus={() => setShowStateDropdown(true)} className="rounded-xl mt-1" placeholder="Buscar estado..." autoComplete="off" />
                    {showStateDropdown && filteredStates.length > 0 && (
                      <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-card border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {filteredStates.map(e => (
                          <button key={e.sigla} type="button" className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors flex items-center gap-2"
                            onClick={() => { setProfile(p => ({ ...p, state: e.sigla, city: '' })); setStateSearch(`${e.nome} (${e.sigla})`); setCitySearch(''); setShowStateDropdown(false); }}>
                            <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{e.sigla}</span>
                            {e.nome}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* City */}
                  <div className="relative">
                    <Label className="text-xs">Cidade</Label>
                    <Input value={citySearch} onChange={(e) => { setCitySearch(e.target.value); setShowCityDropdown(true); }} onFocus={() => setShowCityDropdown(true)} className="rounded-xl mt-1" placeholder={profile.state ? 'Buscar cidade...' : 'Selecione o estado primeiro'} disabled={!profile.state} autoComplete="off" />
                    {showCityDropdown && filteredCities.length > 0 && (
                      <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-card border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {filteredCities.map(c => (
                          <button key={c} type="button" className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors"
                            onClick={() => { setProfile(p => ({ ...p, city: c })); setCitySearch(c); setShowCityDropdown(false); }}>
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label className="text-xs">CEP</Label>
                    <Input value={profile.zip} onChange={(e) => setProfile({ ...profile, zip: maskCEP(e.target.value) })} className="rounded-xl mt-1 font-mono" placeholder="00000-000" maxLength={9} />
                  </div>
                </div>
              </div>

              <Button onClick={handleSave} className="w-full rounded-xl h-11" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Salvar alterações
              </Button>
            </div>

            <Button variant="outline" className="w-full mt-4 rounded-xl text-destructive hover:text-destructive" onClick={() => base44.auth.logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </motion.div>
        )}

        {tab === 'orders' && (
          <motion.div key="orders" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-16 bg-card rounded-2xl border">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium">Nenhum pedido ainda</p>
                <p className="text-sm text-muted-foreground mt-1">Seus pedidos aparecerão aqui.</p>
              </div>
            ) : (
              orders.map(order => (
                <OrderTracker key={order.id} order={order} address={deliveryAddress} onCancel={handleCancelOrder} />
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}