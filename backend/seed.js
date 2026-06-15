require('dotenv').config();
const mongoose = require('mongoose');

const sizes = [34,35,36,37,38,39,40,41,42,43,44,45,46];
const makeStock = () => {
  const s = {};
  sizes.forEach(n => { s[n] = Math.floor(Math.random() * 8) + 1; });
  return s;
};

const products = [
  {
    name: 'Clyde Court Luxe',
    brand: 'Puma',
    category: 'estilosos',
    price: 429.90,
    discount_percent: 0,
    rating: 3.5,
    review_count: 134,
    fit_score: 'true_to_size',
    featured: true,
    description: 'Estilo retrô com acabamento premium. Couro macio e detalhe metalizado para uma aparência sofisticada.',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['puma', 'estiloso', 'retro', 'court'],
  },
  {
    name: 'Canvas Street Classic',
    brand: 'Vans',
    category: 'estilosos',
    price: 279.90,
    discount_percent: 0,
    rating: 5,
    review_count: 421,
    fit_score: 'true_to_size',
    featured: true,
    description: 'O clássico das ruas. Lona resistente, solado de borracha e visual atemporal.',
    image_url: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['vans', 'estiloso', 'canvas', 'street'],
  },
  {
    name: 'Pegasus 40',
    brand: 'Nike',
    category: 'esportivos',
    price: 549.90,
    discount_percent: 0,
    rating: 5,
    review_count: 328,
    fit_score: 'true_to_size',
    featured: true,
    description: 'Tecnologia Air Max para corridas de longa distância. Amortecimento superior e respirabilidade.',
    image_url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['nike', 'esportivo', 'corrida', 'pegasus'],
  },
  {
    name: 'AirFlow Runner Pro',
    brand: 'Nike',
    category: 'esportivos',
    price: 459.90,
    discount_percent: 0,
    rating: 5,
    review_count: 312,
    fit_score: 'true_to_size',
    featured: true,
    description: 'Malha Flyknit ultraleve para máxima performance. Ideal para corridas rápidas e treinos intensos.',
    image_url: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['nike', 'esportivo', 'corrida', 'flyknit'],
  },
  {
    name: 'FreshFoam 1080',
    brand: 'New Balance',
    category: 'esportivos',
    price: 649.90,
    discount_percent: 0,
    rating: 5,
    review_count: 267,
    fit_score: 'true_to_size',
    featured: false,
    description: 'A melhor espuma para corrida do mercado. Maciez incomparável e retorno de energia.',
    image_url: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['new balance', 'esportivo', 'corrida', 'freshfoam'],
  },
  {
    name: 'LightStrike Pro',
    brand: 'Adidas',
    category: 'esportivos',
    price: 589.90,
    discount_percent: 0,
    rating: 4.5,
    review_count: 167,
    fit_score: 'true_to_size',
    featured: false,
    description: 'Solado Lightstrike para máxima velocidade. Preferido por atletas profissionais.',
    image_url: 'https://images.unsplash.com/photo-1556906781-9a412961a28f?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1556906781-9a412961a28f?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['adidas', 'esportivo', 'corrida', 'lightstrike'],
  },
  {
    name: 'Superstar Classic',
    brand: 'Adidas',
    category: 'estilosos',
    price: 349.90,
    discount_percent: 0,
    rating: 4.5,
    review_count: 589,
    fit_score: 'runs_small',
    featured: false,
    description: 'Ícone do streetwear mundial. Shell toe característica e listras clássicas.',
    image_url: 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['adidas', 'estiloso', 'superstar', 'classic'],
  },
  {
    name: 'Ultraboost 22',
    brand: 'Adidas',
    category: 'esportivos',
    price: 799.90,
    discount_percent: 0,
    rating: 4.5,
    review_count: 445,
    fit_score: 'true_to_size',
    featured: false,
    description: 'Tecnologia Boost para energia de volta a cada passada. O tênis de corrida mais confortável do mundo.',
    image_url: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['adidas', 'esportivo', 'boost', 'corrida'],
  },
  {
    name: 'Bloom Runner Pink',
    brand: 'Purestep',
    category: 'esportivos',
    price: 519.90,
    discount_percent: 25,
    rating: 4.5,
    review_count: 187,
    fit_score: 'true_to_size',
    featured: false,
    description: 'Design feminino com tecnologia de amortecimento avançada. Leve, macio e estiloso.',
    image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['purestep', 'esportivo', 'feminino', 'corrida'],
  },
  {
    name: 'Chuck Taylor All Star',
    brand: 'Converse',
    category: 'estilosos',
    price: 319.90,
    discount_percent: 0,
    rating: 4.5,
    review_count: 892,
    fit_score: 'runs_small',
    featured: false,
    description: 'O tênis mais icônico da história. Lona durável, solado vulcanizado e estilo eterno.',
    image_url: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['converse', 'estiloso', 'chuck taylor', 'classic'],
  },
  {
    name: 'Air Force 1 Low',
    brand: 'Nike',
    category: 'estilosos',
    price: 499.90,
    discount_percent: 0,
    rating: 5,
    review_count: 634,
    fit_score: 'true_to_size',
    featured: false,
    description: 'O clássico do basquete virou ícone das ruas. Couro premium e amortecimento Air.',
    image_url: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['nike', 'estiloso', 'air force', 'basquete'],
  },
  {
    name: 'RS-X Bold',
    brand: 'Puma',
    category: 'estilosos',
    price: 389.90,
    discount_percent: 10,
    rating: 4,
    review_count: 203,
    fit_score: 'runs_large',
    featured: false,
    description: 'Design futurista inspirado nos anos 80. Sola chunky, cores vibrantes e muita personalidade.',
    image_url: 'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=600&q=80',
    gallery: ['https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=600&q=80'],
    sizes,
    stock_by_size: makeStock(),
    tags: ['puma', 'estiloso', 'chunky', 'retro'],
  },
];

// Reviews por produto
const reviewsData = [
  // Clyde Court Luxe
  { productName: 'Clyde Court Luxe', reviews: [
    { user_name: 'Ana Beatriz', user_avatar: 'https://i.pravatar.cc/150?img=47', rating: 4, comment: 'Lindo! Tamanho fiel, ficou ótimo no pé. Entrega rápida também.' },
    { user_name: 'Gabriel Santos', user_avatar: 'https://i.pravatar.cc/150?img=12', rating: 3, comment: 'Bom custo-benefício. Não é o mais durável mas pelo preço tá ótimo.' },
    { user_name: 'Fernanda Lima', user_avatar: 'https://i.pravatar.cc/150?img=32', rating: 4, comment: 'Super elegante, uso no trabalho e nas saídas. Recomendo!' },
    { user_name: 'Rafael Costa', user_avatar: 'https://i.pravatar.cc/150?img=8', rating: 3, comment: 'Bonito mas o couro é um pouco rígido no começo.' },
    { user_name: 'Julia Mendes', user_avatar: 'https://i.pravatar.cc/150?img=25', rating: 4, comment: 'Ótimo acabamento, chegou bem embalado.' },
    { user_name: 'Carlos Souza', user_avatar: 'https://i.pravatar.cc/150?img=5', rating: 3, comment: 'Produto bom, mas esperava mais pelo preço.' },
  ]},
  // Canvas Street Classic
  { productName: 'Canvas Street Classic', reviews: [
    { user_name: 'Mariana Torres', user_avatar: 'https://i.pravatar.cc/150?img=44', rating: 5, comment: 'Perfeito! Combina com tudo. Já é o terceiro que compro.' },
    { user_name: 'Bruno Almeida', user_avatar: 'https://i.pravatar.cc/150?img=15', rating: 5, comment: 'Clássico que nunca sai de moda. Qualidade excelente!' },
    { user_name: 'Isabela Rocha', user_avatar: 'https://i.pravatar.cc/150?img=29', rating: 5, comment: 'Amo esse tênis! Super confortável para o dia a dia.' },
    { user_name: 'Thiago Oliveira', user_avatar: 'https://i.pravatar.cc/150?img=18', rating: 4, comment: 'Muito bom! Só achei que suja fácil por ser branco.' },
    { user_name: 'Camila Ferreira', user_avatar: 'https://i.pravatar.cc/150?img=38', rating: 5, comment: 'Melhor compra do mês! Chegou super rápido.' },
    { user_name: 'Diego Martins', user_avatar: 'https://i.pravatar.cc/150?img=11', rating: 5, comment: 'Qualidade Vans de sempre. Não decepciona!' },
  ]},
  // Pegasus 40
  { productName: 'Pegasus 40', reviews: [
    { user_name: 'Rodrigo Silva', user_avatar: 'https://i.pravatar.cc/150?img=3', rating: 5, comment: 'Melhor tênis de corrida que já usei. Amortecimento incrível.' },
    { user_name: 'Amanda Pereira', user_avatar: 'https://i.pravatar.cc/150?img=41', rating: 5, comment: 'Uso para corridas de 10km e é perfeito. Leve e responsivo.' },
    { user_name: 'Felipe Nascimento', user_avatar: 'https://i.pravatar.cc/150?img=22', rating: 5, comment: 'Nike arrasou nesse modelo. Vale cada centavo!' },
    { user_name: 'Larissa Campos', user_avatar: 'https://i.pravatar.cc/150?img=35', rating: 4, comment: 'Ótimo para treinos. O solado é muito bom.' },
    { user_name: 'Vitor Hugo', user_avatar: 'https://i.pravatar.cc/150?img=7', rating: 5, comment: 'Comprei para maratona e superou as expectativas!' },
    { user_name: 'Patricia Lima', user_avatar: 'https://i.pravatar.cc/150?img=49', rating: 5, comment: 'Confortável desde o primeiro uso. Sensacional!' },
  ]},
  // AirFlow Runner Pro
  { productName: 'AirFlow Runner Pro', reviews: [
    { user_name: 'Marcos Vieira', user_avatar: 'https://i.pravatar.cc/150?img=6', rating: 5, comment: 'Levíssimo! Parece que está descalço na corrida.' },
    { user_name: 'Bianca Santos', user_avatar: 'https://i.pravatar.cc/150?img=43', rating: 5, comment: 'Usei na meia maratona. Performance incrível!' },
    { user_name: 'Lucas Gomes', user_avatar: 'https://i.pravatar.cc/150?img=17', rating: 5, comment: 'A malha é muito respirável. Ideal para dias quentes.' },
    { user_name: 'Natalia Freitas', user_avatar: 'https://i.pravatar.cc/150?img=33', rating: 4, comment: 'Ótimo tênis. Só achei o cadarço um pouco curto.' },
    { user_name: 'Andre Moreira', user_avatar: 'https://i.pravatar.cc/150?img=9', rating: 5, comment: 'Nike não decepciona. Produto top!' },
    { user_name: 'Tatiana Cruz', user_avatar: 'https://i.pravatar.cc/150?img=46', rating: 5, comment: 'Meu favorito para academia. Muito confortável.' },
  ]},
  // FreshFoam 1080
  { productName: 'FreshFoam 1080', reviews: [
    { user_name: 'Camila Oliveira', user_avatar: 'https://i.pravatar.cc/150?img=48', rating: 5, comment: 'Melhor compra do ano! Muito estiloso e confortável. Já comprei mais dois pares.' },
    { user_name: 'Lucas Fernandes', user_avatar: 'https://i.pravatar.cc/150?img=13', rating: 5, comment: 'Produto incrível! Chegou bem antes do prazo e a qualidade surpreendeu. Super recomendo!' },
    { user_name: 'Mariana Costa', user_avatar: 'https://i.pravatar.cc/150?img=28', rating: 4, comment: 'Muito confortável, uso para corrida todo dia. Só achei que o cadarço poderia ser melhor.' },
    { user_name: 'Pedro Alves', user_avatar: 'https://i.pravatar.cc/150?img=4', rating: 5, comment: 'Comprei para presente e a pessoa amou! Embalagem excelente, chegou impecável.' },
    { user_name: 'Sofia Ribeiro', user_avatar: 'https://i.pravatar.cc/150?img=36', rating: 5, comment: 'A espuma é de outro nível. Meus pés agradecem!' },
    { user_name: 'Eduardo Lima', user_avatar: 'https://i.pravatar.cc/150?img=16', rating: 4, comment: 'Ótimo para corridas longas. Vou comprar outro em breve.' },
  ]},
  // LightStrike Pro
  { productName: 'LightStrike Pro', reviews: [
    { user_name: 'Renata Cardoso', user_avatar: 'https://i.pravatar.cc/150?img=42', rating: 5, comment: 'Tênis de corrida profissional. Muito rápido e responsivo.' },
    { user_name: 'Gustavo Melo', user_avatar: 'https://i.pravatar.cc/150?img=21', rating: 4, comment: 'Ótimo para provas. O solado agarra muito bem.' },
    { user_name: 'Aline Rodrigues', user_avatar: 'https://i.pravatar.cc/150?img=37', rating: 5, comment: 'Adidas sempre entrega qualidade. Amei o produto!' },
    { user_name: 'Henrique Dias', user_avatar: 'https://i.pravatar.cc/150?img=10', rating: 4, comment: 'Muito bom para treinos intensos. Recomendo!' },
    { user_name: 'Priscila Nunes', user_avatar: 'https://i.pravatar.cc/150?img=40', rating: 5, comment: 'Superleve e confortável. Melhor tênis que já usei.' },
    { user_name: 'Ricardo Barbosa', user_avatar: 'https://i.pravatar.cc/150?img=14', rating: 4, comment: 'Vale o investimento. Qualidade Adidas garantida.' },
  ]},
  // Superstar Classic
  { productName: 'Superstar Classic', reviews: [
    { user_name: 'Monica Teixeira', user_avatar: 'https://i.pravatar.cc/150?img=45', rating: 5, comment: 'Atemporal! Uso desde os 16 anos e não troco por nada.' },
    { user_name: 'Paulo Ramos', user_avatar: 'https://i.pravatar.cc/150?img=2', rating: 4, comment: 'Clássico que nunca decepciona. Só pede numeração maior.' },
    { user_name: 'Carolina Mendes', user_avatar: 'https://i.pravatar.cc/150?img=30', rating: 5, comment: 'Ícone do streetwear. Perfeito com qualquer roupa!' },
    { user_name: 'Alexandre Costa', user_avatar: 'https://i.pravatar.cc/150?img=19', rating: 4, comment: 'Bom, mas o material podia ser um pouco mais resistente.' },
    { user_name: 'Leticia Borges', user_avatar: 'https://i.pravatar.cc/150?img=34', rating: 5, comment: 'Comprei para minha filha e ela amou! Chegou rapidinho.' },
    { user_name: 'Fabio Carvalho', user_avatar: 'https://i.pravatar.cc/150?img=20', rating: 5, comment: 'Definitivamente o melhor custo-benefício da Adidas.' },
  ]},
  // Ultraboost 22
  { productName: 'Ultraboost 22', reviews: [
    { user_name: 'Viviane Sousa', user_avatar: 'https://i.pravatar.cc/150?img=39', rating: 5, comment: 'O melhor tênis que já coloquei no pé. Amortecimento surreal!' },
    { user_name: 'Roberto Pinto', user_avatar: 'https://i.pravatar.cc/150?img=1', rating: 5, comment: 'Vale cada centavo. A tecnologia Boost é revolucionária.' },
    { user_name: 'Sabrina Lopes', user_avatar: 'https://i.pravatar.cc/150?img=26', rating: 4, comment: 'Incrível para corridas longas. O retorno de energia é real.' },
    { user_name: 'Claudio Ferreira', user_avatar: 'https://i.pravatar.cc/150?img=23', rating: 5, comment: 'Comprei para maratona. Fiz meu recorde pessoal com ele!' },
    { user_name: 'Simone Araújo', user_avatar: 'https://i.pravatar.cc/150?img=31', rating: 5, comment: 'Adidas arrasou! Design lindo e conforto excepcional.' },
    { user_name: 'Nelson Campos', user_avatar: 'https://i.pravatar.cc/150?img=24', rating: 4, comment: 'Produto top, mas o preço é salgado. Vale se você é corredor sério.' },
  ]},
  // Bloom Runner Pink
  { productName: 'Bloom Runner Pink', reviews: [
    { user_name: 'Jessica Alves', user_avatar: 'https://i.pravatar.cc/150?img=27', rating: 5, comment: 'Lindo demais! A cor é exatamente como na foto. Super confortável!' },
    { user_name: 'Fernanda Castro', user_avatar: 'https://i.pravatar.cc/150?img=50', rating: 4, comment: 'Ótimo para caminhada. O desconto valeu muito a pena!' },
    { user_name: 'Ana Paula Reis', user_avatar: 'https://i.pravatar.cc/150?img=43', rating: 5, comment: 'Perfeito para academia. Leve e muito estiloso.' },
    { user_name: 'Carla Souza', user_avatar: 'https://i.pravatar.cc/150?img=44', rating: 4, comment: 'Gostei bastante! Chegou bem embalado e antes do prazo.' },
    { user_name: 'Lucia Martins', user_avatar: 'https://i.pravatar.cc/150?img=35', rating: 5, comment: 'Amei a cor! É ainda mais bonito pessoalmente.' },
    { user_name: 'Vera Lima', user_avatar: 'https://i.pravatar.cc/150?img=41', rating: 4, comment: 'Ótima relação custo-benefício com o desconto.' },
  ]},
  // Chuck Taylor All Star
  { productName: 'Chuck Taylor All Star', reviews: [
    { user_name: 'Thales Andrade', user_avatar: 'https://i.pravatar.cc/150?img=20', rating: 5, comment: 'O tênis mais icônico da história. Tenho 5 pares!' },
    { user_name: 'Beatriz Neves', user_avatar: 'https://i.pravatar.cc/150?img=29', rating: 5, comment: 'Clássico eterno. Combina com absolutamente tudo.' },
    { user_name: 'Samuel Oliveira', user_avatar: 'https://i.pravatar.cc/150?img=11', rating: 4, comment: 'Ótimo! Só que o solado é um pouco fino para longas caminhadas.' },
    { user_name: 'Diana Ramos', user_avatar: 'https://i.pravatar.cc/150?img=38', rating: 5, comment: 'Meu tênis favorito de todos os tempos. Perfeito!' },
    { user_name: 'Igor Santos', user_avatar: 'https://i.pravatar.cc/150?img=7', rating: 5, comment: 'Qualidade impecável. Já o terceiro que compro aqui.' },
    { user_name: 'Elaine Costa', user_avatar: 'https://i.pravatar.cc/150?img=46', rating: 4, comment: 'Lindo e versátil. Recomendo para todo mundo!' },
  ]},
  // Air Force 1 Low
  { productName: 'Air Force 1 Low', reviews: [
    { user_name: 'Rafael Moura', user_avatar: 'https://i.pravatar.cc/150?img=15', rating: 5, comment: 'O AF1 é lenda! Couro premium, acabamento perfeito.' },
    { user_name: 'Vanessa Lima', user_avatar: 'https://i.pravatar.cc/150?img=47', rating: 5, comment: 'Amo esse tênis! É o meu quarto AF1 e nunca decepciona.' },
    { user_name: 'Caio Rodrigues', user_avatar: 'https://i.pravatar.cc/150?img=9', rating: 5, comment: 'Clássico que não sai de moda. Vale muito o investimento.' },
    { user_name: 'Juliana Freitas', user_avatar: 'https://i.pravatar.cc/150?img=33', rating: 4, comment: 'Muito bonito! O branco fica incrível mas pede limpeza constante.' },
    { user_name: 'Augusto Mendes', user_avatar: 'https://i.pravatar.cc/150?img=6', rating: 5, comment: 'Nike de qualidade. Chegou em perfeito estado.' },
    { user_name: 'Cristina Barbosa', user_avatar: 'https://i.pravatar.cc/150?img=36', rating: 5, comment: 'Presente perfeito para o meu marido. Ele adorou!' },
  ]},
  // RS-X Bold
  { productName: 'RS-X Bold', reviews: [
    { user_name: 'Leonardo Vieira', user_avatar: 'https://i.pravatar.cc/150?img=22', rating: 4, comment: 'Visual muito diferente! Chama atenção onde chego.' },
    { user_name: 'Tatiane Melo', user_avatar: 'https://i.pravatar.cc/150?img=40', rating: 4, comment: 'Chunky na medida certa. O desconto foi ótimo!' },
    { user_name: 'Murilo Castro', user_avatar: 'https://i.pravatar.cc/150?img=17', rating: 4, comment: 'Design arrojado que eu amei. Confortável para uso diário.' },
    { user_name: 'Adriana Peixoto', user_avatar: 'https://i.pravatar.cc/150?img=30', rating: 3, comment: 'Bonito mas bem grande no pé. Peça um número menor.' },
    { user_name: 'Vinícius Torres', user_avatar: 'https://i.pravatar.cc/150?img=8', rating: 4, comment: 'Puma acertou no design futurista. Gostei muito!' },
    { user_name: 'Rosana Dias', user_avatar: 'https://i.pravatar.cc/150?img=48', rating: 5, comment: 'Amei! É ainda mais bonito pessoalmente. Super recomendo.' },
  ]},
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Conectado ao MongoDB');

  const productCol = mongoose.connection.collection('products');
  const reviewCol = mongoose.connection.collection('reviews');

  // Limpar coleções
  await productCol.deleteMany({});
  await reviewCol.deleteMany({});
  console.log('🧹 Coleções limpas');

  // Inserir produtos
  const insertedProducts = await productCol.insertMany(
    products.map(p => ({ ...p, createdAt: new Date(), updatedAt: new Date() }))
  );
  console.log(`📦 ${products.length} produtos inseridos`);

  // Criar mapa nome -> _id
  const nameToId = {};
  const allProducts = await productCol.find({}).toArray();
  allProducts.forEach(p => { nameToId[p.name] = p._id.toString(); });

  // Inserir reviews
  const allReviews = [];
  for (const { productName, reviews } of reviewsData) {
    const pid = nameToId[productName];
    if (!pid) continue;
    reviews.forEach(r => {
      allReviews.push({
        ...r,
        product_id: pid,
        user_id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
  }
  await reviewCol.insertMany(allReviews);
  console.log(`💬 ${allReviews.length} reviews inseridas`);

  console.log('\n🎉 Seed concluído! Produtos e reviews no banco.');
  process.exit();
}

seed().catch(e => { console.error('ERRO:', e.message); process.exit(1); });