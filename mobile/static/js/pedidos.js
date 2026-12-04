let clientesLista = [];
let gruposLista = [];
let produtosLista = [];
let grupoSelecionado = 'TODOS';
let clienteSelecionado = null;
let carrinho = [];
let chavePedidoAtual = null;
let pedidoCancelado = false;
let detalhesAbertos = false;
let timerToast = null;
let callbackConfirmacao = null;

window.addEventListener('DOMContentLoaded', () => {
  const hoje = new Date().toISOString().split('T')[0];
  const dtpPedido = document.getElementById('dtpDataPedido');
  const dtpFaturado = document.getElementById('dtpDataFaturado');
  if (dtpPedido) dtpPedido.value = hoje;
  if (dtpFaturado) dtpFaturado.value = hoje;

  buscarGruposApi();
  buscarUsuariosApi();
  buscarProdutosApi();
  atualizarCarrinhoUI();
});

async function buscarUsuariosApi() {
  const select = document.getElementById('cbxUsuario');
  if (!select) return;

  try {
    const resp = await fetch('/api/usuarios');
    const data = await resp.json();
    const usuarios = (resp.ok && data.status === 'sucesso') ? (data.usuarios || []) : [];

    const filtrados = usuarios.filter(u => {
      const nome = String(u.usunome ?? u.USUNOME ?? '').trim().toUpperCase();
      return nome !== '' && nome !== 'MASTER';
    });

    if (filtrados.length === 0) {
      select.innerHTML = '<option value="">Nenhum utilizador disponível</option>';
      return;
    }

    select.innerHTML = filtrados.map(u => {
      const cod = String(u.usucodigo ?? u.USUCODIGO ?? '').trim();
      const nome = String(u.usunome ?? u.USUNOME ?? '').trim();
      return `<option value="${cod}">${cod} - ${nome}</option>`;
    }).join('');
  } catch (_) {
    select.innerHTML = '<option value="">Erro ao carregar utilizadores</option>';
    exibirToast('Erro ao carregar utilizadores.', 'erro');
  }
}

function formatarBRL(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function toggleDrawer(abrir) {
  const backdrop = document.getElementById('drawerBackdrop');
  const drawer = document.getElementById('drawerMenu');
  if (!backdrop || !drawer) return;
  backdrop.classList.toggle('hidden', !abrir);
  drawer.classList.toggle('-translate-x-full', !abrir);
}

function toggleDetalhesPedido() {
  detalhesAbertos = !detalhesAbertos;
  document.getElementById('painelDetalhesPedido').classList.toggle('hidden', !detalhesAbertos);
  document.getElementById('setaDetalhes').classList.toggle('rotate-180', detalhesAbertos);
}

function atualizarCardCliente() {
  const inpCod = document.getElementById('edtCodCliente');
  const inpCnpj = document.getElementById('edtCnpjCliente');
  const lblNome = document.getElementById('lblNomeCliente');
  const lblSub = document.getElementById('lblSubCliente');

  if (!clienteSelecionado) {
    if (inpCnpj) inpCnpj.value = '';
    lblNome.textContent = 'Informe o código do cliente ou toque na lupa';
    lblSub.textContent = 'CNPJ/CPF e dados puxados de CPAFOR';
    return;
  }

  const cod = String(clienteSelecionado.forcodigo ?? '').trim();
  if (inpCod) inpCod.value = cod;
  if (inpCnpj) inpCnpj.value = String(clienteSelecionado.forcnpj ?? '').trim();
  lblNome.textContent = `${cod} - ${String(clienteSelecionado.fornome ?? '').trim()}`;
  const local = clienteSelecionado.forcidade
    ? `${String(clienteSelecionado.forcidade).trim()}${clienteSelecionado.forestado ? '/' + String(clienteSelecionado.forestado).trim() : ''}`
    : '';
  lblSub.textContent = [String(clienteSelecionado.forcnpj ?? '').trim(), local].filter(Boolean).join(' • ');
}

async function buscarClientePorCodigo() {
  const cod = Number(document.getElementById('edtCodCliente').value || 0);
  if (cod <= 0) {
    exibirToast('Informe o código numérico do cliente.', 'erro');
    return;
  }
  try {
    const resp = await fetch(`/api/clientes/${cod}`);
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso' || !data.cliente) {
      clienteSelecionado = null;
      atualizarCardCliente();
      exibirToast('Cliente não encontrado em CPAFOR.', 'erro');
      return;
    }
    clienteSelecionado = data.cliente;
    atualizarCardCliente();
    exibirToast(`Cliente #${String(clienteSelecionado.forcodigo).trim()} carregado.`, 'info');
  } catch (_) {
    exibirToast('Erro ao consultar cliente.', 'erro');
  }
}

function abrirModalClientes() {
  if (pedidoCancelado) {
    exibirToast('Pedido cancelado não permite alterar o cliente.', 'erro');
    return;
  }
  document.getElementById('modalClientes').classList.remove('hidden');
  document.getElementById('inpBuscaClienteModal').value = '';
  buscarClientesModalApi();
}

function fecharModalClientes() {
  document.getElementById('modalClientes').classList.add('hidden');
}

async function buscarClientesModalApi() {
  const termo = document.getElementById('inpBuscaClienteModal').value.trim();
  try {
    const url = termo ? `/api/clientes?busca=${encodeURIComponent(termo)}` : '/api/clientes';
    const resp = await fetch(url);
    const data = await resp.json();
    clientesLista = (resp.ok && data.status === 'sucesso') ? (data.clientes || []) : [];
    renderizarModalClientes();
  } catch (_) {
    exibirToast('Erro ao carregar clientes.', 'erro');
  }
}

function renderizarModalClientes() {
  const container = document.getElementById('listaClientesModal');
  if (clientesLista.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Nenhum cliente encontrado.</p>';
    return;
  }
  container.innerHTML = clientesLista.map((c, idx) => {
    const cod = String(c.forcodigo ?? '').trim();
    const ativo = clienteSelecionado && String(clienteSelecionado.forcodigo ?? '').trim() === cod;
    return `
      <button type="button" onclick="selecionarClientePorIndice(${idx})"
        class="w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-2 cursor-pointer ${
          ativo ? 'bg-orange-50 border-amplaOrange' : 'bg-slate-50 border-slate-200 hover:border-amplaOrange'
        }">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="font-display text-[10px] font-bold px-1.5 py-0.5 rounded bg-amplaDark text-white">#${cod}</span>
            <span class="text-xs font-bold text-slate-800 truncate">${String(c.fornome || '').trim()}</span>
          </div>
          <p class="text-[11px] text-slate-500 mt-0.5">${String(c.forcnpj || '').trim() || 'Sem CPF/CNPJ'}</p>
        </div>
        <span class="text-xs font-bold text-amplaOrange shrink-0">${ativo ? 'Atual' : 'Escolher ›'}</span>
      </button>
    `;
  }).join('');
}

function selecionarClientePorIndice(idx) {
  const cli = clientesLista[idx];
  if (!cli) return;
  clienteSelecionado = cli;
  atualizarCardCliente();
  fecharModalClientes();
  exibirToast(`Cliente #${String(cli.forcodigo).trim()} selecionado.`, 'info');
}

async function buscarGruposApi() {
  try {
    const resp = await fetch('/api/grupos');
    const data = await resp.json();
    if (resp.ok && data.status === 'sucesso') {
      gruposLista = data.grupos || [];
      renderizarGrupos();
    }
  } catch (_) {
    exibirToast('Erro ao carregar grupos.', 'erro');
  }
}

function selecionarGrupo(chaveGrupo) {
  grupoSelecionado = chaveGrupo;
  renderizarGrupos();
  buscarProdutosApi();
}

function renderizarGrupos() {
  const container = document.getElementById('listaGrupos');
  if (!container) return;

  const botoes = [
    { chave: 'TODOS', nome: 'TODOS OS GRUPOS' },
    ...gruposLista.map(g => ({
      chave: String(g.grupochave ?? g.GRUPOCHAVE ?? '').trim(),
      nome: String(g.grupodescricao ?? g.GRUPODESCRICAO ?? '').trim()
    }))
  ];

  container.innerHTML = botoes.map(b => {
    const ativo = String(grupoSelecionado) === b.chave;
    const chaveEsc = b.chave.replace(/'/g, "\\'");
    return `
      <button type="button" onclick="selecionarGrupo('${chaveEsc}')"
        class="w-full text-left px-2.5 py-2.5 rounded-xl text-[11px] font-display font-bold leading-tight transition shadow-sm ${
          ativo
            ? 'bg-amplaOrange text-white ring-2 ring-amplaDark/20'
            : 'bg-amplaOrange/85 hover:bg-amplaOrange text-white'
        }">
        ${b.nome}
      </button>
    `;
  }).join('');
}

function limparBuscaProduto() {
  document.getElementById('inpBuscaProduto').value = '';
  buscarProdutosApi();
}

async function buscarProdutosApi() {
  const termo = document.getElementById('inpBuscaProduto').value.trim();
  document.getElementById('btnLimparBusca').classList.toggle('hidden', !termo);
  try {
    const params = new URLSearchParams();
    if (termo) params.set('busca', termo);
    if (grupoSelecionado && grupoSelecionado !== 'TODOS') params.set('grupo', grupoSelecionado);

    const query = params.toString();
    const url = query ? `/api/produtos?${query}` : '/api/produtos';
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao buscar produtos.', 'erro');
      return;
    }
    produtosLista = data.produtos || [];
    renderizarProdutos();
  } catch (_) {
    exibirToast('Falha ao buscar produtos no servidor.', 'erro');
  }
}

function renderizarProdutos() {
  const termo = document.getElementById('inpBuscaProduto').value.trim().toLowerCase();
  const filtrados = produtosLista.filter(p => {
    const chaveProd = String(p.grupochave ?? p.GRUPOCHAVE ?? '').trim();
    const matchGrupo = grupoSelecionado === 'TODOS' || chaveProd === String(grupoSelecionado).trim();
    const matchTexto = !termo ||
      String(p.prdcodigo ?? '').toLowerCase().includes(termo) ||
      String(p.prddescricao ?? '').toLowerCase().includes(termo);
    return matchGrupo && matchTexto;
  });

  const container = document.getElementById('listaProdutos');
  if (filtrados.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 text-center sm:col-span-2">
        <p class="text-xs font-semibold text-slate-500">Nenhum produto encontrado.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtrados.map(prod => {
    const codProd = String(prod.prdcodigo ?? '').trim();
    const codEsc = codProd.replace(/'/g, "\\'");
    const itemCarrinho = carrinho.find(i => String(i.codigo_produto).trim() === codProd);
    const qtdNoPedido = itemCarrinho ? itemCarrinho.quantidade : 0;
    const preco = Number(prod.prdprecovenda || 0);

    return `
      <article class="bg-white rounded-2xl border ${qtdNoPedido > 0 ? 'border-amplaOrange/70 ring-1 ring-amplaOrange/20' : 'border-slate-200'} shadow-sm p-3.5 flex items-center justify-between gap-2.5 transition">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">Cód. ${codProd}</span>
            ${prod.prdunidade ? `<span class="text-[10px] font-medium text-slate-400">${String(prod.prdunidade).trim()}</span>` : ''}
          </div>
          <h3 class="text-xs sm:text-sm font-bold text-slate-800 leading-snug line-clamp-2">${String(prod.prddescricao || '').trim()}</h3>
          <p class="font-display text-sm sm:text-base font-bold text-amplaDark mt-1">${formatarBRL(preco)}</p>
        </div>

        <div class="shrink-0">
          ${qtdNoPedido === 0
            ? `<button type="button" onclick="alterarQtdProduto('${codEsc}', 1)"
                class="px-3.5 py-2.5 rounded-xl bg-amplaOrange hover:bg-amplaOrangeHover text-white font-bold text-xs shadow-sm active:scale-95 transition">
                + Adicionar
              </button>`
            : `<div class="flex items-center bg-orange-50 border border-orange-200 rounded-xl p-1 gap-1">
                <button type="button" onclick="alterarQtdProduto('${codEsc}', -1)"
                  class="w-8 h-8 rounded-lg bg-white text-amplaDark font-bold text-sm shadow-sm active:scale-90 transition">−</button>
                <span class="w-7 text-center text-xs sm:text-sm font-bold text-amplaOrange">${qtdNoPedido}</span>
                <button type="button" onclick="alterarQtdProduto('${codEsc}', 1)"
                  class="w-8 h-8 rounded-lg bg-amplaOrange text-white font-bold text-sm shadow-sm active:scale-90 transition">+</button>
              </div>`
          }
        </div>
      </article>
    `;
  }).join('');
}

function alterarQtdProduto(codigoProduto, delta) {
  if (pedidoCancelado) {
    exibirToast('Este pedido está cancelado e não pode ser alterado.', 'erro');
    return;
  }
  const codStr = String(codigoProduto).trim();
  const prod = produtosLista.find(p => String(p.prdcodigo).trim() === codStr);
  if (!prod) return;

  const idx = carrinho.findIndex(i => String(i.codigo_produto).trim() === codStr);
  if (idx >= 0) {
    carrinho[idx].quantidade += delta;
    if (carrinho[idx].quantidade <= 0) carrinho.splice(idx, 1);
  } else if (delta > 0) {
    carrinho.push({
      codigo_produto: codStr,
      descricao_produto: String(prod.prddescricao || '').trim(),
      quantidade: delta,
      valor_unitario: Number(prod.prdprecovenda || 0)
    });
  }

  renderizarProdutos();
  atualizarCarrinhoUI();
}

function atualizarCarrinhoUI() {
  const totalUnidades = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
  const valorTotal = carrinho.reduce((acc, item) => acc + (item.quantidade * item.valor_unitario), 0);
  const labelItens = `${carrinho.length} ${carrinho.length === 1 ? 'item' : 'itens'}`;

  const badge = document.getElementById('badgeSacolaQtd');
  const rodape = document.getElementById('lblTotalRodape');
  const revTotal = document.getElementById('revTotalGeral');
  const revQtd = document.getElementById('revQtdItens');
  const deskQtd = document.getElementById('revQtdItensDesktop');
  const deskTotal = document.getElementById('revTotalDesktop');
  const btnDeskSalvar = document.getElementById('btnSalvarPedidoDesktop');

  if (badge) badge.textContent = totalUnidades;
  if (rodape) rodape.textContent = formatarBRL(valorTotal);
  if (revTotal) revTotal.textContent = formatarBRL(valorTotal);
  if (revQtd) revQtd.textContent = labelItens;
  if (deskQtd) deskQtd.textContent = labelItens;
  if (deskTotal) deskTotal.textContent = formatarBRL(valorTotal);
  if (btnDeskSalvar) btnDeskSalvar.disabled = pedidoCancelado;

  renderizarItensRevisao();
  renderizarItensDesktop();
}

function renderizarItensDesktop() {
  const container = document.getElementById('listaItensDesktop');
  if (!container) return;

  if (carrinho.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Adicione produtos para montar o pedido.</p>';
    return;
  }

  container.innerHTML = carrinho.map((item, idx) => {
    const subtotal = item.quantidade * item.valor_unitario;
    const codEsc = String(item.codigo_produto).replace(/'/g, "\\'");
    return `
      <div class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold text-slate-800 truncate">#${idx + 1} • ${item.descricao_produto}</p>
          <p class="text-[11px] text-slate-500">${item.quantidade} × ${formatarBRL(item.valor_unitario)} = <strong class="text-slate-800">${formatarBRL(subtotal)}</strong></p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="alterarQtdProduto('${codEsc}', -1)"
            class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-xs font-bold">−</button>
          <span class="w-5 text-center text-xs font-bold">${item.quantidade}</span>
          <button type="button" onclick="alterarQtdProduto('${codEsc}', 1)"
            class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-xs font-bold">+</button>
          <button type="button" onclick="alterarQtdProduto('${codEsc}', -${item.quantidade})"
            class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

function abrirModalRevisao() {
  document.getElementById('revCliente').textContent = clienteSelecionado
    ? `${String(clienteSelecionado.forcodigo).trim()} - ${String(clienteSelecionado.fornome).trim()}`
    : 'Não selecionado';
  document.getElementById('revCfop').textContent = document.getElementById('edtCFOP').value || '5102';

  const alertaRev = document.getElementById('alertaRevisaoCancelado');
  const btnSalvar = document.getElementById('btnSalvarPedido');
  const btnCancelar = document.getElementById('btnCancelarPedido');

  alertaRev.classList.toggle('hidden', !pedidoCancelado);
  btnSalvar.disabled = pedidoCancelado;
  btnCancelar.disabled = pedidoCancelado;
  btnCancelar.classList.toggle('opacity-50', pedidoCancelado);

  renderizarItensRevisao();
  document.getElementById('modalRevisao').classList.remove('hidden');
}

function fecharModalRevisao() {
  document.getElementById('modalRevisao').classList.add('hidden');
}

function renderizarItensRevisao() {
  const container = document.getElementById('listaItensRevisao');
  if (!container) return;
  if (carrinho.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 text-center">
        <p class="text-xs font-semibold text-slate-500">Nenhum item no pedido.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = carrinho.map((item, index) => {
    const subtotal = item.quantidade * item.valor_unitario;
    const codEsc = String(item.codigo_produto).replace(/'/g, "\\'");
    return `
      <div class="bg-white p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="font-display text-[10px] font-bold px-1.5 py-0.5 rounded bg-amplaDark text-white">#${index + 1}</span>
            <span class="text-[10px] font-semibold text-slate-400">Cód. ${item.codigo_produto}</span>
          </div>
          <p class="text-xs font-bold text-slate-800 truncate mt-0.5">${item.descricao_produto}</p>
          <p class="text-[11px] text-slate-500 mt-0.5">
            ${item.quantidade} × ${formatarBRL(item.valor_unitario)} = <strong class="text-slate-900">${formatarBRL(subtotal)}</strong>
          </p>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <div class="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
            <button type="button" onclick="alterarQtdProduto('${codEsc}', -1)"
              class="w-7 h-7 rounded-lg bg-white text-slate-800 font-bold text-xs shadow-sm">−</button>
            <span class="w-6 text-center text-xs font-bold text-slate-800">${item.quantidade}</span>
            <button type="button" onclick="alterarQtdProduto('${codEsc}', 1)"
              class="w-7 h-7 rounded-lg bg-white text-slate-800 font-bold text-xs shadow-sm">+</button>
          </div>
          <button type="button" onclick="alterarQtdProduto('${codEsc}', -${item.quantidade})"
            class="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

function atualizarStatusVisual(texto, cancelado) {
  const badge = document.getElementById('badgeStatusTop');
  const banner = document.getElementById('bannerPedidoCancelado');
  badge.textContent = texto;
  if (cancelado) {
    badge.className = 'text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/40 whitespace-nowrap';
    banner.classList.remove('hidden');
  } else {
    badge.className = 'text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 whitespace-nowrap';
    banner.classList.add('hidden');
  }
}

function novoPedido() {
  chavePedidoAtual = null;
  pedidoCancelado = false;
  carrinho = [];
  document.getElementById('edtSequencial').value = 'Automático';
  document.getElementById('edtNumPedido').value = 'Automático';
  atualizarStatusVisual('Novo Pedido', false);
  renderizarProdutos();
  atualizarCarrinhoUI();
  fecharModalRevisao();
  exibirToast('Novo pedido iniciado.', 'info');
}

async function salvarPedido() {
  if (pedidoCancelado) {
    exibirToast('Este pedido está cancelado e não pode ser alterado.', 'erro');
    return;
  }
  if (!clienteSelecionado) {
    fecharModalRevisao();
    exibirToast('Selecione um cliente (FORCODIGO) antes de gravar.', 'erro');
    return;
  }
  if (carrinho.length === 0) {
    fecharModalRevisao();
    exibirToast('Adicione pelo menos um item ao pedido.', 'erro');
    return;
  }

  const payload = {
    chave_pedido: chavePedidoAtual || 0,
    codigo_cliente: Number(clienteSelecionado.forcodigo),
    movcfop: document.getElementById('edtCFOP').value.trim() || '5102',
    movdata: document.getElementById('dtpDataPedido').value || null,
    movdatafechamento: document.getElementById('dtpDataFaturado').value || null,
    codigo_empresa: Number(document.getElementById('cbxEmpresa').value || 1),
    codigo_usuario: Number(document.getElementById('cbxUsuario').value || 1),
    itens: carrinho
  };

  const btn = document.getElementById('btnSalvarPedido');
  btn.disabled = true;

  try {
    const resp = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao gravar pedido.', 'erro');
      return;
    }
    chavePedidoAtual = data.chave_pedido;
    document.getElementById('edtSequencial').value = chavePedidoAtual;
    document.getElementById('edtNumPedido').value = chavePedidoAtual;
    atualizarStatusVisual(`Pedido #${chavePedidoAtual}`, false);
    fecharModalRevisao();
    exibirToast(data.mensagem || `Pedido #${chavePedidoAtual} gravado!`, 'sucesso');
  } catch (_) {
    exibirToast('Erro de comunicação ao gravar pedido.', 'erro');
  } finally {
    btn.disabled = pedidoCancelado;
  }
}

async function abrirModalPedidos() {
  const modal = document.getElementById('modalPedidos');
  const container = document.getElementById('listaPedidosModal');
  container.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Carregando pedidos...</p>';
  modal.classList.remove('hidden');

  try {
    const resp = await fetch('/api/pedidos');
    const data = await resp.json();
    const pedidos = (resp.ok && data.status === 'sucesso') ? (data.pedidos || []) : [];

    if (pedidos.length === 0) {
      container.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Nenhum pedido salvo encontrado na tabela MOVDOC.</p>';
    } else {
      container.innerHTML = pedidos.map(p => {
        const chave = Number(p.movchave ?? p.MOVCHAVE ?? 0);
        const canc = String(p.movcancelada ?? p.MOVCANCELADA ?? 'N').trim().toUpperCase() === 'S';
        const codCli = String(p.movclifor ?? p.MOVCLIFOR ?? '').trim();
        const nomeCli = String(p.cliente_nome ?? p.CLIENTE_NOME ?? 'Cliente').trim();
        const total = p.movtotal ?? p.MOVTOTAL ?? 0;
        const dataMov = String(p.movdata ?? p.MOVDATA ?? '').trim();

        return `
          <button type="button" onclick="carregarPedidoApi(${chave})"
            class="w-full text-left p-3.5 rounded-2xl border transition active:scale-[0.99] cursor-pointer ${
              canc ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-50 border-slate-200 hover:border-amplaOrange'
            }">
            <div class="flex items-center justify-between gap-2">
              <span class="font-display text-[11px] font-bold px-2 py-0.5 rounded-full ${
                canc ? 'bg-rose-600 text-white' : 'bg-amplaDark text-white'
              }">
                Pedido #${chave}${canc ? ' • Cancelado' : ''}
              </span>
              <span class="font-display text-xs font-bold text-slate-900">${formatarBRL(total)}</span>
            </div>
            <p class="text-xs font-bold text-slate-800 truncate mt-1.5">${codCli} - ${nomeCli}</p>
            <div class="flex items-center justify-between mt-1">
              <span class="text-[11px] text-slate-500">Data: ${dataMov}</span>
              <span class="text-[11px] font-bold text-amplaOrange">Abrir ›</span>
            </div>
          </button>
        `;
      }).join('');
    }
  } catch (_) {
    container.innerHTML = '<p class="text-xs text-rose-500 text-center py-6">Erro ao listar pedidos salvos.</p>';
  }
}

function fecharModalPedidos() {
  document.getElementById('modalPedidos').classList.add('hidden');
}

async function carregarPedidoApi(chave) {
  const id = Number(chave || 0);
  if (id <= 0) {
    exibirToast('Chave do pedido inválida.', 'erro');
    return;
  }
  try {
    const resp = await fetch(`/api/pedidos/${id}`);
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao carregar pedido.', 'erro');
      return;
    }

    const ped = data.pedido;
    chavePedidoAtual = Number(ped.movchave);
    pedidoCancelado = String(ped.movcancelada || 'N').trim().toUpperCase() === 'S';

    document.getElementById('edtSequencial').value = chavePedidoAtual;
    document.getElementById('edtNumPedido').value = String(ped.movdocumento || chavePedidoAtual).trim();
    if (ped.movcfop) document.getElementById('edtCFOP').value = String(ped.movcfop).trim();

    clienteSelecionado = {
      forcodigo: String(ped.movclifor ?? '').trim(),
      fornome: String(ped.fornome || 'Cliente').trim(),
      forcnpj: String(ped.forcnpj || '').trim(),
      forcidade: String(ped.forcidade || '').trim(),
      forestado: String(ped.forestado || '').trim()
    };
    atualizarCardCliente();

    carrinho = (data.itens || []).map(i => ({
      codigo_produto: String(i.itemproduto ?? '').trim(),
      descricao_produto: String(i.itemdescricao || '').trim(),
      quantidade: Number(i.itemquantia || 1),
      valor_unitario: Number(i.itemvalorunit || 0)
    }));

    atualizarStatusVisual(`Pedido #${chavePedidoAtual}${pedidoCancelado ? ' • Cancelado' : ''}`, pedidoCancelado);
    renderizarProdutos();
    atualizarCarrinhoUI();
    fecharModalPedidos();
    exibirToast(
      pedidoCancelado
        ? 'Este pedido está cancelado e não pode ser alterado.'
        : `Pedido #${chavePedidoAtual} carregado.`,
      pedidoCancelado ? 'erro' : 'info'
    );
  } catch (_) {
    exibirToast('Erro ao abrir pedido.', 'erro');
  }
}

function cancelarPedido() {
  if (!chavePedidoAtual) {
    abrirConfirmacao('Limpar pedido?', 'Deseja descartar os itens atuais?', () => novoPedido());
    return;
  }
  abrirConfirmacao(
    `Cancelar Pedido #${chavePedidoAtual}?`,
    'O pedido será marcado como cancelado e bloqueado para alteração.',
    async () => {
      try {
        const resp = await fetch(`/api/pedidos/${chavePedidoAtual}/cancelar`, { method: 'POST' });
        const data = await resp.json();
        if (!resp.ok || data.status !== 'sucesso') {
          exibirToast(data.mensagem || 'Erro ao cancelar pedido.', 'erro');
          return;
        }
        pedidoCancelado = true;
        atualizarStatusVisual(`Pedido #${chavePedidoAtual} • Cancelado`, true);
        atualizarCarrinhoUI();
        fecharModalRevisao();
        exibirToast(data.mensagem || 'Pedido cancelado.', 'erro');
      } catch (_) {
        exibirToast('Erro de rede ao cancelar pedido.', 'erro');
      }
    }
  );
}

function excluirPedido() {
  if (!chavePedidoAtual) {
    abrirConfirmacao('Limpar pedido?', 'Deseja limpar todos os itens da tela atual?', () => novoPedido());
    return;
  }
  abrirConfirmacao(
    `Excluir Pedido #${chavePedidoAtual}?`,
    'Esta ação removerá o pedido e seus itens da base.',
    async () => {
      try {
        const resp = await fetch(`/api/pedidos/${chavePedidoAtual}`, { method: 'DELETE' });
        const data = await resp.json();
        if (!resp.ok || data.status !== 'sucesso') {
          exibirToast(data.mensagem || 'Erro ao excluir pedido.', 'erro');
          return;
        }
        novoPedido();
        exibirToast(data.mensagem || 'Pedido excluído.', 'sucesso');
      } catch (_) {
        exibirToast('Erro de rede ao excluir pedido.', 'erro');
      }
    }
  );
}

function abrirConfirmacao(titulo, mensagem, onConfirm) {
  document.getElementById('confTitulo').textContent = titulo;
  document.getElementById('confMensagem').textContent = mensagem;
  callbackConfirmacao = onConfirm;
  document.getElementById('modalConfirmacao').classList.remove('hidden');
}

function fecharConfirmacao(confirmado) {
  document.getElementById('modalConfirmacao').classList.add('hidden');
  if (confirmado && typeof callbackConfirmacao === 'function') callbackConfirmacao();
  callbackConfirmacao = null;
}

function exibirToast(msg, tipo) {
  const toast = document.getElementById('toastFeedback');
  document.getElementById('toastTexto').textContent = msg;
  toast.classList.remove('hidden', 'bg-emerald-600', 'bg-rose-600', 'bg-amplaDark');
  toast.classList.add(tipo === 'sucesso' ? 'bg-emerald-600' : (tipo === 'erro' ? 'bg-rose-600' : 'bg-amplaDark'));
  clearTimeout(timerToast);
  timerToast = setTimeout(fecharToast, 3400);
}

function fecharToast() {
  document.getElementById('toastFeedback').classList.add('hidden');
}