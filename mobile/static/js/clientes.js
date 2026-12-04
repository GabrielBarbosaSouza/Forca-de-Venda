let cadastrosDB = [];
let codigoEditando = null;
let perfilFiltro = 'TODOS';
let complementaresAbertos = false;
let timerToast = null;
let callbackConfirmacao = null;

window.addEventListener('DOMContentLoaded', () => {
  buscarCadastrosApi();
});

function escolherTipoInicial(tipo) {
  const pessoaSelect = document.getElementById('tipo_pessoa');
  const contribSelect = document.getElementById('contribuinte_icms');
  if (tipo === 'F') {
    pessoaSelect.value = 'F';
    contribSelect.value = 'N';
  } else {
    pessoaSelect.value = 'J';
    contribSelect.value = 'C';
  }
  document.getElementById('modalTipoInicial').classList.add('hidden');
  document.getElementById('cpf_cnpj').focus();
}

function sincronizarContribuintePorPessoa() {
  const pessoa = document.getElementById('tipo_pessoa').value;
  const contrib = document.getElementById('contribuinte_icms');
  if (pessoa === 'F') {
    contrib.value = 'N';
  } else {
    contrib.value = 'C';
  }
}

function formatarCpfCnpjInput(input) {
  const digitos = input.value.replace(/\D/g, '').slice(0, 14);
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
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }
}

function formatarTelefoneInput(input, maxDigitos) {
  const digitos = input.value.replace(/\D/g, '').slice(0, maxDigitos);
  if (digitos.length <= 2) {
    input.value = digitos ? `(${digitos}` : '';
  } else if (digitos.length <= 6) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  } else if (maxDigitos === 10 || digitos.length <= 10) {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  } else {
    input.value = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
}

function toggleDrawer(abrir) {
  document.getElementById('drawerBackdrop').classList.toggle('hidden', !abrir);
  document.getElementById('drawerMenu').classList.toggle('-translate-x-full', !abrir);
}

function toggleComplementares() {
  complementaresAbertos = !complementaresAbertos;
  document.getElementById('painelComplementares').classList.toggle('hidden', !complementaresAbertos);
  document.getElementById('setaComplementares').classList.toggle('rotate-180', complementaresAbertos);
}

function focarBusca() {
  document.getElementById('inpBuscaCadastro').focus();
}

function limparBuscaCadastro() {
  document.getElementById('inpBuscaCadastro').value = '';
  buscarCadastrosApi();
}

function selecionarPerfil(perfil) {
  perfilFiltro = perfil;
  document.querySelectorAll('.perfil-btn').forEach(btn => {
    const ativo = btn.dataset.perfil === perfil;
    btn.className = `perfil-btn px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition ${
      ativo ? 'bg-amplaOrange text-white shadow-sm' : 'bg-amplaDark text-slate-200 hover:bg-amplaDarker'
    }`;
  });
  renderizarListaCadastros();
}

async function buscarCadastrosApi() {
  const busca = document.getElementById('inpBuscaCadastro').value.trim();
  document.getElementById('btnLimparBuscaCadastro').classList.toggle('hidden', !busca);

  try {
    const url = busca ? `/api/clientes?busca=${encodeURIComponent(busca)}` : '/api/clientes';
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso') {
      exibirToast(data.mensagem || 'Erro ao buscar cadastros.', 'erro');
      return;
    }
    cadastrosDB = data.clientes || [];
    renderizarListaCadastros();
  } catch (_) {
    exibirToast('Falha de comunicação com o servidor.', 'erro');
  }
}

function incluirCliente() {
  codigoEditando = null;
  document.getElementById('formCadastro').reset();
  document.getElementById('uf_doc').value = 'SP';
  document.getElementById('lblCodigoAtual').textContent = 'Sequencial: Automático';
  document.getElementById('badgeModoCadastro').textContent = 'Novo';
  document.getElementById('modalTipoInicial').classList.remove('hidden');
}

function cancelarEdicao() {
  incluirCliente();
}

async function editarCadastro(codigo) {
  try {
    const resp = await fetch(`/api/clientes/${codigo}`);
    const data = await resp.json();
    if (!resp.ok || data.status !== 'sucesso' || !data.cliente) {
      exibirToast(data.mensagem || 'Não foi possível carregar o cadastro.', 'erro');
      return;
    }

    const c = data.cliente;
    codigoEditando = c.forcodigo;
    document.getElementById('modalTipoInicial').classList.add('hidden');
    document.getElementById('lblCodigoAtual').textContent = `Sequencial: #${c.forcodigo}`;
    document.getElementById('badgeModoCadastro').textContent = `Editando #${c.forcodigo}`;

    formatarCpfCnpjInput(Object.assign(document.getElementById('cpf_cnpj'), { value: c.forcnpj || '' }));
    document.getElementById('uf_doc').value = (c.forestado || 'SP').trim();
    document.getElementById('nome_razao').value = c.fornome || '';
    document.getElementById('tipo_pessoa').value = (c.forfisjuridica || 'J').trim();
    document.getElementById('contribuinte_icms').value = (c.forcontribuinteicms || 'C').trim();
    document.getElementById('perfil_cadastro').value = (c.fortip || 'C').trim();
    document.getElementById('ddd_fone').value = (c.fordddfone || '').replace(/\D/g, '').slice(0, 2);
    formatarTelefoneInput(Object.assign(document.getElementById('telefone'), { value: c.forfone || '' }), 10);
    formatarTelefoneInput(Object.assign(document.getElementById('celular'), { value: c.forcelular || '' }), 11);
    document.getElementById('nome_fantasia').value = c.forfantasia || '';
    document.getElementById('rg_ie').value = c.foriestadual || '';
    document.getElementById('cep').value = (c.forcep || '').replace(/\D/g, '').slice(0, 8);
    document.getElementById('codigo_ibge').value = (c.forcodmunicipio || '').replace(/\D/g, '').slice(0, 7);
    document.getElementById('endereco').value = c.forendereco || '';
    document.getElementById('numero').value = c.fornumerocasa || '';
    document.getElementById('bairro').value = c.forbairro || '';
    document.getElementById('cidade').value = c.forcidade || '';
    document.getElementById('complemento').value = c.forcomplementoend || '';
    document.getElementById('contato').value = c.forcontato || '';

    const emailVal = (c.foremail || '').trim();
    document.getElementById('sem_email').checked = emailVal.toLowerCase() === 'np';
    document.getElementById('email').value = emailVal.toLowerCase() === 'np' ? '' : emailVal;

    window.scrollTo({ top: 0, behavior: 'smooth' });
    exibirToast(`Cadastro #${c.forcodigo} carregado para edição.`, 'info');
  } catch (_) {
    exibirToast('Erro ao consultar detalhes do cadastro.', 'erro');
  }
}

function excluirCadastro(codigo, nome) {
  abrirConfirmacao(
    `Excluir #${codigo}?`,
    `Deseja remover "${nome}" da base?`,
    async () => {
      try {
        const resp = await fetch(`/api/clientes/${codigo}`, { method: 'DELETE' });
        const data = await resp.json();
        if (!resp.ok || data.status !== 'sucesso') {
          exibirToast(data.mensagem || 'Não foi possível excluir.', 'erro');
          return;
        }
        if (codigoEditando === codigo) incluirCliente();
        await buscarCadastrosApi();
        exibirToast(data.mensagem || 'Cadastro excluído.', 'sucesso');
      } catch (_) {
        exibirToast('Erro de rede ao excluir cadastro.', 'erro');
      }
    }
  );
}

async function salvarCadastro(event) {
  event.preventDefault();
  const docLimpo = document.getElementById('cpf_cnpj').value.replace(/\D/g, '');
  const telLimpo = document.getElementById('telefone').value.replace(/\D/g, '').slice(0, 10);
  const celLimpo = document.getElementById('celular').value.replace(/\D/g, '').slice(0, 11);

  if (docLimpo.length < 11 || docLimpo.length > 14) {
    exibirToast('CPF deve ter 11 dígitos ou CNPJ 14 dígitos.', 'erro');
    return;
  }

  const payload = {
    codigo_cliente: codigoEditando || 0,
    forfisjuridica: document.getElementById('tipo_pessoa').value,
    forcontribuinteicms: document.getElementById('contribuinte_icms').value,
    forcnpj: docLimpo,
    forestado: (document.getElementById('uf_doc').value.trim() || 'SP').toUpperCase(),
    foriestadual: document.getElementById('rg_ie').value.trim(),
    fornome: document.getElementById('nome_razao').value.trim(),
    forfantasia: document.getElementById('nome_fantasia').value.trim(),
    fortip: document.getElementById('perfil_cadastro').value,
    forcep: document.getElementById('cep').value.replace(/\D/g, '').slice(0, 8),
    forbairro: document.getElementById('bairro').value.trim(),
    forcodmunicipio: document.getElementById('codigo_ibge').value.replace(/\D/g, '').slice(0, 7),
    forcidade: document.getElementById('cidade').value.trim(),
    forendereco: document.getElementById('endereco').value.trim(),
    fornumerocasa: document.getElementById('numero').value.trim(),
    forcomplementoend: document.getElementById('complemento').value.trim(),
    forcontato: document.getElementById('contato').value.trim(),
    fordddfone: document.getElementById('ddd_fone').value.replace(/\D/g, '').slice(0, 2),
    forfone: telLimpo,
    forcelular: celLimpo,
    sem_email: document.getElementById('sem_email').checked,
    foremail: document.getElementById('email').value.trim()
  };

  const btn = document.getElementById('btnSalvarCadastro');
  btn.disabled = true;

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

    codigoEditando = data.codigo_cliente;
    document.getElementById('lblCodigoAtual').textContent = `Sequencial: #${codigoEditando}`;
    document.getElementById('badgeModoCadastro').textContent = `Editando #${codigoEditando}`;
    await buscarCadastrosApi();
    exibirToast(data.mensagem || 'Cadastro salvo com sucesso!', 'sucesso');
  } catch (_) {
    exibirToast('Erro de comunicação ao salvar cadastro.', 'erro');
  } finally {
    btn.disabled = false;
  }
}

function renderizarListaCadastros() {
  const termo = document.getElementById('inpBuscaCadastro').value.trim().toLowerCase();

  const filtrados = cadastrosDB.filter(c => {
    const perfil = (c.fortip || 'C').trim().toUpperCase();
    const matchPerfil =
      perfilFiltro === 'TODOS' ||
      perfil === perfilFiltro ||
      (perfilFiltro !== 'I' && perfil === 'A');

    const matchTexto = !termo ||
      String(c.forcodigo ?? '').includes(termo) ||
      (c.fornome || '').toLowerCase().includes(termo) ||
      (c.forfantasia || '').toLowerCase().includes(termo) ||
      (c.forcnpj || '').toLowerCase().includes(termo) ||
      (c.forcidade || '').toLowerCase().includes(termo);

    return matchPerfil && matchTexto;
  });

  document.getElementById('contadorCadastros').textContent =
    `${filtrados.length} ${filtrados.length === 1 ? 'registro' : 'registros'}`;

  const container = document.getElementById('listaCadastros');
  if (filtrados.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 text-center sm:col-span-2 lg:col-span-1">
        <p class="text-xs font-semibold text-slate-500">Nenhum cadastro encontrado.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtrados.map(c => {
    const perfil = (c.fortip || 'C').trim().toUpperCase();
    const tagPerfil = perfil === 'F' ? 'Fornecedor' : (perfil === 'A' ? 'Ambos' : (perfil === 'I' ? 'Prospect' : 'Cliente'));
    const local = c.forcidade ? `${c.forcidade}${c.forestado ? '/' + c.forestado : ''}` : '';
    const linhaInfo = [c.forcnpj, local].filter(Boolean).join(' • ');
    const nomeEscapado = (c.fornome || '').replace(/'/g, "\\'");

    return `
      <article class="bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 flex items-center justify-between gap-2.5 hover:border-amplaOrange/60 transition">
        <div onclick="editarCadastro(${c.forcodigo})" class="min-w-0 flex-1 cursor-pointer">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="font-display text-[10px] font-bold px-1.5 py-0.5 rounded bg-amplaDark text-white">#${c.forcodigo}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-amplaOrange border border-orange-200">${tagPerfil}</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">${c.fornome || ''}</p>
          <p class="text-[11px] text-slate-500 truncate mt-0.5">${linhaInfo}</p>
          ${c.forcelular ? `<p class="text-[11px] text-slate-400 truncate">${c.forcelular}</p>` : ''}
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="editarCadastro(${c.forcodigo})"
            class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition">
            Editar
          </button>
          <button type="button" onclick="excluirCadastro(${c.forcodigo}, '${nomeEscapado}')" title="Excluir"
            class="px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition font-bold text-xs">
            ✕
          </button>
        </div>
      </article>
    `;
  }).join('');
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

function aplicarMascaraCEP(input) {
  const digitos = String(input.value || '').replace(/\D/g, '').slice(0, 8);
  input.value = digitos.length > 5
    ? `${digitos.slice(0, 5)}-${digitos.slice(5)}`
    : digitos;
}

function alternarNaoPossuiEmail(checkbox) {
  const inpEmail = document.getElementById('edtEmail');
  if (!inpEmail) return;

  if (checkbox.checked) {
    inpEmail.value = 'np';
    inpEmail.readOnly = true;
    inpEmail.classList.remove('text-slate-800', 'bg-slate-50');
    inpEmail.classList.add('text-rose-600', 'font-bold', 'bg-rose-50/60');
  } else {
    if (inpEmail.value.trim().toLowerCase() === 'np') {
      inpEmail.value = '';
    }
    inpEmail.readOnly = false;
    inpEmail.classList.remove('text-rose-600', 'font-bold', 'bg-rose-50/60');
    inpEmail.classList.add('text-slate-800', 'bg-slate-50');
  }
}