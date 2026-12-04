let cadastrosLista = [];
let filtroTipoAtual = 'TODOS';
let timerToast = null;

window.addEventListener('DOMContentLoaded', () => {
  carregarCadastros();
});

function toggleDrawer(abrir) {
  const backdrop = document.getElementById('drawerBackdrop');
  const drawer = document.getElementById('drawerMenu');
  if (!backdrop || !drawer) return;
  backdrop.classList.toggle('hidden', !abrir);
  drawer.classList.toggle('-translate-x-full', !abrir);
}

function abrirModalTipoCliente() {
  limparFormulario();
  document.getElementById('modalTipoCliente').classList.remove('hidden');
}

function escolherTipoInicial(tipo) {
  const selPessoa = document.getElementById('forfisjuridica');
  const selContrib = document.getElementById('forcontribuinteicms');
  selPessoa.value = tipo;
  selContrib.value = tipo === 'F' ? 'N' : 'C';
  document.getElementById('modalTipoCliente').classList.add('hidden');
  document.getElementById('forcnpj').focus();
}

function aoMudarPessoaTipo() {
  const tipo = document.getElementById('forfisjuridica').value;
  document.getElementById('forcontribuinteicms').value = tipo === 'F' ? 'N' : 'C';
}

/* Máscaras numéricas estritas */
const apenasDigitos = (valor, limite) =>
  String(valor || '').replace(/\D/g, '').slice(0, limite);

function aplicarMascaraCpfCnpj(input) {
  const digitos = apenasDigitos(input.value, 14);
  if (digitos.length <= 11) {
    input.value = digitos
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  } else {
    input.value = digitos
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
}

function aplicarMascaraCEP(input) {
  const digitos = apenasDigitos(input.value, 8);
  input.value = digitos.length > 5
    ? `${digitos.slice(0, 5)}-${digitos.slice(5)}`
    : digitos;
}

function aplicarMascaraTelefone(input) {
  const digitos = apenasDigitos(input.value, 10);
  if (digitos.length > 6) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  } else if (digitos.length > 2) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  } else if (digitos.length > 0) {
    input.value = `(${digitos}`;
  } else {
    input.value = '';
  }
}

function aplicarMascaraCelular(input) {
  const digitos = apenasDigitos(input.value, 11);
  if (digitos.length > 7) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  } else if (digitos.length > 2) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  } else if (digitos.length > 0) {
    input.value = `(${digitos}`;
  } else {
    input.value = '';
  }
}

function alternarNaoPossuiEmail(checkbox) {
  const inpEmail = document.getElementById('foremail');
  if (!inpEmail) return;

  if (checkbox.checked) {
    inpEmail.value = 'np';
    inpEmail.readOnly = true;
    inpEmail.classList.remove('text-slate-800', 'font-medium');
    inpEmail.classList.add('text-rose-600', 'font-bold');
  } else {
    if (inpEmail.value.trim().toLowerCase() === 'np') {
      inpEmail.value = '';
    }
    inpEmail.readOnly = false;
    inpEmail.classList.remove('text-rose-600', 'font-bold');
    inpEmail.classList.add('text-slate-800', 'font-medium');
  }
}

function limparFormulario() {
  document.getElementById('formCliente').reset();
  document.getElementById('forcodigo').value = '';
  document.getElementById('forestado').value = 'SP';
  document.getElementById('lblSequencial').textContent = 'Sequencial: Automático';

  const chk = document.getElementById('chkNaoPossuiEmail');
  chk.checked = false;
  alternarNaoPossuiEmail(chk);
}

function filtrarPorTipo(tipo) {
  filtroTipoAtual = tipo;
  document.querySelectorAll('.btn-filtro').forEach(btn => {
    const ativo = btn.dataset.filtro === tipo;
    btn.className = ativo
      ? 'btn-filtro px-3 py-1.5 rounded-full text-xs font-bold bg-amplaOrange text-white'
      : 'btn-filtro px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200';
  });
  renderizarListaCadastros();
}

async function carregarCadastros() {
  const busca = document.getElementById('inpBuscaCadastro').value.trim();
  try {
    const url = busca ? `/api/clientes?busca=${encodeURIComponent(busca)}` : '/api/clientes';
    const resp = await fetch(url);
    const data = await resp.json();
    cadastrosLista = (resp.ok && data.status === 'sucesso') ? (data.clientes || []) : [];
    renderizarListaCadastros();
  } catch (_) {
    exibirToast('Erro ao carregar cadastros.', 'erro');
  }
}

function renderizarListaCadastros() {
  const filtrados = cadastrosLista.filter(c => {
    if (filtroTipoAtual === 'TODOS') return true;
    return String(c.fortip || 'C').trim().toUpperCase() === filtroTipoAtual;
  });

  document.getElementById('lblTotalRegistros').textContent =
    `${filtrados.length} ${filtrados.length === 1 ? 'registro' : 'registros'}`;

  const container = document.getElementById('listaCadastros');
  if (filtrados.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-8">Nenhum cadastro encontrado.</p>';
    return;
  }

  const mapaTipo = { C: 'Cliente', F: 'Fornecedor', A: 'Ambos' };

  container.innerHTML = filtrados.map((c, idx) => {
    const cod = String(c.forcodigo ?? '').trim();
    const tip = String(c.fortip || 'C').trim().toUpperCase();
    const cnpj = String(c.forcnpj || '').trim();
    const cidade = String(c.forcidade || '').trim();
    const uf = String(c.forestado || '').trim();
    const fone = String(c.forcelular || c.forfone || '').trim();

    return `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amplaDark text-white">#${cod}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-amplaOrange">${mapaTipo[tip] || 'Cliente'}</span>
          </div>
          <p class="text-xs font-bold text-slate-800 truncate">${String(c.fornome || '').trim()}</p>
          <p class="text-[11px] text-slate-500 truncate">${[cnpj, cidade && uf ? `${cidade}/${uf}` : cidade].filter(Boolean).join(' • ')}</p>
          ${fone ? `<p class="text-[11px] text-slate-400">${fone}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="editarCadastroPorIndice(${idx})"
            class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-amplaOrange text-xs font-bold text-slate-700">
            Editar
          </button>
          <button type="button" onclick="excluirCadastro(${cod})"
            class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">
            ✕
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function editarCadastroPorIndice(idx) {
  const filtrados = cadastrosLista.filter(c => {
    if (filtroTipoAtual === 'TODOS') return true;
    return String(c.fortip || 'C').trim().toUpperCase() === filtroTipoAtual;
  });
  const item = filtrados[idx];
  if (!item) return;

  try {
    const resp = await fetch(`/api/clientes/${item.forcodigo}`);
    const data = await resp.json();
    const cli = (resp.ok && data.status === 'sucesso' && data.cliente) ? data.cliente : item;

    document.getElementById('forcodigo').value = String(cli.forcodigo ?? '').trim();
    document.getElementById('lblSequencial').textContent = `Sequencial: #${String(cli.forcodigo ?? '').trim()}`;

    const inpCnpj = document.getElementById('forcnpj');
    inpCnpj.value = String(cli.forcnpj || '').trim();
    aplicarMascaraCpfCnpj(inpCnpj);

    document.getElementById('forestado').value = String(cli.forestado || 'SP').trim().toUpperCase();
    document.getElementById('fornome').value = String(cli.fornome || '').trim();
    document.getElementById('forfantasia').value = String(cli.forfantasia || '').trim();
    document.getElementById('forfisjuridica').value = String(cli.forfisjuridica || 'F').trim().toUpperCase();
    document.getElementById('forcontribuinteicms').value = String(cli.forcontribuinteicms || 'N').trim().toUpperCase();
    document.getElementById('fortip').value = String(cli.fortip || 'C').trim().toUpperCase();
    document.getElementById('fordddfone').value = String(cli.fordddfone || '').replace(/\D/g, '').slice(0, 2);

    const inpFone = document.getElementById('forfone');
    inpFone.value = String(cli.forfone || '').trim();
    aplicarMascaraTelefone(inpFone);

    const inpCel = document.getElementById('forcelular');
    inpCel.value = String(cli.forcelular || '').trim();
    aplicarMascaraCelular(inpCel);

    document.getElementById('forcontato').value = String(cli.forcontato || '').trim();

    const emailVal = String(cli.foremail || '').trim();
    const chk = document.getElementById('chkNaoPossuiEmail');
    if (emailVal.toLowerCase() === 'np') {
      chk.checked = true;
      alternarNaoPossuiEmail(chk);
    } else {
      chk.checked = false;
      alternarNaoPossuiEmail(chk);
      document.getElementById('foremail').value = emailVal;
    }

    const inpCep = document.getElementById('forcep');
    inpCep.value = String(cli.forcep || '').trim();
    aplicarMascaraCEP(inpCep);

    document.getElementById('forcodmunicipio').value = String(cli.forcodmunicipio || '').replace(/\D/g, '').slice(0, 7);
    document.getElementById('foriestadual').value = String(cli.foriestadual || '').trim();
    document.getElementById('forendereco').value = String(cli.forendereco || '').trim();
    document.getElementById('fornumerocasa').value = String(cli.fornumerocasa || '').trim();
    document.getElementById('forbairro').value = String(cli.forbairro || '').trim();
    document.getElementById('forcidade').value = String(cli.forcidade || '').trim();
    document.getElementById('forcomplementoend').value = String(cli.forcomplementoend || '').trim();

    document.getElementById('modalTipoCliente').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (_) {
    exibirToast('Erro ao carregar dados do cadastro.', 'erro');
  }
}

async function salvarCadastro(event) {
  event.preventDefault();

  const semEmail = document.getElementById('chkNaoPossuiEmail').checked;
  const payload = {
    forcodigo: Number(document.getElementById('forcodigo').value || 0),
    forcnpj: apenasDigitos(document.getElementById('forcnpj').value, 14),
    fordddfone: apenasDigitos(document.getElementById('fordddfone').value, 2),
    forfone: apenasDigitos(document.getElementById('forfone').value, 10),
    forcelular: apenasDigitos(document.getElementById('forcelular').value, 11),
    forcep: apenasDigitos(document.getElementById('forcep').value, 8),
    forcodmunicipio: apenasDigitos(document.getElementById('forcodmunicipio').value, 7),
    forestado: document.getElementById('forestado').value.trim().toUpperCase(),
    fornome: document.getElementById('fornome').value.trim(),
    forfantasia: document.getElementById('forfantasia').value.trim(),
    forfisjuridica: document.getElementById('forfisjuridica').value,
    forcontribuinteicms: document.getElementById('forcontribuinteicms').value,
    fortip: document.getElementById('fortip').value,
    forcontato: document.getElementById('forcontato').value.trim(),
    foremail: semEmail ? 'np' : document.getElementById('foremail').value.trim(),
    foriestadual: document.getElementById('foriestadual').value.trim(),
    forendereco: document.getElementById('forendereco').value.trim(),
    fornumerocasa: document.getElementById('fornumerocasa').value.trim(),
    forbairro: document.getElementById('forbairro').value.trim(),
    forcidade: document.getElementById('forcidade').value.trim(),
    forcomplementoend: document.getElementById('forcomplementoend').value.trim()
  };

  try {
    const resp = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao salvar cadastro.', 'erro');
      return;
    }
    exibirToast(data.mensagem || 'Cadastro salvo com sucesso!', 'sucesso');
    limparFormulario();
    carregarCadastros();
  } catch (_) {
    exibirToast('Erro de comunicação ao salvar cadastro.', 'erro');
  }
}

async function excluirCadastro(forcodigo) {
  if (!confirm(`Deseja excluir o cadastro #${forcodigo}?`)) return;
  try {
    const resp = await fetch(`/api/clientes/${forcodigo}`, { method: 'DELETE' });
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao excluir cadastro.', 'erro');
      return;
    }
    exibirToast(data.mensagem || 'Cadastro excluído.', 'sucesso');
    carregarCadastros();
  } catch (_) {
    exibirToast('Erro de comunicação ao excluir.', 'erro');
  }
}

function exibirToast(msg, tipo) {
  const toast = document.getElementById('toastFeedback');
  document.getElementById('toastTexto').textContent = msg;
  toast.classList.remove('hidden', 'bg-emerald-600', 'bg-rose-600', 'bg-amplaDark');
  toast.classList.add(tipo === 'sucesso' ? 'bg-emerald-600' : (tipo === 'erro' ? 'bg-rose-600' : 'bg-amplaDark'));
  clearTimeout(timerToast);
  timerToast = setTimeout(() => toast.classList.add('hidden'), 3200);
}