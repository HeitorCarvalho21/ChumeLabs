import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';

const FAQ_OPTIONS = [
  { id: 'track', question: '📦 Rastrear meu pedido', answer: 'Acesse **Meu Perfil → Meus Pedidos** para ver o status em tempo real. Prazo médio: **3 a 7 dias úteis**.' },
  { id: 'sizes', question: '👟 Como sei meu tamanho?', answer: 'Cada tênis tem o **Chume Labs Fit Score** indicando se é fiel ao tamanho, cala pequeno ou cala grande. Nas configurações você define seu número!' },
  { id: 'returns', question: '🔄 Trocas e devoluções', answer: 'Você tem **30 dias** após o recebimento. Produto deve estar na embalagem original. Frete de devolução **gratuito**!' },
  { id: 'payment', question: '💳 Formas de pagamento', answer: 'Aceitamos **PIX, Nubank, PayPal, débito e crédito** (até 12x sem juros). Todas transações 100% seguras.' },
  { id: 'brands', question: '🏷️ Quais marcas vocês têm?', answer: '**Nike, Adidas, Puma, New Balance, Asics e Vans**. Esportivos e estilosos disponíveis!' },
  { id: 'agent', question: '🎧 Falar com atendente', answer: 'Atendemos seg-sex das 8h às 20h.\n📞 +55 15 99703-2063\n📧 Rodrigonamikaze12345@gmail.com' },
];

function renderText(text) {
  return text.split('\n').map((line, i, arr) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <span key={i}>
        {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
        {i < arr.length - 1 && <br />}
      </span>
    );
  });
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Olá! Sou o **Chume Assistant** 👟 Como posso te ajudar?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [showOptions, setShowOptions] = useState(true);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  const addBotMessage = (text) => {
    setIsTyping(true);
    const delay = 800 + Math.min(text.length * 12, 1500);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'bot', text }]);
      setShowOptions(true);
    }, delay);
  };

  const handleSelectOption = (faq) => {
    setShowOptions(false);
    setMessages(prev => [...prev, { role: 'user', text: faq.question }]);
    addBotMessage(faq.answer);
  };

  const handleSendMessage = async () => {
    const msg = input.trim();
    if (!msg) return;
    setInput('');
    setShowOptions(false);
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setIsTyping(true);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Você é o Chume Assistant da Chume Labs, loja de tênis premium.
Marcas: Nike, Adidas, Puma, New Balance, Asics, Vans.
Pagamento: PIX, Nubank, PayPal, débito, crédito 12x sem juros.
Frete grátis acima de R$300. Prazo: 3 a 7 dias úteis.
Trocas: 30 dias, frete grátis.
Contato: +55 15 99703-2063 | Rodrigonamikaze12345@gmail.com

Responda de forma CURTA e direta em português. Máximo 2 frases. Use emojis com moderação.

Pergunta: ${msg}`,
      });

      const delay = 800 + Math.min(response.length * 12, 1500);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { role: 'bot', text: response }]);
        setShowOptions(true);
      }, delay);
    } catch {
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { role: 'bot', text: 'Tive um problema técnico. Entre em contato: +55 15 99703-2063 😊' }]);
        setShowOptions(true);
      }, 800);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-accent text-accent-foreground shadow-xl flex items-center justify-center"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        animate={{ boxShadow: isOpen ? '0 4px 20px rgba(0,0,0,0.15)' : '0 0 24px hsl(152 30% 52% / 0.45)' }}
      >
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X className="w-6 h-6" /></motion.div>
            : <motion.div key="msg" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}><MessageCircle className="w-6 h-6" /></motion.div>
          }
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.93 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{ maxHeight: '520px' }}
          >
                    {/* Header */}
          <div className="bg-gradient-to-r from-primary to-accent px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-white font-heading font-semibold text-sm">Chume Assistant</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                <p className="text-white/75 text-xs">Online agora</p>
              </div>
            </div>
            <button
              onClick={() => setShowOptions(o => !o)}
              className="text-xs bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-xl transition-all font-medium"
            >
              💬 Sugestões
            </button>
          </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-muted/20">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                  {msg.role === 'bot' && (
                    <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mb-0.5">
                      <Bot className="w-3.5 h-3.5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-card border border-border/50 text-foreground rounded-bl-sm'
                  }`}>
                    {renderText(msg.text)}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-end gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="bg-card border border-border/50 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick options — só mostra se tiver poucas mensagens */}
            {showOptions && !isTyping && (
              <div className="px-3 pt-2 pb-2 border-t border-border/40 bg-card shrink-0">
                <p className="text-xs text-muted-foreground mb-1.5 px-1">Perguntas rápidas:</p>
                <div className="flex flex-wrap gap-1.5">
                  {FAQ_OPTIONS.map((faq) => (
                    <button
                      key={faq.id}
                      onClick={() => handleSelectOption(faq)}
                      className="text-xs py-1.5 px-2.5 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary transition-all border border-transparent hover:border-primary/20 font-medium"
                    >
                      {faq.question.slice(0, 24)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/40 bg-card shrink-0">
              <div className="flex gap-2 items-center">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 text-sm bg-muted/50 rounded-xl px-3 py-2 border border-border/50 focus:outline-none focus:border-primary/40"
                  disabled={isTyping}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isTyping}
                  className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}