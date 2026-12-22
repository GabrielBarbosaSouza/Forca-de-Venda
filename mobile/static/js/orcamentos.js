let estadoOrc = {
  chaveOrcamento: null,
  status: "O",
  itens: [],
  grupos: [],
  produtos: [],
  grupoAtivo: "TODOS"
};

function escHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtMoeda(v) {
  return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function toast(msg, tipo = "info") {
  const el = document.getElementById("toastFeedback");
  const txt = document.getElementById("toastTexto");
  if (!el || !txt) return;
  el.classList.remove("hidden", "bg-emerald-600", "bg-rose-600", "bg-amplaDark");
  el.classList.add(tipo === "sucesso" ? "bg-emerald-600" : tipo === "erro" ? "bg-rose-600" : "bg-amplaDark");
  txt.textContent = msg;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 3200);
}

function toggleDrawer(abrir) {
  document.getElementById("drawerBackdrop")?.classList.toggle("hidden", !abrir);
  document.getElementById("drawerMenu")?.classList.toggle("-translate-x-full", !abrir);
}

function totalOrcamento() {
  return Number(estadoOrc.itens.reduce((s, i) => s + Number(i.quantidade || 0) * Number(i.valor_unitario || 0), 0).toFixed(2));
}

function renderizarItens() {
  const el = document.getElementById("listaItensOrc");
  const qtd = estadoOrc.itens.reduce((s, i) => s + Number(i.quantidade || 0), 0);
  document.getElementById("lblQtdItensOrc").textContent = `${qtd} itens`;
  document.getElementById("lblTotalOrc").textContent = fmtMoeda(totalOrcamento());
  if (!el) return;
  if (!estadoOrc.itens.length) {
    el.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Adicione produtos ao orçamento.</p>';
    return;
  }
  el.innerHTML = estadoOrc.itens.map((i, idx) => `
    <div class="border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
      <div class="min-w-0">
        <p class="font-bold text-slate-800 truncate">${escHtml(i.descricao_produto || i.codigo_produto)}</p>
        <p class="text-[11px] text-slate-500">Cód. ${escHtml(i.codigo_produto)} • ${fmtMoeda(i.valor_unitario)}</p>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="alterarQtd(${idx}, -1)" class="w-7 h-7 rounded-lg bg-slate-100 font-bold">-</button>
        <span class="w-8 text-center font-bold">${Number(i.quantidade)}</span>
        <button type="button" onclick="alterarQtd(${idx}, 1)" class="w-7 h-7 rounded-lg bg-slate-100 font-bold">+</button>
      </div>
    </div>
  `).join("");
}

function alterarQtd(idx, delta) {
  const item = estadoOrc.itens[idx];
  if (!item) return;
  const nova = Number((Number(item.quantidade || 0) + delta).toFixed(2));
  if (nova <= 0) estadoOrc.itens.splice(idx, 1);
  else item.quantidade = nova;
  renderizarItens();
}

function adicionarItem(prod) {
  if (estadoOrc.status !== "O") return toast("Orçamento já convertido.", "erro");
  const cod = String(prod.prdcodigo || "");
  const achado = estadoOrc.itens.find((i) => String(i.codigo_produto) === cod);
  if (achado) achado.quantidade = Number((Number(achado.quantidade || 0) + 1).toFixed(2));
  else estadoOrc.itens.push({
    codigo_produto: cod,
    descricao_produto: String(prod.prddescricao || ""),
    quantidade: 1,
    valor_unitario: Number(prod.prdprecovenda || 0)
  });
  renderizarItens();
}

function renderizarGrupos() {
  const el = document.getElementById("listaGrupos");
  if (!el) return;
  const btns = [{ chave: "TODOS", desc: "Todos" }, ...estadoOrc.grupos.map((g) => ({ chave: String(g.grupochave), desc: String(g.grupodescricao || "") }))];
  el.innerHTML = btns.map((b) => `
    <button type="button" onclick="selecionarGrupo('${escHtml(b.chave)}')"
      class="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold truncate ${estadoOrc.grupoAtivo === b.chave ? "bg-amplaOrange text-white" : "bg-white text-slate-700 border border-slate-200"}">
      ${escHtml(b.desc)}
    </button>
  `).join("");
}

function selecionarGrupo(chave) {
  estadoOrc.grupoAtivo = chave;
  renderizarGrupos();
  buscarProdutosApi();
}

function renderizarProdutos() {
  const el = document.getElementById("listaProdutos");
  if (!el) return;
  const termo = (document.getElementById("inpBuscaProduto")?.value || "").trim().toUpperCase();
  const lista = estadoOrc.produtos.filter((p) => !termo || String(p.prddescricao || "").toUpperCase().includes(termo) || String(p.prdcodigo || "").toUpperCase().includes(termo));
  el.innerHTML = lista.map((p, idx) => `
    <div class="bg-white rounded-2xl border border-slate-200 p-3 flex flex-col justify-between gap-2">
      <div>
        <span class="text-[10px] font-bold text-slate-400">CÓD. ${escHtml(p.prdcodigo)}</span>
        <p class="text-xs font-bold text-slate-800 line-clamp-2">${escHtml(p.prddescricao)}</p>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-bold text-amplaDark">${fmtMoeda(p.prdprecovenda)}</span>
        <button type="button" onclick="adicionarItemPorIdx(${idx})" class="px-3 py-1.5 rounded-xl bg-amplaOrange text-white text-xs font-bold">+ Adicionar</button>
      </div>
    </div>
  `).join("");
  estadoOrc._produtosFiltrados = lista;
}

function adicionarItemPorIdx(idx) {
  const p = estadoOrc._produtosFiltrados?.[idx];
  if (p) adicionarItem(p);
}

async function carregarBase() {
  const [rCfopOrc, rCfopVenda, rGrp] = await Promise.all([
    fetch("/api/cfops?somente_sem_estoque=1"),
    fetch("/api/cfops"),
    fetch("/api/grupos")
  ]);
  const dCfopOrc = await rCfopOrc.json();
  const dCfopVenda = await rCfopVenda.json();
  const dGrp = await rGrp.json();

  const selOrc = document.getElementById("cbxCFOP");
  if (selOrc && dCfopOrc.cfops?.length) {
    selOrc.innerHTML = dCfopOrc.cfops.map((c) => `<option value="${escHtml(c.cfopcodigo)}">${escHtml(c.cfopcodigo)} - ${escHtml(c.cfopdescricao || "")}</option>`).join("");
  }
  const selVenda = document.getElementById("cbxCfopVenda");
  if (selVenda && dCfopVenda.cfops?.length) {
    selVenda.innerHTML = dCfopVenda.cfops.map((c) => `<option value="${escHtml(c.cfopcodigo)}">${escHtml(c.cfopcodigo)} - ${escHtml(c.cfopdescricao || "")}</option>`).join("");
  }
  estadoOrc.grupos = dGrp.grupos || [];
  renderizarGrupos();
  await buscarProdutosApi();
}

async function buscarProdutosApi() {
  const params = new URLSearchParams();
  const busca = (document.getElementById("inpBuscaProduto")?.value || "").trim();
  if (busca) params.set("busca", busca);
  if (estadoOrc.grupoAtivo !== "TODOS") params.set("grupo", estadoOrc.grupoAtivo);
  const r = await fetch(`/api/produtos?${params.toString()}`);
  const d = await r.json();
  estadoOrc.produtos = d.produtos || [];
  renderizarProdutos();
}

async function buscarClientePorCodigo() {
  const cod = (document.getElementById("edtCodCliente")?.value || "").trim();
  if (!cod) return toast("Informe o código do cliente.", "erro");
  const r = await fetch(`/api/clientes/${encodeURIComponent(cod)}`);
  const d = await r.json();
  if (r.ok && d.cliente) {
    document.getElementById("lblNomeCliente").textContent = `${d.cliente.forcodigo} - ${d.cliente.fornome}`;
    document.getElementById("lblSubCliente").textContent = `${d.cliente.forcidade || ""} ${d.cliente.forestado ? "/ " + d.cliente.forestado : ""}`;
  } else {
    toast("Cliente não encontrado.", "erro");
  }
}

function abrirModalClientes() { document.getElementById("modalClientes")?.classList.remove("hidden"); buscarClientesModalApi(); }
function fecharModalClientes() { document.getElementById("modalClientes")?.classList.add("hidden"); }

async function buscarClientesModalApi() {
  const busca = (document.getElementById("inpBuscaClienteModal")?.value || "").trim();
  const r = await fetch(`/api/clientes?busca=${encodeURIComponent(busca)}`);
  const d = await r.json();
  const lista = d.clientes || [];
  document.getElementById("listaClientesModal").innerHTML = lista.map((c) => `
    <button type="button" onclick="selecionarCliente('${escHtml(c.forcodigo)}', '${escHtml(c.fornome)}', '${escHtml(c.forcidade || "")}', '${escHtml(c.forestado || "")}')"
      class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-amplaOrange">
      <p class="text-xs font-bold">${escHtml(c.forcodigo)} - ${escHtml(c.fornome)}</p>
      <p class="text-[11px] text-slate-500">${escHtml(c.forcnpj || "")}</p>
    </button>
  `).join("");
}

function selecionarCliente(cod, nome, cid, uf) {
  document.getElementById("edtCodCliente").value = cod;
  document.getElementById("lblNomeCliente").textContent = `${cod} - ${nome}`;
  document.getElementById("lblSubCliente").textContent = `${cid}${uf ? " / " + uf : ""}`;
  fecharModalClientes();
}

function abrirModalOrcamentos() { document.getElementById("modalOrcamentos")?.classList.remove("hidden"); carregarListaOrcamentos(); }
function fecharModalOrcamentos() { document.getElementById("modalOrcamentos")?.classList.add("hidden"); }

async function carregarListaOrcamentos() {
  const r = await fetch("/api/orcamentos");
  const d = await r.json();
  const lista = d.orcamentos || [];
  document.getElementById("listaOrcamentosModal").innerHTML = lista.map((o) => `
    <button type="button" onclick="abrirOrcamento(${o.movchave})" class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-amplaOrange">
      <div class="flex justify-between text-xs font-bold">
        <span>Orçamento #${o.movchave} ${o.movdocumento ? `(Doc. ${escHtml(o.movdocumento)})` : ""}</span>
        <span>${fmtMoeda(o.movtotal)}</span>
      </div>
      <p class="text-[11px] text-slate-500">${escHtml(o.cliente_nome || "")} ${o.movcancelada === "S" ? "• CANCELADO" : ""}</p>
    </button>
  `).join("") || '<p class="text-xs text-slate-400 text-center py-4">Nenhum orçamento.</p>';
}

async function abrirOrcamento(chave) {
  const r = await fetch(`/api/orcamentos/${chave}`);
  const d = await r.json();
  if (!r.ok || !d.orcamento) return toast("Erro ao abrir orçamento.", "erro");
  const o = d.orcamento;
  estadoOrc.chaveOrcamento = o.movchave;
  estadoOrc.status = o.movtipo2 || "O";
  estadoOrc.itens = (d.itens || []).map((i) => ({
    codigo_produto: i.itemproduto,
    descricao_produto: i.itemdescricao,
    quantidade: Number(i.itemquantia || 0),
    valor_unitario: Number(i.itemvalorunit || 0)
  }));
  document.getElementById("edtNumOrcamento").value = o.movchave;
  document.getElementById("edtCodCliente").value = o.movclifor || "";
  document.getElementById("lblNomeCliente").textContent = `${o.movclifor || ""} - ${o.fornome || ""}`;
  document.getElementById("badgeStatusOrc").textContent = o.movcancelada === "S" ? "Cancelado" : `Orçamento #${o.movchave}`;
  renderizarItens();
  fecharModalOrcamentos();
}

function novoOrcamento() {
  estadoOrc.chaveOrcamento = null;
  estadoOrc.status = "O";
  estadoOrc.itens = [];
  document.getElementById("edtNumOrcamento").value = "Automático";
  document.getElementById("edtCodCliente").value = "";
  document.getElementById("lblNomeCliente").textContent = "Selecione um cliente";
  document.getElementById("badgeStatusOrc").textContent = "Novo Orçamento";
  renderizarItens();
}

async function salvarOrcamento() {
  const payload = {
    chave_orcamento: estadoOrc.chaveOrcamento || 0,
    codigo_cliente: Number(document.getElementById("edtCodCliente")?.value || 0),
    data_orcamento: document.getElementById("dtpDataOrc")?.value || "",
    validade: document.getElementById("dtpValidadeOrc")?.value || "",
    cfop: document.getElementById("cbxCFOP")?.value || "",
    itens: estadoOrc.itens
  };
  const r = await fetch("/api/orcamentos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const d = await r.json();
  if (!r.ok || d.status !== "sucesso") return toast(d.mensagem || "Erro ao gravar.", "erro");
  estadoOrc.chaveOrcamento = d.chave_orcamento;
  document.getElementById("edtNumOrcamento").value = d.chave_orcamento;
  toast(d.mensagem, "sucesso");
}

async function converterEmPedido() {
  if (!estadoOrc.chaveOrcamento) return toast("Salve o orçamento antes de converter.", "erro");
  const cfopVenda = document.getElementById("cbxCfopVenda")?.value || "";
  const r = await fetch(`/api/orcamentos/${estadoOrc.chaveOrcamento}/converter-pedido`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cfop_venda: cfopVenda })
  });
  const d = await r.json();
  if (!r.ok || d.status !== "sucesso") return toast(d.mensagem || "Erro ao converter.", "erro");
  estadoOrc.status = "P";
  document.getElementById("badgeStatusOrc").textContent = `Convertido em Pedido #${d.chave_pedido}`;
  toast(d.mensagem, "sucesso");
}

async function cancelarOrcamento() {
  if (!estadoOrc.chaveOrcamento) return toast("Selecione um orçamento salvo.", "erro");
  const r = await fetch(`/api/orcamentos/${estadoOrc.chaveOrcamento}/cancelar`, { method: "POST" });
  const d = await r.json();
  if (!r.ok || d.status !== "sucesso") return toast(d.mensagem || "Erro ao cancelar.", "erro");
  toast(d.mensagem, "sucesso");
}

async function excluirOrcamento() {
  if (!estadoOrc.chaveOrcamento) return toast("Selecione um orçamento salvo.", "erro");
  const r = await fetch(`/api/orcamentos/${estadoOrc.chaveOrcamento}`, { method: "DELETE" });
  const d = await r.json();
  if (!r.ok || d.status !== "sucesso") return toast(d.mensagem || "Erro ao excluir.", "erro");
  novoOrcamento();
  toast(d.mensagem, "sucesso");
}

document.addEventListener("DOMContentLoaded", async () => {
  const hoje = new Date();
  const isoHoje = hoje.toISOString().slice(0, 10);
  const isoVal = new Date(hoje.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  document.getElementById("dtpDataOrc").value = isoHoje;
  document.getElementById("dtpValidadeOrc").value = isoVal;
  renderizarItens();
  await carregarBase();
});