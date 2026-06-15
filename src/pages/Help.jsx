import React from 'react';
import { HelpCircle, Package, RefreshCw, Tag, Headphones, CreditCard } from 'lucide-react';

const helpTopics = [
  {
    icon: Package,
    title: 'Como rastrear meu pedido?',
    content: 'Acesse "Meu Perfil" e clique em "Meus Pedidos". Lá você encontrará o código de rastreio e status atualizado. Prazo médio de entrega: 3 a 7 dias úteis.',
  },
  {
    icon: RefreshCw,
    title: 'Política de trocas e devoluções',
    content: 'Até 30 dias após o recebimento para solicitar troca ou devolução. O produto deve estar na embalagem original, sem sinais de uso. A devolução é gratuita.',
  },
  {
    icon: Tag,
    title: 'Como usar o cupom de desconto?',
    content: 'Na tela de pagamento, insira seu código no campo "Cupom de desconto" e clique em "Aplicar". O desconto será refletido automaticamente no valor total.',
  },
  {
    icon: Headphones,
    title: 'Falar com atendente',
    content: 'Nossa equipe atende de segunda a sexta, 8h às 20h. Ligue: +55 15 99703-2063 | E-mail: Rodrigonamikaze12345@gmail.com. Tempo médio de resposta: 2 horas.',
  },
  {
    icon: CreditCard,
    title: 'Formas de pagamento aceitas',
    content: 'PIX, Nubank, PayPal, cartão de crédito (até 12x sem juros) e cartão de débito. Todas as transações são seguras e criptografadas.',
  },
];

export default function Help() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-primary" />
        </div>
        <h1 className="font-heading font-bold text-2xl">Central de Ajuda</h1>
      </div>

      <div className="space-y-4">
        {helpTopics.map((topic, i) => (
          <details key={i} className="group bg-card rounded-2xl border overflow-hidden">
            <summary className="flex items-center gap-4 p-5 cursor-pointer list-none hover:bg-muted/30 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                <topic.icon className="w-5 h-5 text-accent" />
              </div>
              <span className="font-medium text-sm flex-1">{topic.title}</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-5 pb-5">
              <p className="text-sm text-muted-foreground leading-relaxed ml-14">{topic.content}</p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}