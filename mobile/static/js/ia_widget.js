function escHtmlIA(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function iniciarWidgetIA({ modulo, getContexto, onAplicarAcao }) {
  const existente = document.getElementById("widgetIAContainer");
  if (existente) existente.remove();

  const placeholders = {
    CLIENTES: "Ex.: buscar cliente TESTEEE ou preparar cadastro...",
    ORCAMENTOS: "Ex.: orçamento para Maria, 3 itens...",
    PEDIDOS: "Ex.: pedido para cliente 12, 2 itens..."
  };
  const placeholder = placeholders[String(modulo || "").toUpperCase()] || "Ex.: orçamento para Maria, 3 itens...";

  const wrapper = document.createElement("div");
  wrapper.id = "widgetIAContainer";
  wrapper.className = "fixed bottom-4 left-4 z-40";
  wrapper.innerHTML = `
    <button type="button" id="btnToggleIA" aria-expanded="false" aria-controls="painelIA"
      class="px-4 py-2.5 rounded-full bg-amplaDark text-white text-xs font-bold shadow-lg border border-orange-500/40 hover:bg-amplaDarker transition">
      IA • ${escHtmlIA(modulo)}
    </button>
    <div id="painelIA" role="dialog" aria-label="Assistente IA"
      class="hidden mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-xs">
      <div class="bg-amplaDark text-white px-3.5 py-2.5 flex justify-between items-center">
        <span class="font-bold">Assistente IA (${escHtmlIA(modulo)})</span>
        <button type="button" id="btnFecharIA" aria-label="Fechar assistente" class="text-slate-300 hover:text-white font-bold">X</button>
      </div>
      <div id="logIA" aria-live="polite" class="p-3 space-y-2 max-h-60 overflow-y-auto bg-slate-50"></div>
      <div id="boxConfirmacaoIA" class="hidden p-2.5 bg-amber-50 border-t border-amber-200 space-y-1.5">
        <p id="textoAcaoIA" class="font-semibold text-amber-900"></p>
        <div id="detalheAcaoIA" class="text-[11px] text-slate-700 space-y-0.5"></div>
        <div class="flex gap-2">
          <button type="button" id="btnConfirmarIA" class="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-60">Confirmar e aplicar</button>
          <button type="button" id="btnDescartarIA" class="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold">Cancelar</button>
        </div>
      </div>
      <form id="formIA" class="p-2.5 border-t flex gap-1.5">
        <input id="inpIA" type="text" autocomplete="off" placeholder="${escHtmlIA(placeholder)}"
          class="flex-1 bg-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amplaOrange" />
        <button type="submit" class="px-3 py-2 rounded-xl bg-amplaOrange hover:bg-amplaOrangeHover text-white font-bold disabled:opacity-60">Enviar</button>
      </form>
    </div>
  `;
  document.body.appendChild(wrapper);

  let acaoPendente = null;
  let ultimaRespostaIA = null;
  let ultimaAcaoIA = null;
  let enviando = false;

  const btnToggle = wrapper.querySelector("#btnToggleIA");
  const btnFechar = wrapper.querySelector("#btnFecharIA");
  const painel = wrapper.querySelector("#painelIA");
  const log = wrapper.querySelector("#logIA");
  const boxConf = wrapper.querySelector("#boxConfirmacaoIA");
  const detalheAcao = wrapper.querySelector("#detalheAcaoIA");
  const form = wrapper.querySelector("#formIA");
  const inp = wrapper.querySelector("#inpIA");
  const btnEnviar = form.querySelector('button[type="submit"]');
  const btnConfirmar = wrapper.querySelector("#btnConfirmarIA");
  const btnDescartar = wrapper.querySelector("#btnDescartarIA");

  const alternarPainel = (abrir) => {
    const vaiAbrir = typeof abrir === "boolean" ? abrir : painel.classList.contains("hidden");
    painel.classList.toggle("hidden", !vaiAbrir);
    btnToggle.setAttribute("aria-expanded", String(vaiAbrir));
    if (vaiAbrir) inp.focus();
    else btnToggle.focus();
  };

  btnToggle.addEventListener("click", () => alternarPainel());
  btnFechar.addEventListener("click", () => alternarPainel(false));

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !painel.classList.contains("hidden")) {
      alternarPainel(false);
    }
  });

  const addMsg = (autor, texto) => {
    const div = document.createElement("div");
    div.className = autor === "Você"
      ? "text-right font-semibold text-slate-700"
      : "text-left text-slate-800 bg-white p-2 rounded-xl border border-slate-200";
    div.textContent = `${autor}: ${texto}`;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  };

  btnDescartar.addEventListener("click", () => {
    acaoPendente = null;
    if (detalheAcao) detalheAcao.innerHTML = "";
    boxConf.classList.add("hidden");
  });

  btnConfirmar.addEventListener("click", async () => {
    if (!acaoPendente) return;
    btnConfirmar.disabled = true;
    try {
      const ctx = typeof getContexto === "function" ? (getContexto() || {}) : {};
      const r = await fetch("/api/ia/confirmar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modulo,
          movchave: ctx.movchave || null,
          forcodigo: ctx.forcodigo || null,
          acao: acaoPendente
        })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.status === "erro") {
        addMsg("Sistema", d.mensagem || "Falha ao confirmar ação no servidor.");
        return;
      }
      if (typeof onAplicarAcao === "function") onAplicarAcao(acaoPendente);
      window.dispatchEvent(
        new CustomEvent("ampla:ia-acao-aplicada", {
          detail: { modulo, acao: acaoPendente }
        })
      );
      acaoPendente = null;
      if (detalheAcao) detalheAcao.innerHTML = "";
      boxConf.classList.add("hidden");
      addMsg("Sistema", d.mensagem || "Ação aplicada na tela. Revise e clique em Gravar.");
    } catch {
      addMsg("Sistema", "Erro de comunicação ao confirmar ação.");
    } finally {
      btnConfirmar.disabled = false;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviando) return;
    const msg = (inp.value || "").trim();
    if (!msg) return;
    inp.value = "";
    addMsg("Você", msg);

    enviando = true;
    if (btnEnviar) btnEnviar.disabled = true;
    try {
      const ctxBase = typeof getContexto === "function" ? (getContexto() || {}) : {};
      const ctx = {
        ...ctxBase,
        ultima_resposta: ultimaRespostaIA || null,
        ultima_acao: ultimaAcaoIA || null
      };
      const r = await fetch("/api/ia/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modulo,
          mensagem: msg,
          contexto: ctx,
          movchave: ctxBase.movchave || null
        })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        addMsg("IA", d.mensagem || d.resposta || `Erro HTTP ${r.status}.`);
        return;
      }

      ultimaRespostaIA = d.resposta || d.mensagem || null;
      ultimaAcaoIA = d.acao || null;
      addMsg("IA", ultimaRespostaIA || "Sem resposta.");

      if (d.acao && d.acao.tipo) {
        acaoPendente = d.acao;
        const resumo = d.acao.descricao || d.acao.tipo;
        wrapper.querySelector("#textoAcaoIA").textContent = `Ação sugerida: ${resumo}`;
        if (detalheAcao) {
          const entries = Object.entries(d.acao.payload || {}).filter(
            ([, v]) => v !== null && v !== undefined && String(v).trim() !== ""
          );
          detalheAcao.innerHTML = entries
            .map(([k, v]) => `<div><strong>${escHtmlIA(k)}:</strong> ${escHtmlIA(typeof v === "object" ? JSON.stringify(v) : v)}</div>`)
            .join("");
        }
        boxConf.classList.remove("hidden");
      }
    } catch {
      addMsg("IA", "Erro de comunicação com o assistente.");
    } finally {
      enviando = false;
      if (btnEnviar) btnEnviar.disabled = false;
    }
  });
}