(function () {
  const CHAVE_STORAGE_ACAO = "ampla_ia_acao_pendente";

  const MODULO_MAP = {
    clientes: "CLIENTES",
    pedidos: "PEDIDOS",
    orcamentos: "ORCAMENTOS",
    "orçamentos": "ORCAMENTOS"
  };

  const PLACEHOLDERS_MODULO = {
    CLIENTES: "Ex.: cadastrar cliente TESTEEE, CPF/CNPJ ou buscar...",
    PEDIDOS: "Ex.: montar pedido para cliente 12, 2 itens...",
    ORCAMENTOS: "Ex.: orçamento sem estoque para cliente 12..."
  };

  function detectarModulo() {
    const attr = (document.body?.dataset?.iaModulo || "").trim().toLowerCase();
    if (MODULO_MAP[attr]) return MODULO_MAP[attr];
    const path = (window.location.pathname || "").toLowerCase();
    if (path.includes("cliente")) return "CLIENTES";
    if (path.includes("pedido")) return "PEDIDOS";
    if (path.includes("orcamento")) return "ORCAMENTOS";
    return "AMPLA_IA";
  }

  function dispararEventoCampo(el) {
    if (!el) return;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function preencherCampo(id, valor) {
    if (valor === undefined || valor === null || valor === "") return;
    const el = document.getElementById(id);
    if (!el) return;
    el.value = String(valor);
    dispararEventoCampo(el);
  }

  function aplicarClienteNaTela(payload) {
    const p = payload || {};
    const pessoaTipo = String(p.pessoa_tipo || p.forfisjuridica || "").toUpperCase();
    if (pessoaTipo === "F" || pessoaTipo === "J") {
      preencherCampo("forfisjuridica", pessoaTipo);
      if (typeof window.aoMudarPessoaTipo === "function") {
        window.aoMudarPessoaTipo();
      }
    }

    preencherCampo("forcnpj", p.cpf_cnpj || p.cnpj || p.cpf || p.forcnpj);
    preencherCampo("forestado", p.uf || p.estado || p.forestado);
    preencherCampo("fornome", p.nome || p.razao_social || p.fornome);
    preencherCampo("forfantasia", p.fantasia || p.nome_fantasia || p.forfantasia);
    preencherCampo("fortip", p.tipo_pessoa || p.fortip);
    preencherCampo("forcontribuinteicms", p.contribuinte_icms || p.forcontribuinteicms);
    preencherCampo("fordddfone", p.ddd || p.fordddfone);
    preencherCampo("forfone", p.telefone || p.fone || p.forfone);
    preencherCampo("forcelular", p.celular || p.whatsapp || p.forcelular);
    preencherCampo("forcontato", p.contato || p.forcontato);
    preencherCampo("foremail", p.email || p.foremail);
    preencherCampo("for_email_secundario", p.email_secundario || p.for_email_secundario);
    preencherCampo("forcep", p.cep || p.forcep);
    preencherCampo("forcodmunicipio", p.ibge || p.cod_municipio || p.forcodmunicipio);
    preencherCampo("foriestadual", p.ie || p.insc_estadual || p.foriestadual);
    preencherCampo("forendereco", p.endereco || p.logradouro || p.forendereco);
    preencherCampo("fornumerocasa", p.numero || p.fornumerocasa);
    preencherCampo("forbairro", p.bairro || p.forbairro);
    preencherCampo("forcidade", p.cidade || p.forcidade);
    preencherCampo("forcomplementoend", p.complemento || p.forcomplementoend);
  }

  function aplicarMovimentoNaTela(payload, modulo) {
    const p = payload || {};
    const codCliente = p.codigo_cliente || p.cod_cliente || p.cliente_codigo;
    if (codCliente) {
      preencherCampo("edtCodCliente", codCliente);
      if (typeof window.buscarClientePorCodigo === "function") {
        window.buscarClientePorCodigo();
      }
    }

    if (modulo === "PEDIDOS") {
      preencherCampo("dtpDataPedido", p.data_pedido || p.data);
      preencherCampo("dtpDataFaturado", p.data_faturado);
      if (p.cfop) preencherCampo("cbxCFOP", p.cfop);
      if (p.desconto_valor !== undefined) preencherCampo("edtDescontoValor", p.desconto_valor);
      if (p.acrescimo_valor !== undefined) preencherCampo("edtAcrescimoValor", p.acrescimo_valor);
    } else if (modulo === "ORCAMENTOS") {
      preencherCampo("dtpDataOrc", p.data_orcamento || p.data);
      preencherCampo("dtpValidadeOrc", p.validade);
      if (p.cfop) preencherCampo("cbxCFOP", p.cfop);
      if (p.cfop_venda) preencherCampo("cbxCfopVenda", p.cfop_venda);
    }

    if (Array.isArray(p.itens) && p.itens.length > 0) {
      window.__iaItensSugeridos = p.itens;
      if (typeof window.aplicarItensIA === "function") {
        window.aplicarItensIA(p.itens);
      }
    }
  }

  function aplicarAcaoNaTela(acao, moduloAtual) {
    if (!acao || typeof acao !== "object") return false;
    const tipo = String(acao.tipo || "").trim();
    const payload = acao.payload || {};
    const modulo = moduloAtual || detectarModulo();

    if (tipo === "preparar_cliente" || tipo === "buscar_cliente") {
      if (modulo === "CLIENTES") {
        aplicarClienteNaTela(payload);
        return true;
      }
      const termo = payload.nome || payload.cpf_cnpj || payload.codigo || "";
      const busca = document.getElementById("inpBuscaClienteModal") || document.getElementById("edtCodCliente");
      if (busca && termo) {
        busca.value = String(termo);
        dispararEventoCampo(busca);
        return true;
      }
    }

    if (tipo === "preparar_pedido" || tipo === "preparar_orcamento" || tipo === "preparar_conversao_pedido") {
      aplicarMovimentoNaTela(payload, modulo);
      return true;
    }

    return false;
  }

  function consumirAcaoPendenteSession() {
    let raw = null;
    try {
      raw = sessionStorage.getItem(CHAVE_STORAGE_ACAO);
    } catch {
      return;
    }
    if (!raw) return;

    try {
      const dado = JSON.parse(raw);
      const moduloAtual = detectarModulo();
      if (!dado || !dado.acao) return;
      if (dado.modulo && dado.modulo !== moduloAtual) return;

      sessionStorage.removeItem(CHAVE_STORAGE_ACAO);
      setTimeout(() => {
        aplicarAcaoNaTela(dado.acao, moduloAtual);
      }, 150);
    } catch {
      try {
        sessionStorage.removeItem(CHAVE_STORAGE_ACAO);
      } catch {}
    }
  }

  function ajustarPlaceholderWidget() {
    const modulo = detectarModulo();
    const texto = PLACEHOLDERS_MODULO[modulo];
    if (!texto) return;
    const inputs = document.querySelectorAll(
      'input[placeholder*="orçamento para Maria"], textarea[placeholder*="orçamento para Maria"]'
    );
    inputs.forEach((el) => {
      el.placeholder = texto;
    });
  }

  window.AmplaIAIntegracao = {
    detectarModulo,
    aplicarAcaoNaTela,
    ajustarPlaceholderWidget
  };

  window.addEventListener("ampla:ia-acao-aplicada", function (ev) {
    const detalhe = ev.detail || {};
    aplicarAcaoNaTela(detalhe.acao, detalhe.modulo);
  });

  document.addEventListener("DOMContentLoaded", function () {
    ajustarPlaceholderWidget();
    consumirAcaoPendenteSession();
  });
})();