let cadastrosLista = [];
let filtroTipoAtual = 'TODOS';
let timerToast = null;
let codigoDuplicadoPendente = null;

const CAMPOS_MAIUSCULOS = [
  'fornome',
  'forfantasia',
  'foriestadual',
  'forestado',
  'forbairro',
  'forcidade',
  'forendereco',
  'fornumerocasa',
  'forcomplementoend',
  'forcontato'
];

function escHtmlCliente(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

window.addEventListener('DOMContentLoaded', () => {
  configurarEventosCampos();
  carregarCadastros();
  atualizarEstadoDocumento();
});

function configurarEventosCampos() {
  CAMPOS_MAIUSCULOS.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const pos = el.selectionStart;
      el.value = el.value.toUpperCase();
      if (typeof pos === 'number' && el.type === 'text') {
        el.setSelectionRange(pos, pos);
      }
    });
  });

  const inpCnpj = document.getElementById('forcnpj');
  if (inpCnpj) {
    inpCnpj.addEventListener('input', () => {
      aplicarMascaraCpfCnpj(inpCnpj);
      atualizarEstadoDocumento();
    });
    inpCnpj.addEventListener('blur', async () => {
      await verificarDocumentoEBuscarDados();
    });
  }

  const inpCep = document.getElementById('forcep');
  if (inpCep) {
    inpCep.addEventListener('input', () => aplicarMascaraCEP(inpCep));
    inpCep.addEventListener('blur', async () => {
      await buscarCepAutomatico();
    });
  }

  const chkIncompleto = document.getElementById('chkCadastroIncompleto');
  if (chkIncompleto) {
    chkIncompleto.addEventListener('change', aplicarModoCadastroIncompleto);
  }
}

function toggleDrawer(abrir) {
  const backdrop = document.getElementById('drawerBackdrop');
  const drawer = document.getElementById('drawerMenu');
  if (!backdrop || !drawer) return;
  backdrop.classList.toggle('hidden', !abrir);
  drawer.classList.toggle('-translate-x-full', !abrir);
}

function abrirModalTipoCliente() {
  limparFormulario();
  document.getElementById('modalTipoCliente')?.classList.remove('hidden');
}

function escolherTipoInicial(tipo) {
  const selPessoa = document.getElementById('forfisjuridica');
  const selContrib = document.getElementById('forcontribuinteicms');
  if (selPessoa) {
    selPessoa.disabled = false;
    selPessoa.value = tipo;
  }
  if (selContrib) {
    selContrib.value = tipo === 'F' ? 'N' : 'C';
  }
  document.getElementById('modalTipoCliente')?.classList.add('hidden');
  atualizarEstadoDocumento();
  document.getElementById('forcnpj')?.focus();
}

function aoMudarPessoaTipo() {
  const selPessoa = document.getElementById('forfisjuridica');
  const inpDoc = document.getElementById('forcnpj');
  const tipo = selPessoa?.value || 'F';

  const docAtual = apenasDigitos(inpDoc?.value || '', 14);
  if (docAtual.length > 0) {
    if (tipo === 'F' && docAtual.length > 11) {
      exibirToast('Há um CNPJ preenchido. Limpe o campo para alterar para Pessoa Física.', 'erro');
      selPessoa.value = 'J';
      return;
    }
    if (tipo === 'J' && docAtual.length <= 11) {
      exibirToast('Há um CPF preenchido. Limpe o campo para alterar para Pessoa Jurídica.', 'erro');
      selPessoa.value = 'F';
      return;
    }
  }

  const selContrib = document.getElementById('forcontribuinteicms');
  if (selContrib) {
    selContrib.value = tipo === 'F' ? 'N' : 'C';
  }
  atualizarEstadoDocumento();
}

function atualizarEstadoDocumento() {
  const selPessoa = document.getElementById('forfisjuridica');
  const inpDoc = document.getElementById('forcnpj');
  const lblDoc = document.getElementById('lblCpfCnpj');
  if (!selPessoa || !inpDoc) return;

  const tipo = selPessoa.value || 'F';
  const digitos = apenasDigitos(inpDoc.value, 14);

  if (tipo === 'F') {
    inpDoc.maxLength = 14;
    inpDoc.placeholder = '000.000.000-00';
    if (lblDoc) lblDoc.textContent = 'CPF';
    if (digitos.length > 11) {
      inpDoc.value = '';
      aplicarMascaraCpfCnpj(inpDoc);
    }
  } else {
    inpDoc.maxLength = 18;
    inpDoc.placeholder = '00.000.000/0000-00';
    if (lblDoc) lblDoc.textContent = 'CNPJ';
  }

  selPessoa.disabled = digitos.length > 0;
}

function limparDocumentoECarregarTipo() {
  const inpDoc = document.getElementById('forcnpj');
  const selPessoa = document.getElementById('forfisjuridica');
  if (inpDoc) inpDoc.value = '';
  if (selPessoa) selPessoa.disabled = false;
  ocultarAlertaDuplicado();
  atualizarEstadoDocumento();
  inpDoc?.focus();
}

function aplicarModoCadastroIncompleto() {
  const incompleto = !!document.getElementById('chkCadastroIncompleto')?.checked;
  const aviso = document.getElementById('avisoCadastroIncompleto');
  if (aviso) aviso.classList.toggle('hidden', !incompleto);

  const inpDoc = document.getElementById('forcnpj');
  const lblDoc = document.getElementById('lblCpfCnpj');
  if (inpDoc) inpDoc.required = !incompleto;
  if (lblDoc) {
    const tipo = document.getElementById('forfisjuridica')?.value || 'F';
    const base = tipo === 'F' ? 'CPF' : 'CNPJ';
    lblDoc.textContent = incompleto ? `${base} (Opcional)` : `${base} *`;
  }
}

const apenasDigitos = (valor, limite) => {
  const s = String(valor || '').replace(/\D/g, '');
  return typeof limite === 'number' ? s.slice(0, limite) : s;
};

function aplicarMascaraCpfCnpj(input) {
  const tipo = document.getElementById('forfisjuridica')?.value || 'F';
  const maxDigitos = tipo === 'F' ? 11 : 14;
  const digitos = apenasDigitos(input.value, maxDigitos);

  if (tipo === 'F' || digitos.length <= 11) {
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

function validarCpf(cpf) {
  const d = apenasDigitos(cpf, 11);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(d[i]) * (10 - i);
  let r1 = (soma * 10) % 11;
  if (r1 === 10) r1 = 0;
  if (r1 !== Number(d[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(d[i]) * (11 - i);
  let r2 = (soma * 10) % 11;
  if (r2 === 10) r2 = 0;
  return r2 === Number(d[10]);
}

function validarCnpj(cnpj) {
  const d = apenasDigitos(cnpj, 14);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let soma = 0;
  for (let i = 0; i < 12; i++) soma += Number(d[i]) * p1[i];
  let r1 = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  if (r1 !== Number(d[12])) return false;

  const p2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  soma = 0;
  for (let i = 0; i < 13; i++) soma += Number(d[i]) * p2[i];
  let r2 = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  return r2 === Number(d[13]);
}

function validarEmail(email, permitirNp = false) {
  const limpo = String(email || '').trim();
  if (!limpo) return true;
  if (permitirNp && limpo.toLowerCase() === 'np') return true;
  if (limpo.length > 80) return false;
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(limpo);
}

function mostrarAlertaDuplicado(mensagem, forcodigo) {
  codigoDuplicadoPendente = forcodigo;
  const box = document.getElementById('alertaDuplicado');
  const txt = document.getElementById('textoAlertaDuplicado');
  if (txt) txt.textContent = mensagem;
  if (box) box.classList.remove('hidden');
}

function ocultarAlertaDuplicado() {
  codigoDuplicadoPendente = null;
  document.getElementById('alertaDuplicado')?.classList.add('hidden');
}

async function editarCadastroDuplicado() {
  if (!codigoDuplicadoPendente) return;
  const cod = codigoDuplicadoPendente;
  ocultarAlertaDuplicado();
  await carregarCadastroPorCodigo(cod);
}

async function buscarCepAutomatico(cepInformado = null) {
  const inpCep = document.getElementById('forcep');
  const cep = apenasDigitos(cepInformado ?? inpCep?.value ?? '', 8);
  if (cep.length !== 8) return;

  try {
    const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!resp.ok) return;
    const data = await resp.json();
    if (!data || data.erro) return;

    const elEnd = document.getElementById('forendereco');
    const elBairro = document.getElementById('forbairro');
    const elCidade = document.getElementById('forcidade');
    const elUf = document.getElementById('forestado');
    const elIbge = document.getElementById('forcodmunicipio');

    if (elEnd && data.logradouro) elEnd.value = String(data.logradouro).toUpperCase().slice(0, 90);
    if (elBairro && data.bairro) elBairro.value = String(data.bairro).toUpperCase().slice(0, 40);
    if (elCidade && data.localidade) elCidade.value = String(data.localidade).toUpperCase().slice(0, 60);
    if (elUf && data.uf) elUf.value = String(data.uf).toUpperCase().slice(0, 2);
    if (elIbge && data.ibge) elIbge.value = apenasDigitos(data.ibge, 7);
  } catch (_) {}
}

async function verificarDocumentoEBuscarDados() {
  const doc = apenasDigitos(document.getElementById('forcnpj')?.value || '', 14);
  const forcodigoAtual = Number(document.getElementById('forcodigo')?.value || 0);
  const selPessoa = document.getElementById('forfisjuridica');

  if (!doc) {
    ocultarAlertaDuplicado();
    return;
  }

  if (doc.length === 11 && selPessoa && selPessoa.value !== 'F') {
    selPessoa.value = 'F';
    aoMudarPessoaTipo();
  } else if (doc.length === 14 && selPessoa && selPessoa.value !== 'J') {
    selPessoa.value = 'J';
    aoMudarPessoaTipo();
  }

  try {
    const params = new URLSearchParams({ documento: doc });
    if (forcodigoAtual > 0) params.set('ignorar_codigo', String(forcodigoAtual));
    const respDup = await fetch(`/api/clientes/verificar-documento?${params.toString()}`);
    const dataDup = await respDup.json().catch(() => ({}));
    if (respDup.ok && dataDup.duplicado && dataDup.cadastro) {
      mostrarAlertaDuplicado(
        `CPF/CNPJ já cadastrado no registro #${dataDup.cadastro.forcodigo} (${dataDup.cadastro.fornome || ''}).`,
        dataDup.cadastro.forcodigo
      );
      return;
    } else {
      ocultarAlertaDuplicado();
    }
  } catch (_) {}

  if (doc.length === 14 && validarCnpj(doc) && forcodigoAtual === 0) {
    try {
      const resp = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${doc}`);
      if (!resp.ok) return;
      const emp = await resp.json();

      const elNome = document.getElementById('fornome');
      const elFant = document.getElementById('forfantasia');
      const elCep = document.getElementById('forcep');
      const elEnd = document.getElementById('forendereco');
      const elNum = document.getElementById('fornumerocasa');
      const elComp = document.getElementById('forcomplementoend');
      const elBairro = document.getElementById('forbairro');
      const elCidade = document.getElementById('forcidade');
      const elUf = document.getElementById('forestado');
      const elFone = document.getElementById('forfone');

      if (elNome && emp.razao_social && !elNome.value.trim()) {
        elNome.value = String(emp.razao_social).toUpperCase().slice(0, 60);
      }
      if (elFant && (emp.nome_fantasia || emp.razao_social) && !elFant.value.trim()) {
        elFant.value = String(emp.nome_fantasia || emp.razao_social).toUpperCase().slice(0, 60);
      }
      if (elNum && emp.numero && !elNum.value.trim()) {
        elNum.value = String(emp.numero).toUpperCase().slice(0, 10);
      }
      if (elComp && emp.complemento && !elComp.value.trim()) {
        elComp.value = String(emp.complemento).toUpperCase().slice(0, 60);
      }
      if (elBairro && emp.bairro && !elBairro.value.trim()) {
        elBairro.value = String(emp.bairro).toUpperCase().slice(0, 40);
      }
      if (elCidade && emp.municipio && !elCidade.value.trim()) {
        elCidade.value = String(emp.municipio).toUpperCase().slice(0, 60);
      }
      if (elUf && emp.uf) {
        elUf.value = String(emp.uf).toUpperCase().slice(0, 2);
      }
      if (elFone && emp.ddd_telefone_1 && !elFone.value.trim()) {
        elFone.value = apenasDigitos(emp.ddd_telefone_1, 10);
        aplicarMascaraTelefone(elFone);
      }
      if (elCep && emp.cep) {
        elCep.value = apenasDigitos(emp.cep, 8);
        aplicarMascaraCEP(elCep);
        await buscarCepAutomatico(emp.cep);
      }
    } catch (_) {}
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
  document.getElementById('formCliente')?.reset();
  document.getElementById('forcodigo').value = '';
  document.getElementById('forestado').value = 'SP';
  document.getElementById('lblSequencial').textContent = 'Sequencial: Automático';
  const selPessoa = document.getElementById('forfisjuridica');
  if (selPessoa) selPessoa.disabled = false;

  ocultarAlertaDuplicado();

  const chkEmail = document.getElementById('chkNaoPossuiEmail');
  if (chkEmail) {
    chkEmail.checked = false;
    alternarNaoPossuiEmail(chkEmail);
  }

  aplicarModoCadastroIncompleto();
  atualizarEstadoDocumento();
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
  const busca = (document.getElementById('inpBuscaCadastro')?.value || '').trim();
  try {
    const url = busca ? `/api/clientes?busca=${encodeURIComponent(busca)}` : '/api/clientes';
    const resp = await fetch(url);
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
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

  const lblTotal = document.getElementById('lblTotalRegistros');
  if (lblTotal) {
    lblTotal.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'registro' : 'registros'}`;
  }

  const container = document.getElementById('listaCadastros');
  if (!container) return;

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
    const local = [cnpj, cidade && uf ? `${cidade}/${uf}` : cidade].filter(Boolean).join(' • ');

    return `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amplaDark text-white">#${escHtmlCliente(cod)}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-amplaOrange">${escHtmlCliente(mapaTipo[tip] || 'Cliente')}</span>
          </div>
          <p class="text-xs font-bold text-slate-800 truncate">${escHtmlCliente(String(c.fornome || '').trim())}</p>
          <p class="text-[11px] text-slate-500 truncate">${escHtmlCliente(local)}</p>
          ${fone ? `<p class="text-[11px] text-slate-400">${escHtmlCliente(fone)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="editarCadastroPorIndice(${idx})"
            class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-amplaOrange text-xs font-bold text-slate-700">
            Editar
          </button>
          <button type="button" onclick="excluirCadastro(${Number(cod)})"
            class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">
            ✕
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function carregarCadastroPorCodigo(codigo) {
  try {
    const resp = await fetch(`/api/clientes/${encodeURIComponent(codigo)}`);
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
    const cli = (resp.ok && data.status === 'sucesso' && data.cliente) ? data.cliente : null;
    if (!cli) return;

    document.getElementById('forcodigo').value = String(cli.forcodigo ?? '').trim();
    document.getElementById('lblSequencial').textContent = `Sequencial: #${String(cli.forcodigo ?? '').trim()}`;

    const tipoPessoa = String(cli.forfisjuridica || 'F').trim().toUpperCase();
    const selPessoa = document.getElementById('forfisjuridica');
    if (selPessoa) selPessoa.value = tipoPessoa;

    const inpCnpj = document.getElementById('forcnpj');
    inpCnpj.value = String(cli.forcnpj || '').trim();
    aplicarMascaraCpfCnpj(inpCnpj);
    atualizarEstadoDocumento();

    document.getElementById('forestado').value = String(cli.forestado || 'SP').trim().toUpperCase();
    document.getElementById('fornome').value = String(cli.fornome || '').trim().toUpperCase().slice(0, 60);
    document.getElementById('forfantasia').value = String(cli.forfantasia || '').trim().toUpperCase().slice(0, 60);
    document.getElementById('forcontribuinteicms').value = String(cli.forcontribuinteicms || 'N').trim().toUpperCase();
    document.getElementById('fortip').value = String(cli.fortip || 'C').trim().toUpperCase();

    const inpFone = document.getElementById('forfone');
    inpFone.value = String(cli.forfone || '').trim();
    aplicarMascaraTelefone(inpFone);

    const inpCel = document.getElementById('forcelular');
    inpCel.value = String(cli.forcelular || '').trim();
    aplicarMascaraCelular(inpCel);

    document.getElementById('forcontato').value = String(cli.forcontato || '').trim().toUpperCase();

    const emailVal = String(cli.foremail || '').trim();
    const chk = document.getElementById('chkNaoPossuiEmail');
    if (chk) {
      if (emailVal.toLowerCase() === 'np') {
        chk.checked = true;
        alternarNaoPossuiEmail(chk);
      } else {
        chk.checked = false;
        alternarNaoPossuiEmail(chk);
        document.getElementById('foremail').value = emailVal;
      }
    }

    const elEmailSec = document.getElementById('for_email_secundario');
    if (elEmailSec) elEmailSec.value = String(cli.for_email_secundario || '').trim();

    const inpCep = document.getElementById('forcep');
    inpCep.value = String(cli.forcep || '').trim();
    aplicarMascaraCEP(inpCep);

    document.getElementById('forcodmunicipio').value = String(cli.forcodmunicipio || '').replace(/\D/g, '').slice(0, 7);
    document.getElementById('foriestadual').value = String(cli.foriestadual || '').trim().toUpperCase();
    document.getElementById('forendereco').value = String(cli.forendereco || '').trim().toUpperCase();
    document.getElementById('fornumerocasa').value = String(cli.fornumerocasa || '').trim().toUpperCase();
    document.getElementById('forbairro').value = String(cli.forbairro || '').trim().toUpperCase();
    document.getElementById('forcidade').value = String(cli.forcidade || '').trim().toUpperCase();
    document.getElementById('forcomplementoend').value = String(cli.forcomplementoend || '').trim().toUpperCase();

    document.getElementById('modalTipoCliente')?.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (_) {
    exibirToast('Erro ao carregar dados do cadastro.', 'erro');
  }
}

async function editarCadastroPorIndice(idx) {
  const filtrados = cadastrosLista.filter(c => {
    if (filtroTipoAtual === 'TODOS') return true;
    return String(c.fortip || 'C').trim().toUpperCase() === filtroTipoAtual;
  });
  const item = filtrados[idx];
  if (!item) return;
  await carregarCadastroPorCodigo(item.forcodigo);
}

async function salvarCadastro(event) {
  event.preventDefault();

  const cadastroIncompleto = !!document.getElementById('chkCadastroIncompleto')?.checked;
  const semEmail = !!document.getElementById('chkNaoPossuiEmail')?.checked;
  const tipoPessoa = document.getElementById('forfisjuridica')?.value || 'F';
  const docLimpo = apenasDigitos(document.getElementById('forcnpj')?.value || '', 14);
  const fornome = String(document.getElementById('fornome')?.value || '').trim().toUpperCase().slice(0, 60);
  const forfantasia = String(document.getElementById('forfantasia')?.value || '').trim().toUpperCase().slice(0, 60);
  const emailPrincipal = semEmail ? 'np' : String(document.getElementById('foremail')?.value || '').trim().slice(0, 80);
  const emailSecundario = String(document.getElementById('for_email_secundario')?.value || '').trim().slice(0, 80);

  if (!fornome) {
    exibirToast('Informe o Nome / Razão Social.', 'erro');
    return;
  }

  if (!cadastroIncompleto && !docLimpo) {
    exibirToast('Informe o CPF / CNPJ ou marque Cadastro Incompleto.', 'erro');
    return;
  }

  if (docLimpo) {
    if (tipoPessoa === 'F') {
      if (docLimpo.length !== 11 || !validarCpf(docLimpo)) {
        exibirToast('CPF inválido para Pessoa Física.', 'erro');
        return;
      }
    } else if (tipoPessoa === 'J') {
      if (docLimpo.length !== 14 || !validarCnpj(docLimpo)) {
        exibirToast('CNPJ inválido para Pessoa Jurídica.', 'erro');
        return;
      }
    }
  }

  if (!validarEmail(emailPrincipal, true)) {
    exibirToast('E-mail Principal inválido.', 'erro');
    return;
  }

  if (!validarEmail(emailSecundario, false)) {
    exibirToast('E-mail Secundário inválido.', 'erro');
    return;
  }

  const payload = {
    forcodigo: Number(document.getElementById('forcodigo')?.value || 0),
    cadastro_incompleto: cadastroIncompleto,
    sem_email: semEmail,
    forcnpj: docLimpo,
    forfone: apenasDigitos(document.getElementById('forfone')?.value || '', 10),
    forcelular: apenasDigitos(document.getElementById('forcelular')?.value || '', 11),
    forcep: apenasDigitos(document.getElementById('forcep')?.value || '', 8),
    forcodmunicipio: apenasDigitos(document.getElementById('forcodmunicipio')?.value || '', 7),
    forestado: String(document.getElementById('forestado')?.value || 'SP').trim().toUpperCase(),
    fornome,
    forfantasia,
    forfisjuridica: tipoPessoa,
    forcontribuinteicms: document.getElementById('forcontribuinteicms')?.value || 'N',
    fortip: document.getElementById('fortip')?.value || 'C',
    forcontato: String(document.getElementById('forcontato')?.value || '').trim().toUpperCase(),
    foremail: emailPrincipal,
    for_email_secundario: emailSecundario,
    foriestadual: String(document.getElementById('foriestadual')?.value || '').trim().toUpperCase(),
    forendereco: String(document.getElementById('forendereco')?.value || '').trim().toUpperCase(),
    fornumerocasa: String(document.getElementById('fornumerocasa')?.value || '').trim().toUpperCase(),
    forbairro: String(document.getElementById('forbairro')?.value || '').trim().toUpperCase(),
    forcidade: String(document.getElementById('forcidade')?.value || '').trim().toUpperCase(),
    forcomplementoend: String(document.getElementById('forcomplementoend')?.value || '').trim().toUpperCase()
  };

  try {
    const resp = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({}));

    if (resp.status === 409 && data.status === 'duplicado') {
      mostrarAlertaDuplicado(data.mensagem, data.forcodigo_existente);
      exibirToast(data.mensagem, 'erro');
      return;
    }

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
    const resp = await fetch(`/api/clientes/${encodeURIComponent(forcodigo)}`, { method: 'DELETE' });
    const data = await resp.json().catch(() => ({}));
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
  const txt = document.getElementById('toastTexto');
  if (!toast || !txt) return;
  txt.textContent = msg;
  toast.classList.remove('hidden', 'bg-emerald-600', 'bg-rose-600', 'bg-amplaDark');
  toast.classList.add(tipo === 'sucesso' ? 'bg-emerald-600' : (tipo === 'erro' ? 'bg-rose-600' : 'bg-amplaDark'));
  clearTimeout(timerToast);
  timerToast = setTimeout(() => toast.classList.add('hidden'), 3200);
}