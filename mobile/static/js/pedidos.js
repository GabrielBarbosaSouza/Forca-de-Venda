let estadoPedido = {
  chavePedido: null,
  numDocumento: "",
  cancelado: false,
  cliente: null,
  itens: [],
  grupos: [],
  produtos: [],
  _produtosFiltrados: [],
  cfops: [],
  grupoAtivo: "TODOS",
  descontoValor: 0,
  descontoPc: 0,
  acrescimoValor: 0,
  acrescimoPc: 0,
  pagamentos: [
    { id: 1, forma: "PIX", valor: 0 }
  ]
};

let proximoIdPagamento = 2;
let callbackConfirmacao = null;

function escHtmlPedido(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function pegarCampo(obj, chaves, padrao = "") {
  if (!obj || typeof obj !== "object") return padrao;
  const mapaLower = {};
  for (const [k, v] of Object.entries(obj)) {
    mapaLower[String(k).toLowerCase().trim()] = v;
  }
  for (const chave of chaves) {
    if (obj[chave] !== undefined && obj[chave] !== null && String(obj[chave]).trim() !== "") {
      return obj[chave];
    }
    const lower = String(chave).toLowerCase().trim();
    if (mapaLower[lower] !== undefined && mapaLower[lower] !== null && String(mapaLower[lower]).trim() !== "") {
      return mapaLower[lower];
    }
  }
  return padrao;
}

function toggleDrawer(abrir) {
  const backdrop = document.getElementById("drawerBackdrop");
  const drawer = document.getElementById("drawerMenu");
  if (!backdrop || !drawer) return;
  if (abrir) {
    backdrop.classList.remove("hidden");
    drawer.classList.remove("-translate-x-full");
  } else {
    backdrop.classList.add("hidden");
    drawer.classList.add("-translate-x-full");
  }
}

function toggleDetalhesPedido() {
  const painel = document.getElementById("painelDetalhesPedido");
  const seta = document.getElementById("setaDetalhes");
  if (!painel) return;
  const vaiAbrir = painel.classList.contains("hidden");
  painel.classList.toggle("hidden", !vaiAbrir);
  if (seta) seta.style.transform = vaiAbrir ? "rotate(180deg)" : "";
}

function formatarMoeda(valor) {
  const num = Number(valor || 0);
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarQtd(qtd) {
  const num = Number(qtd || 0);
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 1,
    maximumFractionDigits: 2
  });
}

function sanitizarEntradaDecimal2Casas(raw) {
  let texto = String(raw || "").replace(/[^0-9.,]/g, "");
  const primeiroSep = texto.search(/[.,]/);
  if (primeiroSep !== -1) {
    const parteInteira = texto.slice(0, primeiroSep).replace(/[.,]/g, "");
    const sep = texto[primeiroSep];
    const parteDecimal = texto.slice(primeiroSep + 1).replace(/[.,]/g, "").slice(0, 2);
    texto = `${parteInteira}${sep}${parteDecimal}`;
  }
  return texto;
}

function parseDecimal(raw) {
  if (raw === null || raw === undefined) return 0;
  let texto = String(raw).trim();
  if (!texto) return 0;
  if (texto.includes(",") && texto.includes(".")) {
    texto = texto.replace(/\./g, "").replace(",", ".");
  } else if (texto.includes(",")) {
    texto = texto.replace(",", ".");
  }
  const n = parseFloat(texto);
  return Number.isFinite(n) ? n : 0;
}

function mostrarToast(mensagem, tipo = "info") {
  const el = document.getElementById("toastFeedback");
  const txt = document.getElementById("toastTexto");
  if (!el || !txt) return;
  el.classList.remove("hidden", "bg-emerald-600", "bg-rose-600", "bg-slate-800");
  if (tipo === "sucesso") el.classList.add("bg-emerald-600");
  else if (tipo === "erro") el.classList.add("bg-rose-600");
  else el.classList.add("bg-slate-800");
  txt.textContent = mensagem;
  clearTimeout(mostrarToast._timer);
  mostrarToast._timer = setTimeout(() => el.classList.add("hidden"), 3500);
}

function fecharToast() {
  document.getElementById("toastFeedback")?.classList.add("hidden");
}

function abrirConfirmacao(titulo, mensagem, onConfirmar) {
  callbackConfirmacao = onConfirmar;
  document.getElementById("confTitulo").textContent = titulo;
  document.getElementById("confMensagem").textContent = mensagem;
  document.getElementById("modalConfirmacao")?.classList.remove("hidden");
}

function fecharConfirmacao(confirmado) {
  document.getElementById("modalConfirmacao")?.classList.add("hidden");
  const fn = callbackConfirmacao;
  callbackConfirmacao = null;
  if (confirmado && typeof fn === "function") fn();
}

function calcularSubtotal() {
  return Number(
    estadoPedido.itens
      .reduce((acc, item) => acc + Number(item.quantidade || 0) * Number(item.valor_unitario || 0), 0)
      .toFixed(2)
  );
}

function calcularTotalLiquido() {
  const subtotal = calcularSubtotal();
  const total = subtotal - Number(estadoPedido.descontoValor || 0) + Number(estadoPedido.acrescimoValor || 0);
  return Number(Math.max(0, total).toFixed(2));
}

function atualizarDescontoPorValor(raw) {
  const limpo = sanitizarEntradaDecimal2Casas(raw);
  const inpVal = document.getElementById("edtDescontoValor");
  const inpPc = document.getElementById("edtDescontoPc");
  if (inpVal && inpVal.value !== limpo) inpVal.value = limpo;

  const subtotal = calcularSubtotal();
  const valor = Math.max(0, parseDecimal(limpo));
  estadoPedido.descontoValor = Number(valor.toFixed(2));
  estadoPedido.descontoPc = subtotal > 0
    ? Number(((estadoPedido.descontoValor / subtotal) * 100).toFixed(2))
    : 0;

  if (inpPc) inpPc.value = estadoPedido.descontoPc.toFixed(2).replace(".", ",");
  recalcularTotaisUI();
}

function atualizarDescontoPorPc(raw) {
  const limpo = sanitizarEntradaDecimal2Casas(raw);
  const inpPc = document.getElementById("edtDescontoPc");
  const inpVal = document.getElementById("edtDescontoValor");
  if (inpPc && inpPc.value !== limpo) inpPc.value = limpo;

  const subtotal = calcularSubtotal();
  const pc = Math.max(0, parseDecimal(limpo));
  estadoPedido.descontoPc = Number(pc.toFixed(2));
  estadoPedido.descontoValor = Number((subtotal * (estadoPedido.descontoPc / 100)).toFixed(2));

  if (inpVal) inpVal.value = estadoPedido.descontoValor.toFixed(2).replace(".", ",");
  recalcularTotaisUI();
}

function atualizarAcrescimoPorValor(raw) {
  const limpo = sanitizarEntradaDecimal2Casas(raw);
  const inpVal = document.getElementById("edtAcrescimoValor");
  const inpPc = document.getElementById("edtAcrescimoPc");
  if (inpVal && inpVal.value !== limpo) inpVal.value = limpo;

  const subtotal = calcularSubtotal();
  const valor = Math.max(0, parseDecimal(limpo));
  estadoPedido.acrescimoValor = Number(valor.toFixed(2));
  estadoPedido.acrescimoPc = subtotal > 0
    ? Number(((estadoPedido.acrescimoValor / subtotal) * 100).toFixed(2))
    : 0;

  if (inpPc) inpPc.value = estadoPedido.acrescimoPc.toFixed(2).replace(".", ",");
  recalcularTotaisUI();
}

function atualizarAcrescimoPorPc(raw) {
  const limpo = sanitizarEntradaDecimal2Casas(raw);
  const inpPc = document.getElementById("edtAcrescimoPc");
  const inpVal = document.getElementById("edtAcrescimoValor");
  if (inpPc && inpPc.value !== limpo) inpPc.value = limpo;

  const subtotal = calcularSubtotal();
  const pc = Math.max(0, parseDecimal(limpo));
  estadoPedido.acrescimoPc = Number(pc.toFixed(2));
  estadoPedido.acrescimoValor = Number((subtotal * (estadoPedido.acrescimoPc / 100)).toFixed(2));

  if (inpVal) inpVal.value = estadoPedido.acrescimoValor.toFixed(2).replace(".", ",");
  recalcularTotaisUI();
}

function adicionarFormaPagamento() {
  if (estadoPedido.cancelado) return;
  const totalLiquido = calcularTotalLiquido();
  const somaAtual = estadoPedido.pagamentos.reduce((acc, p) => acc + Number(p.valor || 0), 0);
  const restante = Math.max(0, Number((totalLiquido - somaAtual).toFixed(2)));
  estadoPedido.pagamentos.push({
    id: proximoIdPagamento++,
    forma: "DINHEIRO",
    valor: restante
  });
  renderizarFormasPagamento();
}

function removerFormaPagamento(id) {
  if (estadoPedido.cancelado) return;
  if (estadoPedido.pagamentos.length <= 1) {
    estadoPedido.pagamentos[0].valor = calcularTotalLiquido();
    renderizarFormasPagamento();
    return;
  }
  estadoPedido.pagamentos = estadoPedido.pagamentos.filter((p) => p.id !== id);
  renderizarFormasPagamento();
}

function alterarFormaPagamento(id, novaForma) {
  const item = estadoPedido.pagamentos.find((p) => p.id === id);
  if (item) item.forma = novaForma;
}

function alterarValorPagamento(id, raw) {
  const limpo = sanitizarEntradaDecimal2Casas(raw);
  const inp = document.getElementById(`pagtoValor_${id}`);
  if (inp && inp.value !== limpo) inp.value = limpo;
  const item = estadoPedido.pagamentos.find((p) => p.id === id);
  if (item) {
    item.valor = Math.max(0, parseDecimal(limpo));
    atualizarResumoPagamentos();
  }
}

function atualizarResumoPagamentos() {
  const lbl = document.getElementById("lblResumoPagamentos");
  if (!lbl) return;
  const totalLiquido = calcularTotalLiquido();
  const somaPagto = Number(
    estadoPedido.pagamentos.reduce((acc, p) => acc + Number(p.valor || 0), 0).toFixed(2)
  );
  const diff = Number((totalLiquido - somaPagto).toFixed(2));
  if (Math.abs(diff) < 0.01) {
    lbl.className = "ml-2 text-[11px] font-bold text-emerald-600";
    lbl.textContent = `• Conferido (${formatarMoeda(somaPagto)})`;
  } else if (diff > 0) {
    lbl.className = "ml-2 text-[11px] font-bold text-amber-600";
    lbl.textContent = `• Falta: ${formatarMoeda(diff)}`;
  } else {
    lbl.className = "ml-2 text-[11px] font-bold text-rose-600";
    lbl.textContent = `• Excede: ${formatarMoeda(Math.abs(diff))}`;
  }
}

function renderizarFormasPagamento() {
  const container = document.getElementById("listaFormasPagamento");
  if (!container) return;
  const formas = [
    { value: "PIX", label: "Pix" },
    { value: "DINHEIRO", label: "Dinheiro" },
    { value: "CARTAO", label: "Cartão" },
    { value: "BOLETO", label: "Boleto / Prazo" }
  ];

  container.innerHTML = estadoPedido.pagamentos
    .map((p) => {
      const options = formas
        .map((f) => `<option value="${f.value}" ${p.forma === f.value ? "selected" : ""}>${f.label}</option>`)
        .join("");
      const valorFmt = Number(p.valor || 0).toFixed(2).replace(".", ",");
      return `
        <div class="flex items-center gap-1.5">
          <select aria-label="Forma de pagamento" onchange="alterarFormaPagamento(${p.id}, this.value)"
            ${estadoPedido.cancelado ? "disabled" : ""}
            class="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-amplaOrange">
            ${options}
          </select>
          <input id="pagtoValor_${p.id}" type="text" inputmode="decimal" value="${escHtmlPedido(valorFmt)}"
            oninput="alterarValorPagamento(${p.id}, this.value)"
            ${estadoPedido.cancelado ? "disabled" : ""}
            class="w-28 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-right focus:outline-none focus:border-amplaOrange" />
          <button type="button" onclick="removerFormaPagamento(${p.id})" title="Remover forma"
            ${estadoPedido.cancelado ? "disabled" : ""}
            class="px-2 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-bold transition">
            ✕
          </button>
        </div>
      `;
    })
    .join("");

  atualizarResumoPagamentos();
}

function recalcularTotaisUI() {
  const subtotal = calcularSubtotal();
  const totalLiquido = calcularTotalLiquido();
  const qtdTotal = estadoPedido.itens.reduce((acc, i) => acc + Number(i.quantidade || 0), 0);

  const subDesktop = document.getElementById("revSubtotalDesktop");
  const totDesktop = document.getElementById("revTotalDesktop");
  const qtdDesktop = document.getElementById("revQtdItensDesktop");
  const badgeSacola = document.getElementById("badgeSacolaQtd");
  const totRodape = document.getElementById("lblTotalRodape");
  const totRevisao = document.getElementById("revTotalGeral");
  const qtdRevisao = document.getElementById("revQtdItens");

  if (subDesktop) subDesktop.textContent = formatarMoeda(subtotal);
  if (totDesktop) totDesktop.textContent = formatarMoeda(totalLiquido);
  if (qtdDesktop) qtdDesktop.textContent = `${formatarQtd(qtdTotal)} itens`;
  if (badgeSacola) badgeSacola.textContent = formatarQtd(qtdTotal);
  if (totRodape) totRodape.textContent = formatarMoeda(totalLiquido);
  if (totRevisao) totRevisao.textContent = formatarMoeda(totalLiquido);
  if (qtdRevisao) qtdRevisao.textContent = `${formatarQtd(qtdTotal)} itens`;

  if (estadoPedido.pagamentos.length === 1 && !estadoPedido.cancelado) {
    estadoPedido.pagamentos[0].valor = totalLiquido;
    const inpPagto = document.getElementById(`pagtoValor_${estadoPedido.pagamentos[0].id}`);
    if (inpPagto && document.activeElement !== inpPagto) {
      inpPagto.value = totalLiquido.toFixed(2).replace(".", ",");
    }
  }

  renderizarItensPedido();
  atualizarResumoPagamentos();
}

function alterarQuantidadeItem(codigoProduto, rawQtd) {
  if (estadoPedido.cancelado) return;
  const limpo = sanitizarEntradaDecimal2Casas(rawQtd);
  const qtd = Math.max(0, Number(parseDecimal(limpo).toFixed(2)));

  if (qtd <= 0) {
    estadoPedido.itens = estadoPedido.itens.filter((i) => String(i.codigo_produto) !== String(codigoProduto));
  } else {
    const item = estadoPedido.itens.find((i) => String(i.codigo_produto) === String(codigoProduto));
    if (item) {
      item.quantidade = qtd;
    }
  }
  recalcularTotaisUI();
}

function incrementarQuantidadeItem(codigoProduto, delta) {
  if (estadoPedido.cancelado) return;
  const item = estadoPedido.itens.find((i) => String(i.codigo_produto) === String(codigoProduto));
  if (!item) return;
  const novaQtd = Number((Number(item.quantidade || 0) + delta).toFixed(2));
  if (novaQtd <= 0) {
    estadoPedido.itens = estadoPedido.itens.filter((i) => String(i.codigo_produto) !== String(codigoProduto));
  } else {
    item.quantidade = novaQtd;
  }
  recalcularTotaisUI();
}

function adicionarProdutoAoPedido(produto) {
  if (estadoPedido.cancelado) {
    mostrarToast("Pedido cancelado não pode ser alterado.", "erro");
    return;
  }
  const cod = String(produto.PRDCODIGO || "").trim();
  const existente = estadoPedido.itens.find((i) => String(i.codigo_produto) === cod);
  if (existente) {
    existente.quantidade = Number((Number(existente.quantidade || 0) + 1).toFixed(2));
  } else {
    estadoPedido.itens.push({
      codigo_produto: cod,
      descricao_produto: String(produto.PRDDESCRICAO || "").trim(),
      unidade: String(produto.PRDUNIDADE || "").trim(),
      quantidade: 1,
      valor_unitario: Number(produto.PRDPRECOVENDA || 0)
    });
  }
  recalcularTotaisUI();
}

function adicionarProdutoPorIndice(idx) {
  const p = estadoPedido._produtosFiltrados?.[idx];
  if (!p) return;
  adicionarProdutoAoPedido({
    PRDCODIGO: String(pegarCampo(p, ["PRDCODIGO", "PROCOD", "codigo"], "")).trim(),
    PRDDESCRICAO: String(pegarCampo(p, ["PRDDESCRICAO", "PRODES", "descricao"], "")).trim(),
    PRDUNIDADE: String(pegarCampo(p, ["PRDUNIDADE", "PROUNI", "unidade"], "")).trim(),
    PRDPRECOVENDA: Number(parseDecimal(pegarCampo(p, ["PRDPRECOVENDA", "PROVAL", "preco"], 0)))
  });
}

function renderizarItensPedido() {
  const alvoDesktop = document.getElementById("listaItensDesktop");
  const alvoRevisao = document.getElementById("listaItensRevisao");

  const htmlItens = estadoPedido.itens.length
    ? estadoPedido.itens
        .map((item) => {
          const totalItem = Number((Number(item.quantidade || 0) * Number(item.valor_unitario || 0)).toFixed(2));
          const qtdInputVal = Number(item.quantidade || 0).toFixed(2).replace(".", ",");
          const codEsc = escHtmlPedido(item.codigo_produto);
          const descEsc = escHtmlPedido(item.descricao_produto || item.codigo_produto);
          return `
            <div class="bg-white border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
              <div class="min-w-0 flex-1">
                <p class="font-bold text-slate-800 truncate">${descEsc}</p>
                <p class="text-[11px] text-slate-500">Cód. ${codEsc} • Unit. ${formatarMoeda(item.valor_unitario)}</p>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="incrementarQuantidadeItem('${codEsc}', -1)"
                  ${estadoPedido.cancelado ? "disabled" : ""}
                  class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">-</button>
                <input type="text" inputmode="decimal" value="${escHtmlPedido(qtdInputVal)}"
                  aria-label="Quantidade de ${descEsc}"
                  onchange="alterarQuantidadeItem('${codEsc}', this.value)"
                  onkeydown="if(event.key==='Enter'){event.preventDefault();alterarQuantidadeItem('${codEsc}', this.value);}"
                  ${estadoPedido.cancelado ? "disabled" : ""}
                  class="w-16 text-center bg-slate-50 border border-slate-200 rounded-lg py-1 text-xs font-bold focus:outline-none focus:border-amplaOrange" />
                <button type="button" onclick="incrementarQuantidadeItem('${codEsc}', 1)"
                  ${estadoPedido.cancelado ? "disabled" : ""}
                  class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">+</button>
              </div>
              <div class="text-right shrink-0 w-20">
                <span class="font-bold text-slate-900">${formatarMoeda(totalItem)}</span>
              </div>
            </div>
          `;
        })
        .join("")
    : `<p class="text-xs text-slate-400 text-center py-6">Adicione produtos para montar o pedido.</p>`;

  if (alvoDesktop) alvoDesktop.innerHTML = htmlItens;
  if (alvoRevisao) alvoRevisao.innerHTML = htmlItens;
}

function renderizarGrupos() {
  const el = document.getElementById("listaGrupos");
  if (!el) return;
  const todosBtn = `
    <button type="button" onclick="selecionarGrupo('TODOS')"
      class="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold transition ${
        estadoPedido.grupoAtivo === "TODOS"
          ? "bg-amplaOrange text-white shadow-sm"
          : "bg-white text-slate-700 hover:bg-orange-50 border border-slate-200"
      }">
      Todos
    </button>
  `;
  const itensHtml = estadoPedido.grupos
    .map((g) => {
      const chave = String(pegarCampo(g, ["GRUPOCHAVE", "codigo", "id"], "")).trim();
      const desc = String(pegarCampo(g, ["GRUPODESCRICAO", "descricao", "nome"], chave)).trim();
      const ativo = String(estadoPedido.grupoAtivo) === chave;
      return `
        <button type="button" onclick="selecionarGrupo('${escHtmlPedido(chave)}')"
          class="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold truncate transition ${
            ativo
              ? "bg-amplaOrange text-white shadow-sm"
              : "bg-white text-slate-700 hover:bg-orange-50 border border-slate-200"
          }">
          ${escHtmlPedido(desc || "Grupo")}
        </button>
      `;
    })
    .join("");
  el.innerHTML = todosBtn + itensHtml;
}

function selecionarGrupo(grupoChave) {
  estadoPedido.grupoAtivo = grupoChave;
  renderizarGrupos();
  buscarProdutosApi();
}

function limparBuscaProduto() {
  const inp = document.getElementById("inpBuscaProduto");
  if (inp) inp.value = "";
  document.getElementById("btnLimparBusca")?.classList.add("hidden");
  buscarProdutosApi();
}

function renderizarProdutos() {
  const el = document.getElementById("listaProdutos");
  if (!el) return;
  const inp = document.getElementById("inpBuscaProduto");
  const btnLimpar = document.getElementById("btnLimparBusca");
  const termo = (inp?.value || "").trim().toUpperCase();
  if (btnLimpar) btnLimpar.classList.toggle("hidden", !termo);

  const filtrados = estadoPedido.produtos.filter((p) => {
    const cod = String(pegarCampo(p, ["PRDCODIGO", "PROCOD", "codigo"], "")).toUpperCase();
    const desc = String(pegarCampo(p, ["PRDDESCRICAO", "PRODES", "descricao"], "")).toUpperCase();
    const grp = String(pegarCampo(p, ["GRPDESCRICAO", "GRUPODESCRICAO", "grupo"], "")).toUpperCase();
    if (!termo) return true;
    return cod.includes(termo) || desc.includes(termo) || grp.includes(termo);
  });

  estadoPedido._produtosFiltrados = filtrados;

  if (!filtrados.length) {
    el.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-400">Nenhum produto encontrado.</div>`;
    return;
  }

  el.innerHTML = filtrados
    .map((p, idx) => {
      const cod = String(pegarCampo(p, ["PRDCODIGO", "PROCOD", "codigo"], "")).trim();
      const desc = String(pegarCampo(p, ["PRDDESCRICAO", "PRODES", "descricao"], "")).trim();
      const preco = Number(parseDecimal(pegarCampo(p, ["PRDPRECOVENDA", "PROVAL", "preco"], 0)));
      const un = String(pegarCampo(p, ["PRDUNIDADE", "PROUNI", "unidade"], "")).trim();
      const noPedido = estadoPedido.itens.find((i) => String(i.codigo_produto) === cod);
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-col justify-between gap-2">
          <div>
            <div class="flex items-center justify-between gap-1 text-[10px] font-bold text-slate-400">
              <span>CÓD. ${escHtmlPedido(cod || "-")}</span>
              ${un ? `<span>${escHtmlPedido(un)}</span>` : ""}
            </div>
            <p class="text-xs font-bold text-slate-800 mt-0.5 line-clamp-2">${escHtmlPedido(desc || "Sem descrição")}</p>
          </div>
          <div class="flex items-center justify-between gap-2 pt-1">
            <span class="text-sm font-bold text-amplaDark">${formatarMoeda(preco)}</span>
            <button type="button" onclick="adicionarProdutoPorIndice(${idx})"
              class="px-3 py-1.5 rounded-xl bg-amplaOrange hover:bg-amplaOrangeHover text-white text-xs font-bold transition">
              ${noPedido ? `+1 (${formatarQtd(noPedido.quantidade)})` : "+ Adicionar"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function carregarCfops() {
  const sel = document.getElementById("cbxCFOP");
  if (!sel) return;
  try {
    const resp = await fetch("/api/cfops");
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
    const lista = data.cfops || data.dados || [];
    if (resp.ok && data.status === "sucesso" && Array.isArray(lista) && lista.length) {
      estadoPedido.cfops = lista;
      sel.innerHTML = lista
        .map((c) => {
          const cod = String(pegarCampo(c, ["CFOPCODIGO", "codigo"], "")).trim();
          const desc = String(pegarCampo(c, ["CFOPDESCRICAO", "descricao"], "")).trim();
          const selected = cod === "5102" ? "selected" : "";
          return `<option value="${escHtmlPedido(cod)}" ${selected}>${escHtmlPedido(cod)}${desc ? ` - ${escHtmlPedido(desc)}` : ""}</option>`;
        })
        .join("");
      if (!sel.value && lista.length) {
        sel.value = String(pegarCampo(lista[0], ["CFOPCODIGO", "codigo"], "")).trim();
      }
    } else {
      sel.innerHTML = `<option value="5102">5102 - VENDA</option>`;
    }
  } catch {
    sel.innerHTML = `<option value="5102">5102 - VENDA</option>`;
  }
}

async function carregarGrupos() {
  try {
    const resp = await fetch("/api/grupos");
    if (!resp.ok) return;
    const data = await resp.json().catch(() => ({}));
    if (data.status === "sucesso") {
      estadoPedido.grupos = data.grupos || data.dados || [];
      renderizarGrupos();
    }
  } catch (e) {
    console.error(e);
  }
}

async function carregarUsuarios() {
  const sel = document.getElementById("cbxUsuario");
  if (!sel) return;
  try {
    const resp = await fetch("/api/usuarios");
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
    const lista = data.usuarios || data.dados || [];
    const logadoId = data.usuario_logado_id != null ? String(data.usuario_logado_id) : "";
    if (resp.ok && data.status === "sucesso" && Array.isArray(lista) && lista.length) {
      sel.innerHTML = lista
        .map((u) => {
          const cod = String(pegarCampo(u, ["USUCODIGO", "codigo", "id"], "1"));
          const nome = String(pegarCampo(u, ["USUNOME", "nome"], "USUÁRIO"));
          const selected = logadoId && cod === logadoId ? "selected" : "";
          return `<option value="${escHtmlPedido(cod)}" ${selected}>${escHtmlPedido(cod)} - ${escHtmlPedido(nome)}</option>`;
        })
        .join("");
    } else {
      sel.innerHTML = `<option value="1">1 - PADRÃO</option>`;
    }
  } catch {
    sel.innerHTML = `<option value="1">1 - PADRÃO</option>`;
  }
}

async function buscarProdutosApi() {
  const busca = (document.getElementById("inpBuscaProduto")?.value || "").trim();
  const grupo = estadoPedido.grupoAtivo || "TODOS";
  const params = new URLSearchParams();
  if (busca) params.set("busca", busca);
  if (grupo && grupo !== "TODOS") params.set("grupo", grupo);

  try {
    const resp = await fetch(`/api/produtos?${params.toString()}`);
    if (!resp.ok) return mostrarToast("Erro ao carregar produtos.", "erro");
    const data = await resp.json().catch(() => ({}));
    if (data.status === "sucesso") {
      estadoPedido.produtos = data.produtos || data.dados || [];
      renderizarProdutos();
    }
  } catch (e) {
    mostrarToast("Erro ao carregar produtos.", "erro");
  }
}

async function buscarClientePorCodigo() {
  const cod = (document.getElementById("edtCodCliente")?.value || "").trim();
  if (!cod) {
    mostrarToast("Informe o código do cliente.", "erro");
    return;
  }
  try {
    const resp = await fetch(`/api/clientes/${encodeURIComponent(cod)}`);
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
    const cli = data.cliente || data.dados;
    if (resp.ok && data.status === "sucesso" && cli) {
      const forcod = pegarCampo(cli, ["FORCODIGO", "codigo"], cod);
      const fornome = pegarCampo(cli, ["FORNOME", "nome"], "");
      const forcnpj = pegarCampo(cli, ["FORCNPJ", "cnpj"], "");
      const forcidade = pegarCampo(cli, ["FORCIDADE", "cidade"], "");
      const forestado = pegarCampo(cli, ["FORESTADO", "estado", "uf"], "");
      estadoPedido.cliente = {
        FORCODIGO: forcod,
        FORNOME: fornome,
        FORCNPJ: forcnpj,
        FORCIDADE: forcidade,
        FORESTADO: forestado
      };
      document.getElementById("edtCnpjCliente").value = forcnpj;
      document.getElementById("lblNomeCliente").textContent = `${forcod} - ${fornome}`;
      document.getElementById("lblSubCliente").textContent =
        `${forcidade}${forestado ? ` / ${forestado}` : ""}`;
    } else {
      estadoPedido.cliente = null;
      document.getElementById("edtCnpjCliente").value = "";
      document.getElementById("lblNomeCliente").textContent = "Cliente não encontrado.";
      mostrarToast(data.mensagem || "Cliente não encontrado.", "erro");
    }
  } catch {
    mostrarToast("Erro ao consultar cliente.", "erro");
  }
}

function abrirModalClientes() {
  document.getElementById("modalClientes")?.classList.remove("hidden");
  buscarClientesModalApi();
}

function fecharModalClientes() {
  document.getElementById("modalClientes")?.classList.add("hidden");
}

async function buscarClientesModalApi() {
  const busca = (document.getElementById("inpBuscaClienteModal")?.value || "").trim();
  const el = document.getElementById("listaClientesModal");
  if (!el) return;
  try {
    const resp = await fetch(`/api/clientes?busca=${encodeURIComponent(busca)}`);
    if (!resp.ok) {
      el.innerHTML = `<p class="text-xs text-rose-600 text-center py-4">Erro ao buscar clientes.</p>`;
      return;
    }
    const data = await resp.json().catch(() => ({}));
    const lista = data.clientes || data.dados || [];
    estadoPedido._clientesModal = lista;
    el.innerHTML = lista.length
      ? lista
          .map((c, idx) => {
            const forcod = String(pegarCampo(c, ["FORCODIGO", "codigo"], "")).trim();
            const fornome = String(pegarCampo(c, ["FORNOME", "nome"], "")).trim();
            const forcnpj = String(pegarCampo(c, ["FORCNPJ", "cnpj"], "")).trim();
            const forcidade = String(pegarCampo(c, ["FORCIDADE", "cidade"], "")).trim();
            const forestado = String(pegarCampo(c, ["FORESTADO", "estado", "uf"], "")).trim();
            return `
              <button type="button" onclick="selecionarClienteModalPorIdx(${idx})"
                class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-amplaOrange hover:bg-orange-50/40 transition">
                <p class="text-xs font-bold text-slate-800">${escHtmlPedido(forcod || "-")} - ${escHtmlPedido(fornome || "Sem nome")}</p>
                <p class="text-[11px] text-slate-500">${escHtmlPedido(forcnpj || "")} ${forcidade ? `• ${escHtmlPedido(forcidade)}${forestado ? `/${escHtmlPedido(forestado)}` : ""}` : ""}</p>
              </button>`;
          })
          .join("")
      : `<p class="text-xs text-slate-400 text-center py-4">Nenhum cadastro encontrado.</p>`;
  } catch {
    el.innerHTML = `<p class="text-xs text-rose-600 text-center py-4">Erro ao buscar clientes.</p>`;
  }
}

function selecionarClienteModalPorIdx(idx) {
  const c = estadoPedido._clientesModal?.[idx];
  if (!c) return;
  const cliente = {
    FORCODIGO: String(pegarCampo(c, ["FORCODIGO", "codigo"], "")).trim(),
    FORNOME: String(pegarCampo(c, ["FORNOME", "nome"], "")).trim(),
    FORCNPJ: String(pegarCampo(c, ["FORCNPJ", "cnpj"], "")).trim(),
    FORCIDADE: String(pegarCampo(c, ["FORCIDADE", "cidade"], "")).trim(),
    FORESTADO: String(pegarCampo(c, ["FORESTADO", "estado", "uf"], "")).trim()
  };
  estadoPedido.cliente = cliente;
  document.getElementById("edtCodCliente").value = cliente.FORCODIGO || "";
  document.getElementById("edtCnpjCliente").value = cliente.FORCNPJ || "";
  document.getElementById("lblNomeCliente").textContent = `${cliente.FORCODIGO || ""} - ${cliente.FORNOME || ""}`;
  document.getElementById("lblSubCliente").textContent =
    `${cliente.FORCIDADE || ""}${cliente.FORESTADO ? ` / ${cliente.FORESTADO}` : ""}`;
  fecharModalClientes();
}

function abrirModalPedidos() {
  document.getElementById("modalPedidos")?.classList.remove("hidden");
  carregarListaPedidosModal();
}

function fecharModalPedidos() {
  document.getElementById("modalPedidos")?.classList.add("hidden");
}

async function carregarListaPedidosModal() {
  const el = document.getElementById("listaPedidosModal");
  if (!el) return;
  try {
    const resp = await fetch("/api/pedidos");
    if (!resp.ok) {
      el.innerHTML = `<p class="text-xs text-rose-600 text-center py-4">Erro ao listar pedidos.</p>`;
      return;
    }
    const data = await resp.json().catch(() => ({}));
    const pedidos = data.pedidos || data.dados || [];
    el.innerHTML = pedidos.length
      ? pedidos
          .map((p) => {
            const chave = Number(pegarCampo(p, ["MOVCHAVE", "chave", "id"], 0));
            const doc = pegarCampo(p, ["MOVDOCUMENTO", "documento"], "");
            const total = parseDecimal(pegarCampo(p, ["MOVTOTAL", "total"], 0));
            const codCli = pegarCampo(p, ["MOVCLIFOR", "cliente_codigo"], "");
            const nomeCli = pegarCampo(p, ["CLIENTE_NOME", "FORNOME", "cliente_nome"], "");
            const cancelado = String(pegarCampo(p, ["MOVCANCELADA", "cancelada"], "N")).toUpperCase() === "S";
            return `
              <button type="button" onclick="abrirPedidoExistente(${chave})"
                class="w-full text-left p-3 rounded-xl border ${
                  cancelado ? "border-rose-200 bg-rose-50/50" : "border-slate-200 hover:border-amplaOrange"
                } transition">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-slate-800">Pedido #${escHtmlPedido(chave || "-")} ${doc ? `(Doc. ${escHtmlPedido(doc)})` : ""}</span>
                  <span class="text-xs font-bold ${cancelado ? "text-rose-600" : "text-amplaDark"}">${formatarMoeda(total)}</span>
                </div>
                <p class="text-[11px] text-slate-500 mt-0.5">${escHtmlPedido([codCli, nomeCli].filter(Boolean).join(" - "))} ${cancelado ? "• CANCELADO" : ""}</p>
              </button>
            `;
          })
          .join("")
      : `<p class="text-xs text-slate-400 text-center py-4">Nenhum pedido encontrado.</p>`;
  } catch {
    el.innerHTML = `<p class="text-xs text-rose-600 text-center py-4">Erro ao listar pedidos.</p>`;
  }
}

async function abrirPedidoExistente(chavePedido) {
  try {
    const resp = await fetch(`/api/pedidos/${encodeURIComponent(chavePedido)}`);
    const data = resp.ok ? await resp.json().catch(() => ({})) : {};
    const ped = data.pedido || data.dados;
    if (!resp.ok || data.status !== "sucesso" || !ped) {
      mostrarToast(data.mensagem || "Pedido não encontrado.", "erro");
      return;
    }

    const chave = pegarCampo(ped, ["MOVCHAVE", "chave"], chavePedido);
    const doc = pegarCampo(ped, ["MOVDOCUMENTO", "documento"], "");
    const codCli = pegarCampo(ped, ["MOVCLIFOR", "cliente_codigo"], "");
    const nomeCli = pegarCampo(ped, ["FORNOME", "CLIENTE_NOME"], "");
    const cnpjCli = pegarCampo(ped, ["FORCNPJ", "cnpj"], "");
    const cidCli = pegarCampo(ped, ["FORCIDADE", "cidade"], "");
    const ufCli = pegarCampo(ped, ["FORESTADO", "estado"], "");
    const movTotal = parseDecimal(pegarCampo(ped, ["MOVTOTAL", "total"], 0));

    estadoPedido.chavePedido = chave;
    estadoPedido.numDocumento = doc;
    estadoPedido.cancelado = String(pegarCampo(ped, ["MOVCANCELADA", "cancelada"], "N")).toUpperCase() === "S";
    estadoPedido.cliente = {
      FORCODIGO: codCli,
      FORNOME: nomeCli,
      FORCNPJ: cnpjCli,
      FORCIDADE: cidCli,
      FORESTADO: ufCli
    };
    estadoPedido.itens = (data.itens || []).map((i) => ({
      codigo_produto: String(pegarCampo(i, ["ITEMPRODUTO", "codigo_produto"], "")).trim(),
      descricao_produto: String(pegarCampo(i, ["ITEMDESCRICAO", "descricao_produto"], "")).trim(),
      unidade: "",
      quantidade: parseDecimal(pegarCampo(i, ["ITEMQUANTIA", "quantidade"], 0)),
      valor_unitario: parseDecimal(pegarCampo(i, ["ITEMVALORUNIT", "valor_unitario"], 0))
    }));

    estadoPedido.descontoValor = parseDecimal(pegarCampo(ped, ["MOVDESCONTO", "desconto"], 0));
    estadoPedido.descontoPc = parseDecimal(pegarCampo(ped, ["MOVPCDESCONTO", "pc_desconto"], 0));
    estadoPedido.acrescimoValor = parseDecimal(pegarCampo(ped, ["MOVACRESCIMO", "acrescimo"], 0));
    estadoPedido.acrescimoPc = parseDecimal(pegarCampo(ped, ["MOV_PC_ACRESCIMO", "pc_acrescimo"], 0));
    estadoPedido.pagamentos = [{ id: proximoIdPagamento++, forma: "PIX", valor: movTotal }];

    document.getElementById("edtSequencial").value = chave;
    document.getElementById("edtNumPedido").value = doc || chave;
    document.getElementById("edtCodCliente").value = codCli;
    document.getElementById("edtCnpjCliente").value = cnpjCli;
    document.getElementById("lblNomeCliente").textContent = `${codCli} - ${nomeCli}`;
    document.getElementById("lblSubCliente").textContent = `${cidCli}${ufCli ? ` / ${ufCli}` : ""}`;

    const dtPed = pegarCampo(ped, ["MOVDATA", "data"], "");
    const dtFat = pegarCampo(ped, ["MOVDATAFECHAMENTO", "data_fechamento"], "");
    if (dtPed) document.getElementById("dtpDataPedido").value = String(dtPed).slice(0, 10);
    if (dtFat) document.getElementById("dtpDataFaturado").value = String(dtFat).slice(0, 10);

    const cfopVal = pegarCampo(ped, ["MOVCFOP", "cfop"], "");
    const selCfop = document.getElementById("cbxCFOP");
    if (selCfop && cfopVal) {
      const cfopLimpo = String(cfopVal).replace(/\D/g, "");
      if ([...selCfop.options].some((o) => o.value === cfopLimpo)) {
        selCfop.value = cfopLimpo;
      }
    }

    document.getElementById("edtDescontoValor").value = estadoPedido.descontoValor.toFixed(2).replace(".", ",");
    document.getElementById("edtDescontoPc").value = estadoPedido.descontoPc.toFixed(2).replace(".", ",");
    document.getElementById("edtAcrescimoValor").value = estadoPedido.acrescimoValor.toFixed(2).replace(".", ",");
    document.getElementById("edtAcrescimoPc").value = estadoPedido.acrescimoPc.toFixed(2).replace(".", ",");

    document.getElementById("bannerPedidoCancelado")?.classList.toggle("hidden", !estadoPedido.cancelado);
    document.getElementById("alertaRevisaoCancelado")?.classList.toggle("hidden", !estadoPedido.cancelado);

    const badge = document.getElementById("badgeStatusTop");
    if (badge) {
      badge.textContent = estadoPedido.cancelado ? "Cancelado" : `Pedido #${chave}`;
    }

    renderizarFormasPagamento();
    recalcularTotaisUI();
    fecharModalPedidos();
  } catch {
    mostrarToast("Erro ao carregar pedido.", "erro");
  }
}

function novoPedido() {
  const hoje = new Date().toISOString().slice(0, 10);
  estadoPedido.chavePedido = null;
  estadoPedido.numDocumento = "";
  estadoPedido.cancelado = false;
  estadoPedido.cliente = null;
  estadoPedido.itens = [];
  estadoPedido.descontoValor = 0;
  estadoPedido.descontoPc = 0;
  estadoPedido.acrescimoValor = 0;
  estadoPedido.acrescimoPc = 0;
  estadoPedido.pagamentos = [{ id: proximoIdPagamento++, forma: "PIX", valor: 0 }];

  document.getElementById("edtSequencial").value = "Automático";
  document.getElementById("edtNumPedido").value = "Automático";
  document.getElementById("edtCodCliente").value = "";
  document.getElementById("edtCnpjCliente").value = "";
  document.getElementById("lblNomeCliente").textContent = 'Informe o código do cliente - Toque em "..." para pesquisar';
  document.getElementById("lblSubCliente").textContent = "CNPJ/CPF e dados puxados de clientes ou fornecedores.";
  document.getElementById("dtpDataPedido").value = hoje;
  document.getElementById("dtpDataFaturado").value = "";

  const selCfop = document.getElementById("cbxCFOP");
  if (selCfop && [...selCfop.options].some((o) => o.value === "5102")) {
    selCfop.value = "5102";
  }

  document.getElementById("edtDescontoValor").value = "0,00";
  document.getElementById("edtDescontoPc").value = "0,00";
  document.getElementById("edtAcrescimoValor").value = "0,00";
  document.getElementById("edtAcrescimoPc").value = "0,00";
  document.getElementById("bannerPedidoCancelado")?.classList.add("hidden");
  document.getElementById("alertaRevisaoCancelado")?.classList.add("hidden");

  const badge = document.getElementById("badgeStatusTop");
  if (badge) badge.textContent = "Novo Pedido";

  renderizarFormasPagamento();
  recalcularTotaisUI();
}

function abrirModalRevisao() {
  const clienteTexto = document.getElementById("lblNomeCliente")?.textContent || "-";
  const selCfop = document.getElementById("cbxCFOP");
  const cfopTexto = selCfop?.selectedOptions?.[0]?.textContent || selCfop?.value || "-";
  document.getElementById("revCliente").textContent = clienteTexto;
  document.getElementById("revCfop").textContent = cfopTexto;
  recalcularTotaisUI();
  document.getElementById("modalRevisao")?.classList.remove("hidden");
}

function fecharModalRevisao() {
  document.getElementById("modalRevisao")?.classList.add("hidden");
}

async function salvarPedido() {
  if (estadoPedido.cancelado) {
    mostrarToast("Pedido cancelado não pode ser alterado.", "erro");
    return;
  }

  const codigoCliente = parseInt(document.getElementById("edtCodCliente")?.value || "0", 10);
  const movcfop = document.getElementById("cbxCFOP")?.value || "";
  const movdata = document.getElementById("dtpDataPedido")?.value || "";
  const movdatafechamento = document.getElementById("dtpDataFaturado")?.value || null;
  const codigoEmpresa = parseInt(document.getElementById("cbxEmpresa")?.value || "1", 10);
  const codigoUsuario = parseInt(document.getElementById("cbxUsuario")?.value || "1", 10);

  if (!codigoCliente) {
    mostrarToast("Informe ou selecione o cliente.", "erro");
    return;
  }
  if (!movcfop) {
    mostrarToast("Selecione um CFOP.", "erro");
    return;
  }
  if (!estadoPedido.itens.length) {
    mostrarToast("Adicione pelo menos um item ao pedido.", "erro");
    return;
  }

  const payload = {
    chave_pedido: estadoPedido.chavePedido || 0,
    codigo_cliente: codigoCliente,
    movcfop,
    movdata,
    movdatafechamento,
    movdesconto: estadoPedido.descontoValor,
    movpcdesconto: estadoPedido.descontoPc,
    movacrescimo: estadoPedido.acrescimoValor,
    mov_pc_acrescimo: estadoPedido.acrescimoPc,
    codigo_empresa: codigoEmpresa,
    codigo_usuario: codigoUsuario,
    itens: estadoPedido.itens.map((i) => ({
      codigo_produto: i.codigo_produto,
      descricao_produto: i.descricao_produto,
      quantidade: Number(Number(i.quantidade || 0).toFixed(2)),
      valor_unitario: Number(i.valor_unitario || 0)
    }))
  };

  try {
    const resp = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.status === "sucesso") {
      estadoPedido.chavePedido = data.chave_pedido;
      document.getElementById("edtSequencial").value = data.chave_pedido;
      document.getElementById("edtNumPedido").value = data.chave_pedido;
      const badge = document.getElementById("badgeStatusTop");
      if (badge) badge.textContent = `Pedido #${data.chave_pedido}`;
      fecharModalRevisao();
      mostrarToast(data.mensagem || "Pedido gravado com sucesso.", "sucesso");
    } else {
      mostrarToast(data.mensagem || "Não foi possível gravar o pedido.", "erro");
    }
  } catch {
    mostrarToast("Erro de comunicação ao gravar pedido.", "erro");
  }
}

function cancelarPedido() {
  if (!estadoPedido.chavePedido) {
    mostrarToast("Selecione um pedido salvo para cancelar.", "erro");
    return;
  }
  abrirConfirmacao("Cancelar Pedido", `Deseja cancelar o pedido #${estadoPedido.chavePedido}?`, async () => {
    try {
      const resp = await fetch(`/api/pedidos/${encodeURIComponent(estadoPedido.chavePedido)}/cancelar`, { method: "POST" });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.status === "sucesso") {
        estadoPedido.cancelado = true;
        document.getElementById("bannerPedidoCancelado")?.classList.remove("hidden");
        document.getElementById("alertaRevisaoCancelado")?.classList.remove("hidden");
        const badge = document.getElementById("badgeStatusTop");
        if (badge) badge.textContent = "Cancelado";
        renderizarFormasPagamento();
        recalcularTotaisUI();
        mostrarToast(data.mensagem || "Pedido cancelado.", "sucesso");
      } else {
        mostrarToast(data.mensagem || "Erro ao cancelar pedido.", "erro");
      }
    } catch {
      mostrarToast("Erro de comunicação ao cancelar.", "erro");
    }
  });
}

function excluirPedido() {
  if (!estadoPedido.chavePedido) {
    mostrarToast("Selecione um pedido salvo para excluir.", "erro");
    return;
  }
  const chave = estadoPedido.chavePedido;
  abrirConfirmacao("Excluir Pedido", `Deseja excluir permanentemente o pedido #${chave}?`, async () => {
    try {
      const resp = await fetch(`/api/pedidos/${encodeURIComponent(chave)}`, { method: "DELETE" });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.status === "sucesso") {
        fecharModalRevisao();
        novoPedido();
        mostrarToast(data.mensagem || "Pedido excluído.", "sucesso");
      } else {
        mostrarToast(data.mensagem || "Erro ao excluir pedido.", "erro");
      }
    } catch {
      mostrarToast("Erro de comunicação ao excluir.", "erro");
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const hoje = new Date().toISOString().slice(0, 10);
  const inpData = document.getElementById("dtpDataPedido");
  if (inpData && !inpData.value) inpData.value = hoje;

  renderizarFormasPagamento();
  recalcularTotaisUI();

  await Promise.all([carregarCfops(), carregarGrupos(), carregarUsuarios()]);
  await buscarProdutosApi();
});