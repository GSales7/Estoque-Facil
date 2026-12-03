/* =====================================================
   ESTOQUE FÁCIL - MINHAS COMPRAS
   ===================================================== */

/* ELEMENTOS */

const userInfo = document.getElementById("userInfo");
const purchasesContainer = document.getElementById("purchasesContainer");

const totalCompras = document.getElementById("totalCompras");
const totalProdutos = document.getElementById("totalProdutos");
const valorTotal = document.getElementById("valorTotal");

const purchaseCount = document.getElementById("purchaseCount");

const backButton = document.getElementById("backButton");
const logoutButton = document.getElementById("logoutButton");

/* VARIÁVEIS */

let compras = [];

/* =====================================================
   FORMATAR MOEDA
   ===================================================== */

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/* =====================================================
   ESCAPAR HTML
   ===================================================== */

function escaparHTML(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =====================================================
   RECUPERAR USUÁRIO LOGADO
   ===================================================== */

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

/* =====================================================
   FORMATAR DATA
   ===================================================== */

function obterDataVenda(venda) {
  const camposData = ["created_at", "data_venda", "data", "createdAt"];

  for (const campo of camposData) {
    if (venda[campo]) {
      const data = new Date(venda[campo]);

      if (!Number.isNaN(data.getTime())) {
        return data;
      }
    }
  }

  return null;
}

function formatarData(venda) {
  const data = obterDataVenda(venda);

  if (!data) {
    return "Data não informada";
  }

  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/* =====================================================
   BOTÕES DO CABEÇALHO
   ===================================================== */

backButton.addEventListener("click", function () {
  window.location.href = "index.html";
});

logoutButton.addEventListener("click", function () {
  const confirmar = confirm("Deseja realmente sair da sua conta?");

  if (!confirmar) {
    return;
  }

  sessionStorage.removeItem("usuarioLogado");

  window.location.href = "index.html";
});

/* =====================================================
   VERIFICAR LOGIN
   ===================================================== */

function verificarLogin() {
  const usuarioLogado = obterUsuarioLogado();

  if (!usuarioLogado) {
    alert("Você precisa realizar login para acessar suas compras.");

    window.location.href = "login.html";

    return null;
  }

  userInfo.textContent = "Olá, " + usuarioLogado.nome;

  return usuarioLogado;
}

/* =====================================================
   CARREGAR COMPRAS DO USUÁRIO
   ===================================================== */

async function carregarCompras() {
  try {
    purchasesContainer.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Carregando suas compras...</p>
            </div>
        `;

    /* VERIFICAR SUPABASE */

    if (!window.supabaseClient) {
      throw new Error("Cliente Supabase não inicializado.");
    }

    /* RECUPERAR USUÁRIO */

    const usuarioLogado = obterUsuarioLogado();

    if (!usuarioLogado) {
      throw new Error("Usuário não autenticado.");
    }

    /* CONSULTAR VENDAS DO USUÁRIO */

    const { data: vendas, error: erroVendas } = await window.supabaseClient
      .from("vendas")
      .select("*")
      .eq("id_usuario", usuarioLogado.id);

    if (erroVendas) {
      throw erroVendas;
    }

    /* VERIFICAR SE EXISTEM COMPRAS */

    if (!vendas || vendas.length === 0) {
      compras = [];

      atualizarResumo([]);

      purchasesContainer.innerHTML = `
                <div class="empty-message">

                    <div class="empty-icon">🛍️</div>

                    <h3>Você ainda não realizou compras.</h3>

                    <p>
                        Quando você realizar uma compra,
                        ela aparecerá aqui.
                    </p>

                </div>
            `;

      purchaseCount.textContent = "Nenhuma compra encontrada";

      return;
    }

    /* IDENTIFICAR PRODUTOS DAS VENDAS */

    const idsProdutos = [...new Set(vendas.map((venda) => venda.id_produto))];

    /* CONSULTAR PRODUTOS */

    const { data: produtos, error: erroProdutos } = await window.supabaseClient
      .from("produtos")
      .select("id_produto, produto, preco, imagem")
      .in("id_produto", idsProdutos);

    if (erroProdutos) {
      throw erroProdutos;
    }

    /* ASSOCIAR VENDAS AOS PRODUTOS */

    compras = vendas.map(function (venda) {
      const produto = produtos.find(function (item) {
        return String(item.id_produto) === String(venda.id_produto);
      });

      const preco = Number(produto?.preco || 0);

      const quantidade = Number(venda.quantidade || 0);

      return {
        id_vendas: venda.id_vendas,

        id_produto: venda.id_produto,

        quantidade: quantidade,

        produto: produto?.produto || "Produto não encontrado",

        imagem: produto?.imagem || "",

        preco: preco,

        subtotal: preco * quantidade,

        data: obterDataVenda(venda),

        vendaOriginal: venda,
      };
    });

    /* ORGANIZAR POR DATA */

    compras.sort(function (a, b) {
      if (!a.data && !b.data) return 0;

      if (!a.data) return 1;

      if (!b.data) return -1;

      return b.data - a.data;
    });

    /* ATUALIZAR INTERFACE */

    atualizarResumo(compras);

    renderizarCompras(compras);
  } catch (erro) {
    console.error("Erro ao carregar compras:", erro);

    purchasesContainer.innerHTML = `
            <div class="error-message">

                <h3>Não foi possível carregar suas compras.</h3>

                <p>
                    Verifique sua conexão com o banco de dados
                    e tente novamente.
                </p>

            </div>
        `;

    purchaseCount.textContent = "Erro ao carregar compras";
  }
}

/* =====================================================
   ATUALIZAR RESUMO
   ===================================================== */

function atualizarResumo(listaCompras) {
  const quantidadeCompras = listaCompras.length;

  const quantidadeProdutos = listaCompras.reduce(
    (total, compra) => total + compra.quantidade,
    0,
  );

  const valorCompras = listaCompras.reduce(
    (total, compra) => total + compra.subtotal,
    0,
  );

  totalCompras.textContent = quantidadeCompras;

  totalProdutos.textContent = quantidadeProdutos;

  valorTotal.textContent = formatarMoeda(valorCompras);
}

/* =====================================================
   RENDERIZAR COMPRAS
   ===================================================== */

function renderizarCompras(listaCompras) {
  purchasesContainer.innerHTML = "";

  purchaseCount.textContent =
    listaCompras.length +
    (listaCompras.length === 1
      ? " registro encontrado"
      : " registros encontrados");

  listaCompras.forEach(function (compra) {
    const card = document.createElement("article");

    card.className = "purchase-card";

    /* IDENTIFICAÇÃO DA VENDA */

    const identificacao =
      compra.id_vendas != null
        ? escaparHTML(compra.id_vendas)
        : "Não disponível";

    /* IMAGEM DO PRODUTO */

    const imagem = compra.imagem
      ? `
                <img
                    src="${escaparHTML(compra.imagem)}"
                    alt="${escaparHTML(compra.produto)}"
                    class="product-image"
                    onerror="this.onerror=null;this.outerHTML='<div class=&quot;product-placeholder&quot;>📦</div>';"
                >
            `
      : `
                <div class="product-placeholder">
                    📦
                </div>
            `;

    /* CONTEÚDO DO CARD */

    card.innerHTML = `

            <div class="purchase-top">

                <div>

                    <div class="purchase-id">
                        Venda #${identificacao}
                    </div>

                    <p class="purchase-date">
                        ${formatarData(compra.vendaOriginal)}
                    </p>

                </div>

                <span class="purchase-status">
                    Registrada
                </span>

            </div>


            <div class="purchase-product">

                ${imagem}

                <div class="product-info">

                    <h3>
                        ${escaparHTML(compra.produto)}
                    </h3>

                    <p>
                        Quantidade: ${compra.quantidade}
                    </p>

                    <p>
                        Preço unitário: ${formatarMoeda(compra.preco)}
                    </p>

                </div>

                <div class="product-subtotal">

                    ${formatarMoeda(compra.subtotal)}

                </div>

            </div>


            <div class="purchase-total">

                <span>Subtotal:</span>

                <strong>
                    ${formatarMoeda(compra.subtotal)}
                </strong>

            </div>

        `;

    purchasesContainer.appendChild(card);
  });
}

/* =====================================================
   INICIALIZAÇÃO
   ===================================================== */

const usuario = verificarLogin();

if (usuario) {
  carregarCompras();
}
