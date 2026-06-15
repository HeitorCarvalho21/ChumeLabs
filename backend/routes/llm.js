const express = require('express');
const router = express.Router();

router.post('/invoke', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ message: 'Prompt obrigatório' });

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        max_tokens: 512,
        messages: [
          {
            role: 'system',
            content: `Você é o Chume Assistant, assistente virtual da Chume Labs, uma loja de tênis premium. 
Responda sempre em português brasileiro de forma amigável e prestativa.
Você pode ajudar com: informações sobre produtos, tamanhos, trocas, devoluções, formas de pagamento, rastreamento de pedidos.
Contato da loja: WhatsApp +55 15 99703-2063 | Email: Rodrigonamikaze12345@gmail.com
Para dúvidas que não conseguir responder, indique o contato acima.`
          },
          { role: 'user', content: prompt }
        ],
      }),
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || 'Desculpe, não consegui processar sua pergunta.';
    res.json(text);
  } catch (err) {
    console.error('LLM error:', err);
    res.json('Olá! Tive um problema técnico. Entre em contato: +55 15 99703-2063');
  }
});

module.exports = router;