import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { canDeleteAnyReview, getRoleTag, getUserAppRole } from '@/lib/roleUtils';
import StarRating from './StarRating';
import { Trash2, Pencil, MessageSquare, ChevronDown, ChevronUp, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Fake reviews seeded per product
const FAKE_REVIEWS = [
  { id: 'f1', user_name: 'Lucas Fernandes', user_avatar: 'https://i.pravatar.cc/80?img=11', rating: 5, comment: 'Produto incrível! Chegou bem antes do prazo e a qualidade surpreendeu. Super recomendo!' },
  { id: 'f2', user_name: 'Mariana Costa', user_avatar: 'https://i.pravatar.cc/80?img=5', rating: 4, comment: 'Muito confortável, uso para corrida todo dia. Só achei que o cadarço poderia ser melhor.' },
  { id: 'f3', user_name: 'Pedro Alves', user_avatar: 'https://i.pravatar.cc/80?img=15', rating: 5, comment: 'Comprei para presente e a pessoa amou! Embalagem excelente, chegou impecável.' },
  { id: 'f4', user_name: 'Ana Beatriz', user_avatar: 'https://i.pravatar.cc/80?img=9', rating: 4, comment: 'Lindo! Tamanho fiel, ficou ótimo no pé. Entrega rápida também.' },
  { id: 'f5', user_name: 'Gabriel Santos', user_avatar: 'https://i.pravatar.cc/80?img=3', rating: 3, comment: 'Bom custo-benefício. Não é o mais durável mas pelo preço tá ótimo.' },
  { id: 'f6', user_name: 'Juliana Ramos', user_avatar: 'https://i.pravatar.cc/80?img=44', rating: 5, comment: 'Apaixonada! É exatamente como nas fotos, material de qualidade e super leve.' },
  { id: 'f7', user_name: 'Felipe Torres', user_avatar: 'https://i.pravatar.cc/80?img=17', rating: 4, comment: 'Ótimo para o dia a dia, uso no trabalho e na academia. Muito versátil.' },
  { id: 'f8', user_name: 'Camila Oliveira', user_avatar: 'https://i.pravatar.cc/80?img=47', rating: 5, comment: 'Melhor compra do ano! Muito estiloso e confortável. Já comprei mais dois pares.' },
];

function getFakeReviewsForProduct(productId) {
  if (!productId) return [];
  let seed = 0;
  for (let i = 0; i < productId.length; i++) seed += productId.charCodeAt(i);
  const count = 3 + (seed % 4); // 3 to 6
  const startIdx = seed % FAKE_REVIEWS.length;
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(FAKE_REVIEWS[(startIdx + i) % FAKE_REVIEWS.length]);
  }
  return result;
}

function ReviewItem({ review, productId, currentUser, isFake }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(review.comment);
  const [editRating, setEditRating] = useState(review.rating);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);

  const isOwner = !isFake && currentUser && review.created_by_id === currentUser.id;
  const canDelete = !isFake && (isOwner || canDeleteAnyReview(currentUser));
  const canReply = !isFake && currentUser && !isOwner;
  const roleTag = isFake ? null : getRoleTag(currentUser && review.created_by_id === currentUser.id ? currentUser : null);

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Review.delete(review.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      toast.success('Avaliação removida.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Review.update(review.id, { comment: editText, rating: editRating }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      setIsEditing(false);
      toast.success('Avaliação atualizada!');
    },
  });

  const handleReply = () => {
    if (!replyText.trim()) return;
    const newReply = {
      id: Date.now(),
      user_name: currentUser?.display_name || currentUser?.full_name || 'Usuário',
      user_avatar: currentUser?.avatar_url || null,
      comment: replyText,
      created_at: new Date().toISOString(),
    };
    setReplies(prev => [...prev, newReply]);
    setReplyText('');
    setShowReplyForm(false);
    setShowReplies(true);
    toast.success('Resposta enviada!');
  };

  const TAG_COLOR_MAP = {
    'CEO': 'bg-amber-500 text-white',
    'Dev': 'bg-blue-600 text-white',
    'E-commerce': 'bg-purple-600 text-white',
  };
  const userTag = isFake ? null : (review.user_role_tag
    ? { label: review.user_role_tag, color: review.user_role_color || TAG_COLOR_MAP[review.user_role_tag] || 'bg-gray-500 text-white' }
    : null);

  return (
    <div className="bg-card rounded-2xl border p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center shrink-0">
            {review.user_avatar
              ? <img src={review.user_avatar} alt="" className="w-full h-full object-cover" />
              : <span className="text-sm font-semibold text-primary">{(review.user_name || 'U')[0].toUpperCase()}</span>
            }
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium">{review.user_name || 'Usuário'}</p>
              {userTag && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${userTag.color}`}>{userTag.label}</span>
              )}
            </div>
            <StarRating rating={review.rating} />
          </div>
        </div>
        {!isFake && (
          <div className="flex items-center gap-1">
            {isOwner && (
              <button onClick={() => setIsEditing(!isEditing)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button onClick={() => deleteMutation.mutate()} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <StarRating rating={editRating} onRate={setEditRating} interactive size="md" />
          <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="rounded-xl resize-none text-sm" rows={2} />
          <div className="flex gap-2">
            <Button size="sm" className="rounded-xl" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
              <Check className="w-3.5 h-3.5 mr-1" /> Salvar
            </Button>
            <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setIsEditing(false)}>
              <X className="w-3.5 h-3.5 mr-1" /> Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
      )}

      {/* Reply button */}
      {canReply && !isFake && (
        <button
          onClick={() => setShowReplyForm(!showReplyForm)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Responder
        </button>
      )}

      {/* Reply form */}
      <AnimatePresence>
        {showReplyForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="flex gap-2 ml-4 border-l-2 border-border pl-3">
              <Textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Escreva sua resposta..."
                className="rounded-xl resize-none text-sm flex-1"
                rows={2}
              />
              <Button size="sm" className="rounded-xl self-end" onClick={handleReply}>
                Enviar
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Show replies */}
      {replies.length > 0 && (
        <div>
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
          >
            {showReplies ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Ver respostas ({replies.length})
          </button>
          <AnimatePresence>
            {showReplies && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-2 space-y-2 ml-4 border-l-2 border-border pl-3">
                  {replies.map((r) => (
                    <div key={r.id} className="flex items-start gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center shrink-0">
                        {r.user_avatar
                          ? <img src={r.user_avatar} alt="" className="w-full h-full object-cover" />
                          : <span className="text-xs font-bold text-primary">{(r.user_name || 'U')[0]}</span>
                        }
                      </div>
                      <div>
                        <p className="text-xs font-medium">{r.user_name}</p>
                        <p className="text-xs text-muted-foreground">{r.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function ReviewSection({ productId }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => base44.entities.Review.filter({ product_id: productId }),
    initialData: [],
  });

  const fakeReviews = getFakeReviewsForProduct(productId);

  const addReviewMutation = useMutation({
    mutationFn: (data) => base44.entities.Review.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      setReviewText('');
      setReviewRating(5);
      toast.success('Avaliação enviada!');
    },
  });

  const handleSubmitReview = () => {
    if (!reviewText.trim()) return;
    const roleTag = getRoleTag(user);
    addReviewMutation.mutate({
      product_id: productId,
      user_name: user?.display_name || user?.full_name || 'Usuário',
      user_avatar: user?.avatar_url || null,
      rating: reviewRating,
      comment: reviewText,
      user_role_tag: roleTag?.label || null,
      user_role_color: roleTag?.color || null,
    });
  };

  const totalCount = reviews.length + fakeReviews.length;

  return (
    <section className="mt-16 max-w-2xl">
      <h2 className="font-heading font-semibold text-xl mb-6">
        Avaliações {totalCount > 0 && <span className="text-muted-foreground text-base font-normal">({totalCount})</span>}
      </h2>

      {/* Write review */}
      <div className="bg-card rounded-2xl border p-6 mb-6 space-y-4">
        <p className="text-sm font-medium">Deixe sua avaliação</p>
        <StarRating rating={reviewRating} onRate={setReviewRating} interactive size="md" />
        <Textarea
          placeholder="Escreva sua avaliação..."
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="rounded-xl resize-none"
          rows={3}
        />
        <Button onClick={handleSubmitReview} className="rounded-xl" disabled={addReviewMutation.isPending}>
          Enviar Avaliação
        </Button>
      </div>

      {/* Real reviews */}
      <div className="space-y-4">
        {reviews.map(review => (
          <ReviewItem key={review.id} review={review} productId={productId} currentUser={user} isFake={false} />
        ))}
        {/* Fake reviews */}
        {fakeReviews.map(review => (
          <ReviewItem key={review.id} review={review} productId={productId} currentUser={user} isFake={true} />
        ))}
        {totalCount === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">Seja o primeiro a avaliar!</p>
        )}
      </div>
    </section>
  );
}