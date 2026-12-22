function escHtmlIA(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function iniciarWidgetIA({ modulo, getContexto, onAplicarAcao }) {
  const wrapper = document.createElement("div");
  wrapper.className = "fixed bottom-4 left-4 z-40";
  wrapper.innerHTML = `
    <button type="button" id="btnToggleIA"
      class="px-4 py-2.5 rounded-full bg-amplaDark text-white text-xs font-bold shadow-lg border border-orange-500/40">
      IA • ${escHtmlIA(modulo)}
    </button>
    <div id="painelIA" class="hidden mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-xs">
      <div class="bg-amplaDark text-white px-3.5 py-2.5 flex justify-between items-center">
        <span class="font-bold">Assistente IA (${escHtmlIA(modulo)})</span>
        <button type="button" id="btnFecharIA" class="text-slate-300 hover:text-white">✕</button>
      </div>
      <div id="logIA" class="p-3 space-y-2 max-h-60 overflow-y-auto bg-slate-50"></div>
      <div id="boxConfirmacaoIA" class="hidden p-2.5 bg-amber-50 border-t border-amber-200 space-y-1.5">
        <p id="textoAcaoIA" class="font-semibold text-amber-900"></p>
        <div class="flex gap-2">
          <button type="button" id="btnConfirmarIA" class="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Confirmar e aplicar</button>
          <button type="button" id="btnDescartarIA" class="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold">Cancelar</button>
        </div>
      </div>
      <form id="formIA" class="p-2.5 border-t flex gap-1.5">
        <input id="inpIA" type="text" placeholder="Ex.: orçamento para Maria, 3 itens..."
          class="flex-1 bg-slate-100 rounded-xl px-3 py-2 focus:outline-none" />
        <button type="submit" class="px-3 py-2 rounded-xl bg-amplaOrange text-white font-bold">Enviar</button>
      </form>
    </div>
  `;
  document.body.appendChild(wrapper);

  let acaoPendente = null;
  let enviando = false;
  const painel = wrapper.querySelector("#painelIA");
  const log = wrapper.querySelector("#logIA");
  const boxConf = wrapper.querySelector("#boxConfirmacaoIA");
  const btnEnviar = wrapper.querySelector('#formIA button[type="submit"]');

  wrapper.querySelector("#btnToggleIA").onclick = () => painel.classList.toggle("hidden");
  wrapper.querySelector("#btnFecharIA").onclick = () => painel.classList.add("hidden");

  const addMsg = (autor, texto) => {
    const div = document.createElement("div");
    div.className = autor === "Você"
      ? "text-right font-semibold text-slate-700"
      : "text-left text-slate-800 bg-white p-2 rounded-xl border border-slate-200";
    div.textContent = `${autor}: ${texto}`;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  };

  wrapper.querySelector("#btnDescartarIA").onclick = () => {
    acaoPendente = null;
    boxConf.classList.add("hidden");
  };

  wrapper.querySelector("#btnConfirmarIA").onclick = async () => {
    if (!acaoPendente) return;
    const btnConf = wrapper.querySelector("#btnConfirmarIA");
    btnConf.disabled = true;
    try {
      const ctx = getContexto ? getContexto() : {};
      const r = await fetch("/api/ia/confirmar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modulo, movchave: ctx.movchave || null, acao: acaoPendente })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.status === "erro") {
        addMsg("Sistema", d.mensagem || "Falha ao confirmar ação no servidor.");
        return;
      }
      if (onAplicarAcao) onAplicarAcao(acaoPendente);
      acaoPendente = null;
      boxConf.classList.add("hidden");
      addMsg("Sistema", "Ação aplicada na tela. Revise e clique em Gravar.");
    } catch {
      addMsg("Sistema", "Erro de comunicação ao confirmar ação.");
    } finally {
      btnConf.disabled = false;
    }
  };

  wrapper.querySelector("#formIA").onsubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    const inp = wrapper.querySelector("#inpIA");
    const msg = (inp.value || "").trim();
    if (!msg) return;
    inp.value = "";
    addMsg("Você", msg);

    enviando = true;
    if (btnEnviar) btnEnviar.disabled = true;
    try {
      const ctx = getContexto ? getContexto() : {};
      const r = await fetch("/api/ia/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modulo, mensagem: msg, contexto: ctx, movchave: ctx.movchave || null })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        addMsg("IA", d.mensagem || d.resposta || `Erro HTTP ${r.status}.`);
        return;
      }
      addMsg("IA", d.resposta || "Sem resposta.");

      if (d.acao && d.acao.tipo) {
        acaoPendente = d.acao;
        wrapper.querySelector("#textoAcaoIA").textContent = `Ação sugerida: ${d.acao.tipo}`;
        boxConf.classList.remove("hidden");
      }
    } catch {
      addMsg("IA", "Erro de comunicação com o assistente.");
    } finally {
      enviando = false;
      if (btnEnviar) btnEnviar.disabled = false;
    }
  };
}