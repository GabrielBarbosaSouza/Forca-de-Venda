(function () {
  function aplicarAcaoPadrao(modulo, acao) {
    if (!acao || typeof acao !== "object") return;

    const chave =
      acao.movchave ||
      acao.chave_orcamento ||
      acao.chave_pedido ||
      acao.chave ||
      null;
    const forcodigo = acao.forcodigo || acao.codigo_cliente || null;

    if (modulo === "Clientes") {
      if (forcodigo && typeof carregarCadastroPorCodigo === "function") {
        carregarCadastroPorCodigo(forcodigo);
      } else if (typeof carregarCadastros === "function") {
        carregarCadastros();
      }
      return;
    }

    if (modulo === "Orçamentos") {
      if (chave && typeof abrirOrcamento === "function") {
        abrirOrcamento(chave);
      } else if (typeof carregarListaOrcamentos === "function") {
        carregarListaOrcamentos();
      }
      return;
    }

    if (modulo === "Pedidos") {
      if (chave && typeof abrirPedidoExistente === "function") {
        abrirPedidoExistente(chave);
      } else if (typeof buscarProdutosApi === "function") {
        buscarProdutosApi();
      }
    }
  }

  function resolverContexto(modulo) {
    if (modulo === "Clientes") {
      const cod = Number(document.getElementById("forcodigo")?.value || 0);
      return { forcodigo: cod > 0 ? cod : null };
    }
    if (modulo === "Orçamentos") {
      return { movchave: window.estadoOrc?.chaveOrcamento || null };
    }
    if (modulo === "Pedidos") {
      return { movchave: window.estadoPedido?.chavePedido || null };
    }
    return {};
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof iniciarWidgetIA !== "function") return;

    const body = document.body;
    const modulo =
      body?.dataset?.iaModulo ||
      (document.getElementById("formCliente") ? "Clientes" : null) ||
      (document.getElementById("listaItensOrc") ? "Orçamentos" : null) ||
      (document.getElementById("listaItensDesktop") ? "Pedidos" : null);

    if (!modulo) return;

    iniciarWidgetIA({
      modulo,
      getContexto: () => resolverContexto(modulo),
      onAplicarAcao: (acao) => aplicarAcaoPadrao(modulo, acao)
    });
  });
})();