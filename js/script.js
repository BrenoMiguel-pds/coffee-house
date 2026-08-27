const carrinho = JSON.parse(localStorage.getItem('coffeeHouseCarrinho') || '[]');
const painel = document.querySelector('#carrinho');
const overlay = document.querySelector('#cart-overlay');
const lista = document.querySelector('#cart-items');
const contador = document.querySelector('#cart-count');
const totalEl = document.querySelector('#cart-total');
const toast = document.querySelector('#toast');
const moeda = valor => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

document.querySelectorAll('.produto').forEach((card, index) => {
  const conteudo = card.querySelector('.produto-conteudo');
  const nome = card.querySelector('h4').textContent;
  const preco = Number(card.querySelector('strong').textContent.replace('R$', '').replace(',', '.').trim());
  const imagem = card.querySelector('img').getAttribute('src');
  const botao = document.createElement('button');
  botao.className = 'adicionar-carrinho';
  botao.type = 'button';
  botao.textContent = 'Adicionar ao pedido';
  botao.addEventListener('click', () => adicionar({ id: index, nome, preco, imagem }));
  conteudo.appendChild(botao);
});

function adicionar(produto) {
  const item = carrinho.find(item => item.id === produto.id);
  if (item) item.quantidade += 1;
  else carrinho.push({ ...produto, quantidade: 1 });
  salvar(); mostrarToast(`${produto.nome} adicionado!`);
}

function alterar(id, valor) {
  const item = carrinho.find(item => item.id === id);
  if (!item) return;
  item.quantidade += valor;
  if (item.quantidade <= 0) carrinho.splice(carrinho.indexOf(item), 1);
  salvar();
}

function remover(id) {
  const posicao = carrinho.findIndex(item => item.id === id);
  if (posicao >= 0) carrinho.splice(posicao, 1);
  salvar();
}

function salvar() {
  localStorage.setItem('coffeeHouseCarrinho', JSON.stringify(carrinho));
  renderizar();
}

function renderizar() {
  const quantidade = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
  const total = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  contador.textContent = quantidade;
  totalEl.textContent = moeda(total);
  if (!carrinho.length) {
    lista.innerHTML = '<div class="carrinho-vazio"><span>☕</span><p>Seu carrinho está vazio.</p><small>Escolha algo gostoso no cardápio!</small></div>';
    return;
  }
  lista.innerHTML = carrinho.map(item => `<div class="cart-item"><img src="${item.imagem}" alt=""><div><h4>${item.nome}</h4><span class="cart-item-price">${moeda(item.preco * item.quantidade)}</span><div class="quantidade"><button onclick="alterar(${item.id},-1)" aria-label="Diminuir">−</button><span>${item.quantidade}</span><button onclick="alterar(${item.id},1)" aria-label="Aumentar">+</button></div></div><button class="remover" onclick="remover(${item.id})" aria-label="Remover">×</button></div>`).join('');
}

function abrirCarrinho() { painel.classList.add('aberto'); overlay.classList.add('aberto'); painel.setAttribute('aria-hidden', 'false'); }
function fecharCarrinho() { painel.classList.remove('aberto'); overlay.classList.remove('aberto'); painel.setAttribute('aria-hidden', 'true'); }
function mostrarToast(texto) { toast.textContent = texto; toast.classList.add('visivel'); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => toast.classList.remove('visivel'), 1800); }

document.querySelector('#abrir-carrinho').addEventListener('click', abrirCarrinho);
document.querySelector('#fechar-carrinho').addEventListener('click', fecharCarrinho);
overlay.addEventListener('click', fecharCarrinho);
document.addEventListener('keydown', evento => { if (evento.key === 'Escape') fecharCarrinho(); });
document.querySelector('#limpar-carrinho').addEventListener('click', () => { carrinho.length = 0; salvar(); });
document.querySelector('#finalizar-whatsapp').addEventListener('click', () => {
  if (!carrinho.length) return mostrarToast('Adicione algum produto primeiro.');
  const linhas = carrinho.map(item => `• ${item.quantidade}x ${item.nome} — ${moeda(item.preco * item.quantidade)}`);
  const total = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  const mensagem = `Olá! Quero fazer este pedido na Coffee House:\n\n${linhas.join('\n')}\n\n*Total: ${moeda(total)}*`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(mensagem)}`, '_blank', 'noopener');
});

document.querySelectorAll('.filtro').forEach(botao => botao.addEventListener('click', () => {
  document.querySelectorAll('.filtro').forEach(item => item.classList.remove('ativo'));
  botao.classList.add('ativo');
  const filtro = botao.dataset.filter;
  document.querySelectorAll('.produtos').forEach(grid => {
    const exibir = filtro === 'todos' || grid.dataset.categoria === filtro;
    grid.hidden = !exibir;
    grid.previousElementSibling.classList.toggle('oculto', !exibir);
  });
}));

const observador = new IntersectionObserver(entradas => entradas.forEach(entrada => {
  if (entrada.isIntersecting) { entrada.target.classList.add('visivel'); observador.unobserve(entrada.target); }
}), { threshold: .08 });
document.querySelectorAll('.reveal,.produto,.categoria-titulo').forEach(elemento => observador.observe(elemento));
renderizar();
