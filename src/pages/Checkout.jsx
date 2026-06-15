import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, Smartphone, QrCode, Check, PartyPopper } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

// Masks
const maskCard = (v) => v.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19);
const maskExpiry = (v) => v.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
const maskCVV = (v) => v.replace(/\D/g, '').slice(0, 3);
const maskNubankCode = (v) => v.replace(/\D/g, '').slice(0, 6);

const paymentMethods = [
  { id: 'pix', label: 'PIX', icon: QrCode },
  { id: 'nubank', label: 'Nubank', icon: Smartphone },
  { id: 'paypal', label: 'PayPal', icon: CreditCard },
  { id: 'debit', label: 'Débito', icon: CreditCard },
  { id: 'credit', label: 'Crédito', icon: CreditCard },
];

export default function Checkout() {
  const queryClient = useQueryClient();
  const [selectedPayment, setSelectedPayment] = useState('pix');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [nubankCode, setNubankCode] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list()
  });

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleConfirmOrder = async () => {
    const distance_km = Math.floor(Math.random() * 251) + 50; // 50 to 300
    await base44.entities.Order.create({
      items: cartItems.map(item => ({
        product_name: item.product_name,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
      })),
      total,
      payment_method: selectedPayment,
      status: 'confirmed',
      distance_km,
    });
    for (const item of cartItems) {
      await base44.entities.CartItem.delete(item.id);
    }
    queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    setOrderConfirmed(true);
  };

  if (orderConfirmed) {
    return (
      <div className="max-w-lg mx-auto px-4 text-center py-20">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <div className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-6">
            <PartyPopper className="w-12 h-12 text-accent" />
          </div>
        </motion.div>
        <h1 className="font-heading font-bold text-3xl mb-3">Pedido realizado com sucesso! 🎉</h1>
        <p className="text-muted-foreground mb-8">Obrigado pela sua compra. Acompanhe o pedido em "Meu Perfil".</p>
        <div className="flex gap-3 justify-center">
          <Button asChild className="rounded-xl" size="lg">
            <Link to="/">Voltar para a loja</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl" size="lg">
            <Link to="/profile">Meus Pedidos</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6">
      {/* Progress bar */}
      <div className="h-1 bg-muted rounded-full mb-10 overflow-hidden">
        <div className="h-full w-3/4 bg-accent rounded-full transition-all" />
      </div>

      <h1 className="font-heading font-bold text-2xl mb-8 text-center">Pagamento</h1>

      {/* Order Summary */}
      <div className="bg-card rounded-2xl border p-5 mb-8">
        <h2 className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4">Resumo do Pedido</h2>
        <div className="space-y-3">
          {cartItems.map(item => (
            <div key={item.id} className="flex justify-between items-center text-sm">
              <span>{item.product_name} (Tam {item.size}) x{item.quantity}</span>
              <span className="font-mono font-medium">R$ {(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <hr className="border-border" />
          <div className="flex justify-between items-center">
            <span className="font-heading font-semibold">Total</span>
            <span className="font-mono font-bold text-xl text-primary">R$ {total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="mb-8">
        <h2 className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4">Forma de Pagamento</h2>
        <div className="grid grid-cols-5 gap-2 mb-6">
          {paymentMethods.map(method => (
            <button
              key={method.id}
              onClick={() => setSelectedPayment(method.id)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-xs font-medium ${
                selectedPayment === method.id
                  ? 'border-primary bg-primary/5 text-primary shadow-md'
                  : 'border-transparent bg-muted hover:bg-muted/80'
              }`}
            >
              <method.icon className="w-5 h-5" />
              {method.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPayment}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-card rounded-2xl border p-5 space-y-4"
          >
            {selectedPayment === 'pix' && (
              <div className="text-center space-y-4">
                <div className="w-48 h-48 bg-muted rounded-xl mx-auto flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">Escaneie o QR Code com seu app de pagamento</p>
              </div>
            )}
            {selectedPayment === 'nubank' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl">
                  <Smartphone className="w-6 h-6 text-purple-600" />
                  <span className="text-sm font-medium">Nubank</span>
                </div>
                <div>
                  <Label className="text-xs">Código de confirmação (6 dígitos)</Label>
                  <Input
                    placeholder="000000"
                    value={nubankCode}
                    onChange={(e) => setNubankCode(maskNubankCode(e.target.value))}
                    className="rounded-xl mt-1 font-mono tracking-widest"
                    maxLength={6}
                  />
                </div>
              </div>
            )}
            {selectedPayment === 'paypal' && (
              <div className="space-y-3">
                <div>
                  <Label className="text-xs">E-mail PayPal</Label>
                  <Input
                    placeholder="seu@email.com"
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    className="rounded-xl mt-1"
                    type="email"
                  />
                </div>
              </div>
            )}
            {(selectedPayment === 'debit' || selectedPayment === 'credit') && (
              <div className="space-y-3">
                <div>
                  <Label className="text-xs">Número do cartão</Label>
                  <Input
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(maskCard(e.target.value))}
                    className="rounded-xl mt-1 font-mono"
                    maxLength={19}
                  />
                </div>
                <div>
                  <Label className="text-xs">Nome no cartão</Label>
                  <Input
                    placeholder="NOME COMPLETO"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value.toUpperCase().replace(/[^A-Z\s]/g, ''))}
                    className="rounded-xl mt-1 uppercase"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Validade</Label>
                    <Input
                      placeholder="MM/AA"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(maskExpiry(e.target.value))}
                      className="rounded-xl mt-1 font-mono"
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">CVV</Label>
                    <Input
                      placeholder="000"
                      value={cardCVV}
                      onChange={(e) => setCardCVV(maskCVV(e.target.value))}
                      className="rounded-xl mt-1 font-mono"
                      maxLength={3}
                    />
                  </div>
                </div>
                {selectedPayment === 'credit' && (
                  <div>
                    <Label className="text-xs">Parcelas</Label>
                    <Select defaultValue="1">
                      <SelectTrigger className="rounded-xl mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => (
                          <SelectItem key={n} value={String(n)}>
                            {n}x de R$ {(total / n).toFixed(2)} {n === 1 ? 'à vista' : 'sem juros'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Button onClick={handleConfirmOrder} size="lg" className="w-full rounded-xl h-12 mb-20">
        <Check className="w-5 h-5 mr-2" />
        Confirmar Pedido — R$ {total.toFixed(2)}
      </Button>
    </div>
  );
}