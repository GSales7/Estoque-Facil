/* =========================================================
   ESTOQUE FÁCIL - DASHBOARD / LOJA
   =========================================================

   Funcionalidades:

   - Carregar produtos do Supabase
   - Exibir produtos na vitrine
   - Controlar quantidades
   - Adicionar produtos ao carrinho
   - Persistir carrinho no sessionStorage
   - Exibir e atualizar carrinho
   - Verificar login
   - Finalizar compra
   - Registrar vendas
   - Atualizar estoque

   OBSERVAÇÃO:

   Este projeto está utilizando operações diretamente
   pelo JavaScript, sem uma transação no banco.

   Para fins acadêmicos, implementamos verificações
   e tentativas de reversão em caso de erro.

========================================================= */

/* =========================================================
   ELEMENTOS
========================================================= */

const productsContainer = document.getElementById("productsContainer");

const productsCount = document.getElementById("productsCount");

const cartContainer = document.getElementById("cartContainer");

const cartItemsCount = document.getElementById("cartItemsCount");

const cartSubtotal = document.getElementById("cartSubtotal");

const cartTotal = document.getElementById("cartTotal");

const checkoutButton = document.getElementById("checkoutButton");

const loginButton = document.getElementById("loginButton");

const adminButton = document.getElementById("adminButton");

const logoutButton = document.getElementById("logoutButton");

const userInfo = document.getElementById("userInfo");

/* =========================================================
   VARIÁVEIS
========================================================= */

let produtos = [];

let carrinho = [];

let finalizandoCompra = false;

/* =========================================================
   ELEMENTOS E FUNÇÕES DAS MODAIS
========================================================= */

const purchaseModal = document.getElementById("purchaseModal");
const modalCloseButton = document.getElementById("modalCloseButton");
const modalIcon = document.getElementById("modalIcon");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const modalActions = document.getElementById("modalActions");

let modalResolve = null;

/* ABRIR MODAL */

function abrirModal() {
  purchaseModal.classList.remove("hidden");
  purchaseModal.setAttribute("aria-hidden", "false");
}

/* FECHAR MODAL */

function fecharModal(resultado = false) {
  purchaseModal.classList.add("hidden");
  purchaseModal.setAttribute("aria-hidden", "true");

  if (modalResolve) {
    modalResolve(resultado);
    modalResolve = null;
  }
}

/* MODAL DE CONFIRMAÇÃO DA COMPRA */

function modalConfirmacaoCompra() {
  return new Promise(function (resolve) {
    modalResolve = resolve;

    modalIcon.textContent = "🛒";
    modalTitle.textContent = "Confirmar compra";

    let totalCompra = 0;

    let listaProdutos = "";

    carrinho.forEach(function (item) {
      const subtotal = Number(item.preco) * Number(item.quantidade);

      totalCompra += subtotal;

      listaProdutos += `
                <div class="modal-product-row">
                    <span>
                        ${escaparHTML(item.quantidade)}x
                        ${escaparHTML(item.produto)}
                    </span>

                    <strong>
                        ${formatarMoeda(subtotal)}
                    </strong>
                </div>
            `;
    });

    modalContent.innerHTML = `
            <p class="modal-description">
                Confira os produtos e o valor total antes de confirmar.
            </p>

            <div class="modal-products-list">
                ${listaProdutos}
            </div>

            <div class="modal-total-row">
                <span>Total da compra</span>
                <strong>${formatarMoeda(totalCompra)}</strong>
            </div>
        `;

    modalActions.innerHTML = `
            <button
                type="button"
                class="modal-button modal-button-secondary"
                id="cancelPurchaseButton"
            >
                Cancelar
            </button>

            <button
                type="button"
                class="modal-button modal-button-primary"
                id="confirmPurchaseButton"
            >
                Confirmar compra
            </button>
        `;

    abrirModal();

    document
      .getElementById("cancelPurchaseButton")
      .addEventListener("click", function () {
        fecharModal(false);
      });

    document
      .getElementById("confirmPurchaseButton")
      .addEventListener("click", function () {
        fecharModal(true);
      });
  });
}

/* MODAL DE SUCESSO */

function mostrarModalSucesso(totalCompra) {
  modalResolve = null;

  modalIcon.textContent = "✅";
  modalTitle.textContent = "Compra realizada!";

  modalContent.innerHTML = `
        <p class="modal-description">
            Sua compra foi registrada com sucesso.
        </p>

        <div class="modal-success-total">
            <span>Valor total da compra</span>

            <strong>
                ${formatarMoeda(totalCompra)}
            </strong>
        </div>

        <p class="modal-thanks">
            Obrigado pela preferência!
        </p>
    `;

  modalActions.innerHTML = `
        <button
            type="button"
            class="modal-button modal-button-primary"
            id="successCloseButton"
        >
            Fechar
        </button>
    `;

  abrirModal();

  document
    .getElementById("successCloseButton")
    .addEventListener("click", function () {
      fecharModal();
    });
}

/* MODAL DE ERRO */

function mostrarModalErro(titulo, mensagem) {
  modalResolve = null;

  modalIcon.textContent = "⚠️";
  modalTitle.textContent = titulo;

  modalContent.innerHTML = `
        <p class="modal-description">
            ${escaparHTML(mensagem).replace(/\n/g, "<br>")}
        </p>
    `;

  modalActions.innerHTML = `
        <button
            type="button"
            class="modal-button modal-button-primary"
            id="errorCloseButton"
        >
            Entendi
        </button>
    `;

  abrirModal();

  document
    .getElementById("errorCloseButton")
    .addEventListener("click", function () {
      fecharModal();
    });
}

/* BOTÃO X */

modalCloseButton.addEventListener("click", function () {
  if (modalResolve) {
    fecharModal(false);
  } else {
    fecharModal();
  }
});

/* CLICAR NO FUNDO DA MODAL */

purchaseModal.addEventListener("click", function (event) {
  if (event.target === purchaseModal) {
    if (modalResolve) {
      fecharModal(false);
    } else {
      fecharModal();
    }
  }
});

/* ESC */

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !purchaseModal.classList.contains("hidden")) {
    if (modalResolve) {
      fecharModal(false);
    } else {
      fecharModal();
    }
  }
});

/* =========================================================
   FORMATAR MOEDA
========================================================= */

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/* =========================================================
   ESCAPAR HTML
========================================================= */

function escaparHTML(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =========================================================
   OBTER USUÁRIO LOGADO
========================================================= */

function obterUsuarioLogado() {
  try {
    const usuarioSalvo = sessionStorage.getItem("usuarioLogado");

    if (!usuarioSalvo) {
      return null;
    }

    return JSON.parse(usuarioSalvo);
  } catch (erro) {
    console.error("Erro ao recuperar usuário:", erro);

    return null;
  }
}

/* =========================================================
   CONFIGURAR CABEÇALHO
========================================================= */

function configurarCabecalho() {
  const usuarioLogado = obterUsuarioLogado();

  if (!usuarioLogado) {
    userInfo.textContent = "";

    loginButton.classList.remove("hidden");
    adminButton.classList.add("hidden");
    logoutButton.classList.add("hidden");

    return;
  }

  loginButton.classList.add("hidden");
  logoutButton.classList.remove("hidden");

  userInfo.textContent = "Olá, " + usuarioLogado.nome;

  /* VERIFICAR PERFIL DO USUÁRIO */

  const perfil = String(usuarioLogado.perfil || "")
    .trim()
    .toLowerCase();

  const perfisAdministradores = ["adm", "admin", "administrador"];

  const ehAdministrador = perfisAdministradores.includes(perfil);

  if (ehAdministrador) {
    adminButton.classList.remove("hidden");
  } else {
    adminButton.classList.add("hidden");
  }
}

/* =========================================================
   BOTÃO LOGIN
========================================================= */

loginButton.addEventListener("click", function () {
  window.location.href = "login.html";
});

/* =========================================================
   BOTÃO PAINEL ADMINISTRATIVO
========================================================= */

adminButton.addEventListener("click", function () {
  const usuarioLogado = obterUsuarioLogado();

  /* VERIFICAR SE ESTÁ LOGADO */

  if (!usuarioLogado) {
    window.location.href = "login.html";
    return;
  }

  /* VERIFICAR PERMISSÃO */

  const perfil = String(usuarioLogado.perfil || "")
    .trim()
    .toLowerCase();

  const perfisAdministradores = ["adm", "admin", "administrador"];

  const ehAdministrador = perfisAdministradores.includes(perfil);

  if (!ehAdministrador) {
    alert("Você não possui permissão para acessar o painel administrativo.");

    return;
  }

  /* REDIRECIONAR PARA O PAINEL */

  window.location.href = "admin.html";
});

/* =========================================================
   SAIR
========================================================= */

logoutButton.addEventListener("click", function () {
  const confirmar = confirm("Deseja realmente sair da sua conta?");

  if (!confirmar) {
    return;
  }

  sessionStorage.removeItem("usuarioLogado");

  configurarCabecalho();

  alert("Você saiu da sua conta.");
});

/* =========================================================
   CARREGAR PRODUTOS
========================================================= */

async function carregarProdutos() {
  try {
    if (!window.supabaseClient) {
      throw new Error("Cliente Supabase não inicializado.");
    }

    const { data, error } = await window.supabaseClient
      .from("produtos")
      .select("id_produto, produto, quantidade, preco, imagem, status")
      .eq("status", true)
      .order("produto");
    if (error) {
      throw error;
    }

    produtos = data || [];

    renderizarProdutos();
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);

    productsContainer.innerHTML = `

            <div class="error-message">

                <h3>Não foi possível carregar os produtos.</h3>

                <p>
                    Verifique sua conexão e tente novamente.
                </p>

            </div>

        `;

    productsCount.textContent = "Erro ao carregar produtos.";
  }
}

/* =========================================================
   RENDERIZAR PRODUTOS
========================================================= */

function renderizarProdutos() {
  productsContainer.innerHTML = "";

  productsCount.textContent =
    produtos.length +
    (produtos.length === 1 ? " produto encontrado" : " produtos encontrados");

  /* NENHUM PRODUTO */

  if (produtos.length === 0) {
    productsContainer.innerHTML = `

            <div class="empty-products">

                <div>📦</div>

                <h3>Nenhum produto cadastrado</h3>

                <p>
                    Os produtos aparecerão aqui quando forem cadastrados.
                </p>

            </div>

        `;

    return;
  }

  /* CARDS DOS PRODUTOS */

  produtos.forEach(function (produto) {
    const card = document.createElement("article");

    card.className = "product-card";

    const imagem =
      produto.imagem && produto.imagem.trim() !== "" ? produto.imagem : "";

    const estoque = Number(produto.quantidade || 0);

    const semEstoque = estoque <= 0;

    card.innerHTML = `

            <div class="product-image-container">

                ${
                  imagem
                    ? `
                            <img
                                class="product-image"
                                src="${escaparHTML(imagem)}"
                                alt="${escaparHTML(produto.produto)}"
                                onerror="this.onerror=null;this.parentElement.innerHTML='<div class=&quot;placeholder-image&quot;>📦</div>';"
                            >
                        `
                    : `
                            <div class="placeholder-image">
                                📦
                            </div>
                        `
                }

            </div>


            <div class="product-info">

                <h3 class="product-name">

                    ${escaparHTML(produto.produto)}

                </h3>


                <div class="product-price">

                    ${formatarMoeda(produto.preco)}

                </div>


                <div class="product-stock
                    ${semEstoque ? "out-of-stock" : ""}">

                    ${
                      semEstoque
                        ? "Produto indisponível"
                        : "Estoque: " + estoque + " unidades"
                    }

                </div>


                <div class="product-actions">

                    <div class="quantity-control">

                        <button
                            type="button"
                            class="quantity-minus"
                            data-id="${produto.id_produto}"
                            ${semEstoque ? "disabled" : ""}
                        >
                            −
                        </button>


                        <input
                            type="number"
                            class="product-quantity"
                            id="quantidade-${produto.id_produto}"
                            value="1"
                            min="1"
                            max="${estoque}"
                            ${semEstoque ? "disabled" : ""}
                        >


                        <button
                            type="button"
                            class="quantity-plus"
                            data-id="${produto.id_produto}"
                            ${semEstoque ? "disabled" : ""}
                        >
                            +
                        </button>

                    </div>


                    <button
                        type="button"
                        class="add-cart-button"
                        data-id="${produto.id_produto}"
                        ${semEstoque ? "disabled" : ""}
                    >

                        ${semEstoque ? "Sem estoque" : "Adicionar"}

                    </button>

                </div>

            </div>

        `;

    productsContainer.appendChild(card);
  });
}

/* =========================================================
   CONTROLES DE QUANTIDADE DOS PRODUTOS
========================================================= */

productsContainer.addEventListener("click", function (event) {
  const botao = event.target.closest("button");

  if (!botao) {
    return;
  }

  const idProduto = botao.dataset.id;

  const input = document.getElementById("quantidade-" + idProduto);

  if (!input) {
    return;
  }

  let quantidade = Number(input.value);

  const produto = produtos.find(function (item) {
    return String(item.id_produto) === String(idProduto);
  });

  if (!produto) {
    return;
  }

  /* DIMINUIR QUANTIDADE */

  if (botao.classList.contains("quantity-minus")) {
    quantidade--;

    if (quantidade < 1) {
      quantidade = 1;
    }

    input.value = quantidade;
  }

  /* AUMENTAR QUANTIDADE */

  if (botao.classList.contains("quantity-plus")) {
    quantidade++;

    if (quantidade > Number(produto.quantidade)) {
      quantidade = Number(produto.quantidade);
    }

    input.value = quantidade;
  }

  /* ADICIONAR AO CARRINHO */

  if (botao.classList.contains("add-cart-button")) {
    adicionarAoCarrinho(produto, Number(input.value));
  }
});

/* =========================================================
   ADICIONAR AO CARRINHO
========================================================= */

function adicionarAoCarrinho(produto, quantidade) {
  quantidade = Number(quantidade);

  /* VALIDAR QUANTIDADE */

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    alert("Informe uma quantidade válida.");

    return;
  }

  /* VALIDAR ESTOQUE */

  if (quantidade > Number(produto.quantidade)) {
    alert("Quantidade maior que o estoque disponível.");

    return;
  }

  /* VERIFICAR SE O PRODUTO JÁ ESTÁ NO CARRINHO */

  const itemExistente = carrinho.find(function (item) {
    return String(item.id_produto) === String(produto.id_produto);
  });

  if (itemExistente) {
    const novaQuantidade = itemExistente.quantidade + quantidade;

    if (novaQuantidade > Number(produto.quantidade)) {
      alert(
        "Você não pode adicionar mais unidades " +
          "do que temos disponíveis em estoque.\n\n" +
          "Estoque disponível: " +
          produto.quantidade,
      );

      return;
    }

    itemExistente.quantidade = novaQuantidade;
  } else {
    carrinho.push({
      id_produto: produto.id_produto,

      produto: produto.produto,

      imagem: produto.imagem,

      preco: Number(produto.preco),

      quantidade: quantidade,

      estoque: Number(produto.quantidade),
    });
  }

  salvarCarrinho();

  renderizarCarrinho();
}

/* =========================================================
   SALVAR CARRINHO
========================================================= */

function salvarCarrinho() {
  sessionStorage.setItem("carrinhoEstoqueFacil", JSON.stringify(carrinho));
}

/* =========================================================
   RECUPERAR CARRINHO
========================================================= */

function recuperarCarrinho() {
  try {
    const carrinhoSalvo = sessionStorage.getItem("carrinhoEstoqueFacil");

    if (carrinhoSalvo) {
      carrinho = JSON.parse(carrinhoSalvo);
    } else {
      carrinho = [];
    }
  } catch (erro) {
    console.error("Erro ao recuperar carrinho:", erro);

    carrinho = [];
  }
}

/* =========================================================
   RENDERIZAR CARRINHO
========================================================= */

function renderizarCarrinho() {
  cartContainer.innerHTML = "";

  /* CARRINHO VAZIO */

  if (carrinho.length === 0) {
    cartContainer.innerHTML = `

            <div class="empty-cart">

                <div class="empty-cart-icon">🛒</div>

                <p>Seu carrinho está vazio.</p>

                <span>
                    Adicione produtos para começar.
                </span>

            </div>

        `;

    cartItemsCount.textContent = "0 itens";

    cartSubtotal.textContent = formatarMoeda(0);

    cartTotal.textContent = formatarMoeda(0);

    checkoutButton.disabled = true;

    salvarCarrinho();

    return;
  }

  /* RENDERIZAR ITENS */

  let totalQuantidade = 0;

  let totalCompra = 0;

  carrinho.forEach(function (item) {
    const subtotal = Number(item.preco) * Number(item.quantidade);

    totalQuantidade += Number(item.quantidade);

    totalCompra += subtotal;

    const itemCarrinho = document.createElement("div");

    itemCarrinho.className = "cart-item";

    itemCarrinho.innerHTML = `

            <div class="cart-item-image">

                ${
                  item.imagem
                    ? `
                            <img
                                src="${escaparHTML(item.imagem)}"
                                alt="${escaparHTML(item.produto)}"
                                onerror="this.onerror=null;this.parentElement.innerHTML='📦';"
                            >
                        `
                    : "📦"
                }

            </div>


            <div class="cart-item-info">

                <h4>
                    ${escaparHTML(item.produto)}
                </h4>


                <p class="cart-item-price">

                    ${formatarMoeda(item.preco)}

                </p>


                <div class="cart-item-controls">

                    <button
                        type="button"
                        class="cart-minus"
                        data-id="${item.id_produto}"
                    >
                        −
                    </button>


                    <span>
                        ${item.quantidade}
                    </span>


                    <button
                        type="button"
                        class="cart-plus"
                        data-id="${item.id_produto}"
                    >
                        +
                    </button>


                    <button
                        type="button"
                        class="cart-remove"
                        data-id="${item.id_produto}"
                        title="Remover produto"
                    >
                        🗑️
                    </button>

                </div>


                <div class="cart-item-subtotal">

                    ${formatarMoeda(subtotal)}

                </div>

            </div>

        `;

    cartContainer.appendChild(itemCarrinho);
  });

  /* TOTALIZADORES */

  cartItemsCount.textContent =
    totalQuantidade + (totalQuantidade === 1 ? " item" : " itens");

  cartSubtotal.textContent = formatarMoeda(totalCompra);

  cartTotal.textContent = formatarMoeda(totalCompra);

  checkoutButton.disabled = false;

  salvarCarrinho();
}

/* =========================================================
   ALTERAR CARRINHO
========================================================= */

cartContainer.addEventListener("click", function (event) {
  const botao = event.target.closest("button");

  if (!botao) {
    return;
  }

  const idProduto = botao.dataset.id;

  const item = carrinho.find(function (produto) {
    return String(produto.id_produto) === String(idProduto);
  });

  if (!item) {
    return;
  }

  /* DIMINUIR */

  if (botao.classList.contains("cart-minus")) {
    item.quantidade--;

    if (item.quantidade <= 0) {
      carrinho = carrinho.filter(function (produto) {
        return String(produto.id_produto) !== String(idProduto);
      });
    }
  }

  /* AUMENTAR */

  if (botao.classList.contains("cart-plus")) {
    if (item.quantidade >= Number(item.estoque)) {
      alert("Quantidade máxima disponível em estoque atingida.");

      return;
    }

    item.quantidade++;
  }

  /* REMOVER */

  if (botao.classList.contains("cart-remove")) {
    carrinho = carrinho.filter(function (produto) {
      return String(produto.id_produto) !== String(idProduto);
    });
  }

  renderizarCarrinho();
});

/* =========================================================
   VALIDAR ESTOQUE NO BANCO
========================================================= */

async function validarEstoqueAtual() {
  const idsProdutos = carrinho.map(function (item) {
    return item.id_produto;
  });

  const { data, error } = await window.supabaseClient
    .from("produtos")
    .select("id_produto, produto, quantidade, preco, status")
    .in("id_produto", idsProdutos);

  /* VERIFICAR ERRO NA CONSULTA */

  if (error) {
    throw new Error("Não foi possível consultar o estoque atualizado.");
  }

  const produtosBanco = data || [];

  const inconsistencias = [];

  /* VERIFICAR CADA PRODUTO DO CARRINHO */

  for (const item of carrinho) {
    const produtoBanco = produtosBanco.find(function (produto) {
      return String(produto.id_produto) === String(item.id_produto);
    });

    /* VERIFICAR SE O PRODUTO EXISTE */

    if (!produtoBanco) {
      inconsistencias.push(`${item.produto} não foi encontrado no estoque.`);

      continue;
    }

    /* VERIFICAR STATUS */

    if (produtoBanco.status !== true) {
      inconsistencias.push(
        `${produtoBanco.produto} não está mais disponível para venda.`,
      );

      continue;
    }

    /* VERIFICAR QUANTIDADE DISPONÍVEL */

    if (Number(item.quantidade) > Number(produtoBanco.quantidade)) {
      inconsistencias.push(
        `Estoque insuficiente para ${produtoBanco.produto}. ` +
          `Disponível: ${produtoBanco.quantidade} unidade(s).`,
      );
    }
  }

  /* RETORNAR INCONSISTÊNCIAS */

  if (inconsistencias.length > 0) {
    throw new Error(inconsistencias.join("\n"));
  }

  return produtosBanco;
}

/* =========================================================
   REGISTRAR VENDAS NO BANCO
========================================================= */

async function registrarVendas(usuarioLogado) {
  const registrosVenda = carrinho.map(function (item) {
    return {
      id_usuario: usuarioLogado.id,

      id_produto: item.id_produto,

      quantidade: item.quantidade,
    };
  });

  const { data, error } = await window.supabaseClient
    .from("vendas")
    .insert(registrosVenda)
    .select();

  if (error) {
    console.error("Erro ao registrar vendas:", error);

    throw new Error("Não foi possível registrar as vendas no banco.");
  }

  return data || [];
}

/* =========================================================
   ATUALIZAR ESTOQUE
========================================================= */

async function atualizarEstoque(produtosBanco) {
  const atualizacoesRealizadas = [];

  try {
    for (const item of carrinho) {
      const produtoBanco = produtosBanco.find(function (produto) {
        return String(produto.id_produto) === String(item.id_produto);
      });

      if (!produtoBanco) {
        throw new Error("Produto não encontrado: " + item.produto);
      }

      const estoqueAnterior = Number(produtoBanco.quantidade);

      const novoEstoque = estoqueAnterior - Number(item.quantidade);

      if (novoEstoque < 0) {
        throw new Error("Estoque insuficiente para " + item.produto);
      }

      const { error } = await window.supabaseClient
        .from("produtos")
        .update({
          quantidade: novoEstoque,
        })
        .eq("id_produto", item.id_produto);

      if (error) {
        throw new Error("Erro ao atualizar estoque de " + item.produto);
      }

      atualizacoesRealizadas.push({
        id_produto: item.id_produto,

        estoqueAnterior: estoqueAnterior,

        novoEstoque: novoEstoque,
      });
    }

    return {
      sucesso: true,

      atualizacoes: atualizacoesRealizadas,
    };
  } catch (erro) {
    console.error("Erro ao atualizar estoque:", erro);

    /*
            TENTATIVA DE REVERSÃO

            Se alguma atualização falhou, tentamos restaurar
            os estoques que já haviam sido alterados.
        */

    for (const atualizacao of atualizacoesRealizadas) {
      const { error } = await window.supabaseClient
        .from("produtos")
        .update({
          quantidade: atualizacao.estoqueAnterior,
        })
        .eq("id_produto", atualizacao.id_produto);

      if (error) {
        console.error(
          "Falha ao restaurar estoque:",
          atualizacao.id_produto,
          error,
        );
      }
    }

    throw erro;
  }
}

/* =========================================================
   TENTAR REMOVER VENDAS REGISTRADAS
========================================================= */

async function tentarRemoverVendas(registrosVenda) {
  if (!registrosVenda || registrosVenda.length === 0) {
    return;
  }

  /*
        Esta função tenta excluir os registros que foram
        inseridos caso ocorra falha posterior.

        Ela depende de a política do Supabase permitir
        DELETE na tabela vendas.
    */

  const idsVendas = registrosVenda
    .map(function (venda) {
      return venda.id_vendas;
    })
    .filter(function (id) {
      return id !== undefined && id !== null;
    });

  if (idsVendas.length === 0) {
    console.warn(
      "Não foi possível identificar os IDs das vendas para reversão.",
    );

    return;
  }

  const { error } = await window.supabaseClient
    .from("vendas")
    .delete()
    .in("id_vendas", idsVendas);

  if (error) {
    console.error("Não foi possível reverter os registros de venda:", error);
  }
}

/* =========================================================
   FINALIZAR COMPRA
========================================================= */

async function finalizarCompra() {
  /* EVITAR DUPLO CLIQUE */

  if (finalizandoCompra) {
    return;
  }

  /* VALIDAR CARRINHO */

  if (carrinho.length === 0) {
    mostrarModalErro(
      "Carrinho vazio",
      "Adicione produtos ao carrinho antes de finalizar a compra.",
    );

    return;
  }

  /* VERIFICAR LOGIN */

  const usuarioLogado = obterUsuarioLogado();

  if (!usuarioLogado) {
    mostrarModalErro(
      "Login necessário",
      "Para finalizar sua compra, você precisa realizar login.",
    );

    setTimeout(function () {
      window.location.href = "login.html";
    }, 1500);

    return;
  }

  /* CALCULAR TOTAL */

  const totalCompra = carrinho.reduce(function (soma, item) {
    return soma + Number(item.preco) * Number(item.quantidade);
  }, 0);

  /* CONFIRMAR COMPRA NA MODAL */

  const confirmar = await modalConfirmacaoCompra();

  if (!confirmar) {
    return;
  }

  /* INICIAR PROCESSAMENTO */

  finalizandoCompra = true;

  checkoutButton.disabled = true;

  checkoutButton.textContent = "Processando compra...";

  let registrosVenda = [];

  try {
    /* =============================================
           1. VERIFICAR ESTOQUE ATUAL
        ============================================= */

    const validacao = await validarEstoqueAtual();

    if (!validacao.valido) {
      mostrarModalErro(
        "Estoque insuficiente",
        "Não foi possível finalizar a compra.\n\n" +
          validacao.mensagens.join("\n\n"),
      );

      /* ATUALIZAR VITRINE */

      await carregarProdutos();

      return;
    }

    const produtosBanco = validacao.produtosBanco;

    /* =============================================
           2. REGISTRAR VENDAS
        ============================================= */

    registrosVenda = await registrarVendas(usuarioLogado);

    /* =============================================
           3. ATUALIZAR ESTOQUE
        ============================================= */

    await atualizarEstoque(produtosBanco);

    /* =============================================
           4. MOSTRAR SUCESSO
        ============================================= */

    mostrarModalSucesso(totalCompra);

    /* =============================================
           5. LIMPAR CARRINHO
        ============================================= */

    carrinho = [];

    sessionStorage.removeItem("carrinhoEstoqueFacil");

    renderizarCarrinho();

    /* =============================================
           6. ATUALIZAR PRODUTOS
        ============================================= */

    await carregarProdutos();
  } catch (erro) {
    console.error("Erro ao finalizar compra:", erro);

    /* =============================================
           TENTAR REVERTER VENDAS
        ============================================= */

    if (registrosVenda && registrosVenda.length > 0) {
      await tentarRemoverVendas(registrosVenda);
    }

    /* =============================================
           MOSTRAR ERRO
        ============================================= */

    mostrarModalErro(
      "Erro ao finalizar compra",
      "Ocorreu um erro ao finalizar a compra.\n\n" +
        (erro.message || "Verifique os dados e tente novamente."),
    );

    /*
            O carrinho permanece salvo.

            O usuário poderá tentar finalizar novamente.
        */
  } finally {
    /* FINALIZAR PROCESSAMENTO */

    finalizandoCompra = false;

    checkoutButton.disabled = carrinho.length === 0;

    checkoutButton.textContent = "Finalizar compra";
  }
}

/* =========================================================
   BOTÃO FINALIZAR COMPRA
========================================================= */

checkoutButton.addEventListener("click", finalizarCompra);

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

configurarCabecalho();

recuperarCarrinho();

renderizarCarrinho();

carregarProdutos();
