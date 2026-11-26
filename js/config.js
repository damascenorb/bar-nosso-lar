// EDITE AQUI: dados do bar e cardápio. Todo o site lê deste arquivo.
var BAR = {
  // número com país e DDD, só dígitos (ex.: 5511999998888). Vazio: o WhatsApp abre e o cliente escolhe o contato.
  whatsapp: '',
  endereco: 'Rua dos Três Irmãos, Centro', // a confirmar com o cliente
  mapa: 'https://www.openstreetmap.org/search?query=Rua%20dos%20Tr%C3%AAs%20Irm%C3%A3os%20Centro',
  email: 'contato@barnossolar.example',
  instagram: '', // ex.: 'barnossolar'
  // horários (0 = domingo); a confirmar com o cliente
  horarios: [
    { dias: 'Segunda', de: null },
    { dias: 'Terça a quinta', de: '17h', ate: '0h' },
    { dias: 'Sexta e sábado', de: '17h', ate: '2h' },
    { dias: 'Domingo', de: '12h', ate: '22h' }
  ],
  diaDaLinha: [3, 1, 1, 1, 2, 2, 3] // para cada dia da semana (dom..sáb), qual linha de horários vale
};

var TAMANHOS = [
  { nome: 'Lata 350 ml', preco: 7 },
  { nome: 'Long neck', preco: 9 },
  { nome: 'Garrafa 600 ml', preco: 14 }
];
var EXTRA_PREMIUM = 3;
var FRUTAS = ['Limão', 'Morango', 'Maracujá', 'Kiwi', 'Abacaxi', 'Uva', 'Manga', 'Tangerina'];
var MAX_FRUTAS = 2;
var ACUCAR = ['Normal', 'Pouco açúcar', 'Sem açúcar', 'Com adoçante'];
// Prato da semana: a vitrine gira pela semana do ano (1 prato por semana, em rodízio).
// foto: caminho em img/ (ex.: 'img/prato-cupim.jpg'). Sem foto, deixe '' e o card fica sem imagem.
var PRATOS_SEMANA = [
  { nome: 'Lanche de cupim', foto: 'img/prato-lanche-de-cupim.jpg' },
  { nome: 'Sarapatel', foto: 'img/prato-sarapatel.jpg' },
  { nome: 'Caldo de kemga', foto: 'img/prato-caldo-de-kemga.jpg' },
  { nome: 'Baião de dois', foto: 'img/prato-baiao-de-dois.jpg' }
];

// tipo 'cerveja' abre a escolha de tamanho; 'caipirinha' abre frutas e açúcar; sem tipo: adiciona direto
var CARDAPIO = [
  { id: 'cervejas', nome: 'Cervejas', foto: 'img/cerveja.jpg', desc: 'Escolha a marca e depois o tamanho: lata, long neck ou 600 ml.', itens: [
    { nome: 'Brahma', tipo: 'cerveja' },
    { nome: 'Skol', tipo: 'cerveja' },
    { nome: 'Antarctica Original', tipo: 'cerveja' },
    { nome: 'Amstel', tipo: 'cerveja' },
    { nome: 'Budweiser', tipo: 'cerveja' },
    { nome: 'Heineken', tipo: 'cerveja', premium: true },
    { nome: 'Stella Artois', tipo: 'cerveja', premium: true },
    { nome: 'Corona', tipo: 'cerveja', premium: true }
  ] },
  { id: 'caipirinhas', nome: 'Caipirinhas', foto: 'img/photo-f122614191-500.jpg', desc: 'Feitas na hora. Escolha a base, até duas frutas e o açúcar.', itens: [
    { nome: 'Caipirinha de cachaça', preco: 16, tipo: 'caipirinha', desc: 'A clássica' },
    { nome: 'Caipiroska', preco: 20, tipo: 'caipirinha', desc: 'Com vodka' },
    { nome: 'Caipisaquê', preco: 22, tipo: 'caipirinha', desc: 'Com saquê' }
  ] },
  { id: 'chopp', nome: 'Chopp e sem álcool', foto: 'img/photo-f43685199-500.jpg', desc: 'Chopp tirado na hora e bebidas sem álcool.', itens: [
    { nome: 'Chopp 300 ml', preco: 9 },
    { nome: 'Chopp 500 ml', preco: 14 },
    { nome: 'Refrigerante lata', preco: 6, desc: 'Coca-Cola, Guaraná ou Fanta' },
    { nome: 'Suco natural', preco: 9, desc: 'Laranja, limão ou maracujá' },
    { nome: 'Água sem gás', preco: 4 },
    { nome: 'Água com gás', preco: 5 }
  ] },
  { id: 'petiscos', nome: 'Petiscos', foto: 'img/photo-f12977998-500.jpg', desc: 'Porções que servem de 2 a 3 pessoas.', itens: [
    { nome: 'Batata frita', preco: 28, desc: 'Crocante, com sal e orégano' },
    { nome: 'Batata com cheddar e bacon', preco: 36 },
    { nome: 'Mandioca frita', preco: 30, desc: 'Com sal grosso' },
    { nome: 'Calabresa acebolada', preco: 35, desc: 'Com pão francês' },
    { nome: 'Frango a passarinho', preco: 42, desc: 'Alho frito e limão' },
    { nome: 'Torresmo', preco: 32, desc: 'Pururuca, sai na hora' },
    { nome: 'Isca de peixe', preco: 48, desc: 'Com molho tártaro' },
    { nome: 'Pastel, 6 unidades', preco: 30, desc: 'Carne, queijo ou misto' },
    { nome: 'Tábua de frios', preco: 55, desc: 'Queijos, salame e azeitona' }
  ] },
  // o prato da semana vem de PRATOS_SEMANA; o preço não está definido, então o pedido é pelo WhatsApp
  { id: 'prato-semana', nome: 'Prato da semana', foto: 'img/prato-baiao-de-dois.jpg', desc: 'Muda toda semana. Peça pelo WhatsApp e confirme o preço.', itens: PRATOS_SEMANA.map(function (p) {
    return { nome: p.nome, preco: null, tipo: 'whatsapp', desc: 'Prato da semana' };
  }) }
];

if (typeof module !== 'undefined') module.exports = { BAR: BAR, TAMANHOS: TAMANHOS, EXTRA_PREMIUM: EXTRA_PREMIUM, CARDAPIO: CARDAPIO };
