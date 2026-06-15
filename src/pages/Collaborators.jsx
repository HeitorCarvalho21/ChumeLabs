import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { getUserAppRole } from '@/lib/roleUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Search, UserCheck, Trash2, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TAG_OPTIONS = [
  { value: 'dev', label: 'Dev', desc: 'Ver todos os pedidos, adicionar e excluir produtos', color: 'bg-blue-600 text-white' },
  { value: 'ecommerce', label: 'E-commercer', desc: 'Somente adicionar produtos ao catálogo', color: 'bg-purple-600 text-white' },
];

export default function Collaborators() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [foundUser, setFoundUser] = useState(null);
  const [searching, setSearching] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [confirming, setConfirming] = useState(false);

  const appRole = getUserAppRole(user);

  const { data: collaborators = [] } = useQuery({
    queryKey: ['collaborators'],
    queryFn: () => base44.entities.Collaborator.list(),
    initialData: [],
    enabled: appRole === 'ceo',
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.User.update(foundUser.id, { app_role: selectedTag });
      return base44.entities.Collaborator.create({
        user_id: foundUser.id,
        email: foundUser.email,
        tag: selectedTag,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast.success('Colaborador adicionado!');
      setEmail('');
      setFoundUser(null);
      setSelectedTag('');
      setConfirming(false);
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (collab) => {
      await base44.entities.User.update(collab.user_id, { app_role: 'user' });
      return base44.entities.Collaborator.delete(collab.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast.success('Colaborador removido.');
    },
  });

  if (appRole !== 'ceo') {
    return (
      <div className="max-w-lg mx-auto px-4 text-center py-20">
        <p className="text-muted-foreground">Acesso restrito ao CEO.</p>
        <Button className="mt-4 rounded-xl" onClick={() => navigate('/')}>Voltar</Button>
      </div>
    );
  }

  const handleSearch = async () => {
    if (!email.trim()) return;
    setSearching(true);
    setFoundUser(null);
    const users = await base44.entities.User.filter({ email: email.trim() });
    setSearching(false);
    if (users.length > 0) {
      setFoundUser(users[0]);
    } else {
      toast.error('Usuário não encontrado.');
    }
  };

  const tagInfo = (tag) => TAG_OPTIONS.find(t => t.value === tag);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-5 h-5 text-primary" />
        </div>
        <h1 className="font-heading font-bold text-2xl">Colaboradores</h1>
      </div>

      {/* Add collaborator */}
      <div className="bg-card rounded-2xl border p-6 mb-6 space-y-4">
        <p className="font-medium text-sm">Adicionar colaborador</p>
        <div className="flex gap-2">
          <Input
            placeholder="E-mail do usuário"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="rounded-xl flex-1"
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={searching} className="rounded-xl">
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>

        {foundUser && (
          <div className="bg-muted/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center">
                {foundUser.avatar_url
                  ? <img src={foundUser.avatar_url} alt="" className="w-full h-full object-cover" />
                  : <span className="text-sm font-bold text-primary">{(foundUser.full_name || foundUser.email || 'U')[0].toUpperCase()}</span>
                }
              </div>
              <div>
                <p className="font-medium text-sm">{foundUser.display_name || foundUser.full_name || 'Sem nome'}</p>
                <p className="text-xs text-muted-foreground">{foundUser.email}</p>
              </div>
            </div>
            <div>
              <Label className="text-xs">Função (tag)</Label>
              <Select value={selectedTag} onValueChange={setSelectedTag}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Selecionar função" /></SelectTrigger>
                <SelectContent>
                  {TAG_OPTIONS.map(t => (
                    <SelectItem key={t.value} value={t.value}>
                      <div>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold mr-2 ${t.color}`}>{t.label}</span>
                        {t.desc}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => addMutation.mutate()}
              disabled={!selectedTag || addMutation.isPending}
              className="rounded-xl w-full"
            >
              <UserCheck className="w-4 h-4 mr-2" />
              Confirmar e Adicionar
            </Button>
          </div>
        )}
      </div>

      {/* Current collaborators */}
      <div className="space-y-3">
        <p className="font-medium text-sm text-muted-foreground">Colaboradores atuais ({collaborators.length})</p>
        {collaborators.length === 0 ? (
          <div className="text-center py-10 bg-card rounded-2xl border">
            <p className="text-sm text-muted-foreground">Nenhum colaborador adicionado ainda.</p>
          </div>
        ) : (
          collaborators.map(collab => {
            const t = tagInfo(collab.tag);
            return (
              <div key={collab.id} className="bg-card rounded-2xl border p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{collab.email}</p>
                  {t && <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${t.color}`}>{t.label}</span>}
                </div>
                <button
                  onClick={() => removeMutation.mutate(collab)}
                  className="p-2 rounded-xl hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}