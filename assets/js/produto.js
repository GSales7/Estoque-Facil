/* =========================================================
   ESTOQUE FÁCIL - GERENCIAMENTO DE PRODUTOS
   Controle de produtos ativos e inativos
========================================================= */

/* ELEMENTOS */

const productsContainer = document.getElementById("productsContainer");
const productsCount = document.getElementById("productsCount");
const pesquisaProduto = document.getElementById("pesquisaProduto");

const novoProdutoButton = document.getElementById("novoProdutoButton");

const produtoModal = document.getElementById("produtoModal");
const fecharProdutoModal = document.getElementById("fecharProdutoModal");
const cancelarProdutoModal = document.getElementById("cancelarProdutoModal");

const produtoForm = document.getElementById("produtoForm");
const modalProdutoTitulo = document.getElementById("modalProdutoTitulo");
const salvarProdutoButton = document.getElementById("salvarProdutoButton");

const idProdutoInput = document.getElementById("id_produto");
const produtoInput = document.getElementById("produto");
const quantidadeInput = document.getElementById("quantidade");
const loteInput = document.getElementById("lote");
const validadeInput = document.getElementById("validade");
const precoInput = document.getElementById("preco");
const imagemInput = document.getElementById("imagem");

const fornecedorInput = document.getElementById("fornecedor");
const idFornecedorInput = document.getElementById("id_fornecedor");
const listaFornecedores = document.getElementById("listaFornecedores");
const fornecedorStatus = document.getElementById("fornecedorStatus");

const deleteModal = document.getElementById("deleteModal");
const deleteMessage = document.getElementById("deleteMessage");
const cancelarExclusao = document.getElementById("cancelarExclusao");
const confirmarExclusao = document.getElementById("confirmarExclusao");

/* DADOS */

let produtos = [];
let fornecedores = [];
let produtoParaExcluir = null;

/* =========================================================
   UTILITÁRIOS
========================================================= */

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, function (caractere) {
    const caracteres = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return caracteres[caractere];
  });
}

function formatarData(data) {
  if (!data) return "Não informada";

  const partes = String(data).split("-");

  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function abrirModal(modal) {
  modal.classList.add("modal-active");
  modal.setAttribute("aria-hidden", "false");
}

function fecharModal(modal) {
  modal.classList.remove("modal-active");
  modal.setAttribute("aria-hidden", "true");
}

/* =========================================================
   VERIFICAR ADMINISTRADOR
========================================================= */

function verificarAdministrador() {
  let usuarioLogado;

  try {
    usuarioLogado = JSON.parse(sessionStorage.getItem("usuarioLogado"));
  } catch (erro) {
    usuarioLogado = null;
  }

  if (!usuarioLogado) {
    window.location.href = "login.html";
    return false;
  }

  const perfil = String(usuarioLogado.perfil || "")
    .trim()
    .toLowerCase();

  const perfisAdministradores = ["adm", "admin", "administrador"];

  if (!perfisAdministradores.includes(perfil)) {
    alert("Acesso negado! Você não possui permissão de administrador.");
    window.location.href = "index.html";
    return false;
  }

  return true;
}

/* =========================================================
   CARREGAR FORNECEDORES
========================================================= */

async function carregarFornecedores() {
  const { data, error } = await window.supabaseClient
    .from("fornecedor")
    .select("id_fornecedor, nome, cnpj")
    .order("nome");

  if (error) {
    console.error("Erro ao carregar fornecedores:", error);
    fornecedorStatus.textContent = "Não foi possível carregar os fornecedores.";
    return;
  }

  fornecedores = data || [];

  listaFornecedores.innerHTML = "";

  fornecedores.forEach(function (fornecedor) {
    const option = document.createElement("option");

    option.value = fornecedor.nome + " - CNPJ: " + fornecedor.cnpj;

    listaFornecedores.appendChild(option);
  });

  fornecedorStatus.textContent =
    fornecedores.length + " fornecedor(es) disponível(is).";
}

/* IDENTIFICAR FORNECEDOR SELECIONADO */

fornecedorInput.addEventListener("input", function () {
  idFornecedorInput.value = "";

  const selecionado = fornecedores.find(function (fornecedor) {
    return (
      fornecedorInput.value === fornecedor.nome + " - CNPJ: " + fornecedor.cnpj
    );
  });

  if (selecionado) {
    idFornecedorInput.value = selecionado.id_fornecedor;

    fornecedorStatus.textContent =
      "Fornecedor selecionado: " + selecionado.nome;
  } else {
    fornecedorStatus.textContent = "Selecione um fornecedor cadastrado.";
  }
});

/* =========================================================
   CONSULTAR PRODUTOS
   ADMINISTRADOR VISUALIZA ATIVOS E INATIVOS
========================================================= */

async function carregarProdutos() {
  productsContainer.innerHTML =
    '<p class="loading-message">Carregando produtos...</p>';

  try {
    const { data, error } = await window.supabaseClient
      .from("produtos")
      .select(
        `
                id_produto,
                produto,
                quantidade,
                lote,
                validade,
                preco,
                imagem,
                id_fornecedor,
                status,
                fornecedor (
                    nome
                )
            `,
      )
      .order("produto");

    if (error) throw error;

    produtos = data || [];

    renderizarProdutos(produtos);
  } catch (erro) {
    console.error("Erro ao consultar produtos:", erro);

    productsContainer.innerHTML = `
            <p class="error-message">
                Não foi possível carregar os produtos.
                Verifique a conexão e as permissões do banco.
            </p>
        `;

    productsCount.textContent = "Erro ao carregar";
  }
}

/* =========================================================
   EXIBIR PRODUTOS
========================================================= */

function renderizarProdutos(lista) {
  productsContainer.innerHTML = "";

  const ativos = lista.filter((item) => item.status !== false).length;
  const inativos = lista.filter((item) => item.status === false).length;

  productsCount.textContent = `${lista.length} produto(s) | ${ativos} ativo(s) | ${inativos} inativo(s)`;

  if (lista.length === 0) {
    productsContainer.innerHTML = `
            <div class="empty-state">
                <span>📦</span>
                <h3>Nenhum produto encontrado</h3>
                <p>Cadastre um produto ou altere sua pesquisa.</p>
            </div>
        `;

    return;
  }

  lista.forEach(function (produto) {
    const card = document.createElement("article");

    const produtoAtivo = produto.status !== false;

    card.className = produtoAtivo
      ? "product-card"
      : "product-card product-inactive";

    const imagem = produto.imagem ? escaparHTML(produto.imagem) : "";

    const nomeFornecedor =
      produto.fornecedor?.nome || "Fornecedor não identificado";

    card.innerHTML = `

            <div class="product-image">

                ${
                  imagem
                    ? `<img src="${imagem}" alt="${escaparHTML(produto.produto)}"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                       <span class="image-placeholder" style="display:none">📦</span>`
                    : `<span class="image-placeholder">📦</span>`
                }

                ${
                  produtoAtivo
                    ? `<span class="status-badge status-active">ATIVO</span>`
                    : `<span class="status-badge status-inactive">INATIVO · FORA DE VENDA</span>`
                }

            </div>


            <div class="product-content">

                <h3>${escaparHTML(produto.produto)}</h3>

                <strong class="product-price">
                    ${formatarMoeda(produto.preco)}
                </strong>

                <div class="product-details">

                    <p>
                        <strong>Estoque:</strong>
                        ${escaparHTML(produto.quantidade)} unidade(s)
                    </p>

                    <p>
                        <strong>Lote:</strong>
                        ${escaparHTML(produto.lote)}
                    </p>

                    <p>
                        <strong>Validade:</strong>
                        ${formatarData(produto.validade)}
                    </p>

                    <p>
                        <strong>Fornecedor:</strong>
                        ${escaparHTML(nomeFornecedor)}
                    </p>

                </div>

                <div class="product-actions">

                    <button
                        type="button"
                        class="edit-button"
                        data-action="editar"
                        data-id="${produto.id_produto}"
                        title="Editar produto"
                    >
                        ✏️ Editar
                    </button>

                    ${
                      produtoAtivo
                        ? `
                            <button
                                type="button"
                                class="delete-button"
                                data-action="excluir"
                                data-id="${produto.id_produto}"
                                title="Desativar ou excluir produto"
                            >
                                🗑️ Excluir
                            </button>
                        `
                        : `
                            <button
                                type="button"
                                class="reactivate-button"
                                data-action="reativar"
                                data-id="${produto.id_produto}"
                                title="Reativar produto"
                            >
                                ↻ Reativar
                            </button>
                        `
                    }

                </div>

            </div>

        `;

    productsContainer.appendChild(card);
  });
}

/* =========================================================
   PESQUISAR PRODUTOS
========================================================= */

pesquisaProduto.addEventListener("input", function () {
  const termo = pesquisaProduto.value.trim().toLowerCase();

  const resultado = produtos.filter(function (produto) {
    return String(produto.produto || "")
      .toLowerCase()
      .includes(termo);
  });

  renderizarProdutos(resultado);
});

/* =========================================================
   ABRIR MODAL DE CADASTRO
========================================================= */

function abrirCadastroProduto() {
  produtoForm.reset();

  idProdutoInput.value = "";
  idFornecedorInput.value = "";

  modalProdutoTitulo.textContent = "Cadastrar produto";
  salvarProdutoButton.textContent = "Cadastrar produto";

  fornecedorStatus.textContent =
    fornecedores.length + " fornecedor(es) disponível(is).";

  abrirModal(produtoModal);

  produtoInput.focus();
}

novoProdutoButton.addEventListener("click", abrirCadastroProduto);

/* =========================================================
   ABRIR MODAL DE EDIÇÃO
========================================================= */

function editarProduto(id) {
  const produto = produtos.find(function (item) {
    return String(item.id_produto) === String(id);
  });

  if (!produto) {
    alert("Produto não encontrado.");
    return;
  }

  produtoForm.reset();

  idProdutoInput.value = produto.id_produto;

  produtoInput.value = produto.produto || "";
  quantidadeInput.value = produto.quantidade ?? 0;
  loteInput.value = produto.lote ?? 0;
  validadeInput.value = produto.validade || "";
  precoInput.value = produto.preco ?? 0;
  imagemInput.value = produto.imagem || "";

  const fornecedor = fornecedores.find(function (item) {
    return String(item.id_fornecedor) === String(produto.id_fornecedor);
  });

  if (fornecedor) {
    fornecedorInput.value = fornecedor.nome + " - CNPJ: " + fornecedor.cnpj;

    idFornecedorInput.value = fornecedor.id_fornecedor;

    fornecedorStatus.textContent = "Fornecedor selecionado: " + fornecedor.nome;
  } else {
    fornecedorInput.value = "";
    idFornecedorInput.value = "";

    fornecedorStatus.textContent = "Selecione um fornecedor.";
  }

  modalProdutoTitulo.textContent = "Editar produto";
  salvarProdutoButton.textContent = "Salvar alterações";

  abrirModal(produtoModal);
}

/* =========================================================
   EVENTOS DOS BOTÕES DOS CARDS
========================================================= */

productsContainer.addEventListener("click", function (event) {
  const botao = event.target.closest("button[data-action]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.action === "editar") {
    editarProduto(id);
  }

  if (botao.dataset.action === "excluir") {
    prepararExclusao(id);
  }

  if (botao.dataset.action === "reativar") {
    reativarProduto(id);
  }
});

/* =========================================================
   CADASTRAR OU ATUALIZAR PRODUTO
========================================================= */

produtoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const id = idProdutoInput.value;

  const produto = produtoInput.value.trim();
  const quantidade = Number(quantidadeInput.value);
  const lote = Number(loteInput.value);
  const validade = validadeInput.value;
  const preco = Number(precoInput.value);
  const imagem = imagemInput.value.trim();
  const idFornecedor = idFornecedorInput.value;

  /* VALIDAÇÕES */

  if (!produto) {
    alert("Informe o nome do produto.");
    produtoInput.focus();
    return;
  }

  if (
    quantidadeInput.value === "" ||
    !Number.isInteger(quantidade) ||
    quantidade < 0
  ) {
    alert("Informe uma quantidade inteira válida.");
    quantidadeInput.focus();
    return;
  }

  if (loteInput.value === "" || !Number.isInteger(lote) || lote < 0) {
    alert("Informe um lote válido.");
    loteInput.focus();
    return;
  }

  if (!validade) {
    alert("Informe a validade do produto.");
    validadeInput.focus();
    return;
  }

  if (!idFornecedor) {
    alert("Selecione um fornecedor cadastrado.");
    fornecedorInput.focus();
    return;
  }

  if (precoInput.value === "" || !Number.isFinite(preco) || preco < 0) {
    alert("Informe um preço válido.");
    precoInput.focus();
    return;
  }

  const dadosProduto = {
    produto,
    quantidade,
    lote,
    validade,
    preco,
    imagem: imagem || null,
    id_fornecedor: idFornecedor,
  };

  salvarProdutoButton.disabled = true;
  salvarProdutoButton.textContent = "Salvando...";

  try {
    let resultado;

    if (id) {
      /* UPDATE: preserva o status atual */

      resultado = await window.supabaseClient
        .from("produtos")
        .update(dadosProduto)
        .eq("id_produto", id);
    } else {
      /* INSERT: novos produtos começam ativos */

      dadosProduto.status = true;

      resultado = await window.supabaseClient
        .from("produtos")
        .insert([dadosProduto]);
    }

    if (resultado.error) {
      throw resultado.error;
    }

    fecharModal(produtoModal);

    await carregarProdutos();

    alert(
      id
        ? "Produto atualizado com sucesso!"
        : "Produto cadastrado com sucesso!",
    );
  } catch (erro) {
    console.error("Erro ao salvar produto:", erro);

    alert("Não foi possível salvar o produto.\n\n" + erro.message);
  } finally {
    salvarProdutoButton.disabled = false;

    salvarProdutoButton.textContent = idProdutoInput.value
      ? "Salvar alterações"
      : "Cadastrar produto";
  }
});

/* =========================================================
   PREPARAR EXCLUSÃO
========================================================= */

function prepararExclusao(id) {
  const produto = produtos.find(function (item) {
    return String(item.id_produto) === String(id);
  });

  if (!produto) {
    alert("Produto não encontrado.");
    return;
  }

  produtoParaExcluir = produto.id_produto;

  deleteMessage.textContent =
    `Deseja realmente excluir "${produto.produto}"? ` +
    `Se já houver vendas registradas, ele será desativado e continuará no histórico.`;

  abrirModal(deleteModal);
}

/* =========================================================
   EXCLUIR OU DESATIVAR PRODUTO
========================================================= */

confirmarExclusao.addEventListener("click", async function () {
  if (!produtoParaExcluir) return;

  const id = produtoParaExcluir;

  confirmarExclusao.disabled = true;
  confirmarExclusao.textContent = "Verificando...";

  try {
    /*
           Verifica se existe alguma venda associada
           ao produto na tabela vendas.
        */

    const { data: vendasEncontradas, error: erroVendas } =
      await window.supabaseClient
        .from("vendas")
        .select("id_vendas")
        .eq("id_produto", id)
        .limit(1);

    if (erroVendas) {
      throw erroVendas;
    }

    const possuiVendas = vendasEncontradas && vendasEncontradas.length > 0;

    if (possuiVendas) {
      /* =====================================
               PRODUTO COM VENDA: STATUS FALSE
            ===================================== */

      confirmarExclusao.textContent = "Desativando...";

      const { error } = await window.supabaseClient
        .from("produtos")
        .update({ status: false })
        .eq("id_produto", id);

      if (error) {
        throw error;
      }

      alert(
        "Este produto já possui vendas registradas.\n\n" +
          "Por isso, ele não foi excluído do banco.\n" +
          "Seu status foi alterado para INATIVO.",
      );
    } else {
      /* =====================================
               PRODUTO SEM VENDA: DELETE DEFINITIVO
            ===================================== */

      confirmarExclusao.textContent = "Excluindo...";

      const { error } = await window.supabaseClient
        .from("produtos")
        .delete()
        .eq("id_produto", id);

      if (error) {
        throw error;
      }

      alert("Produto excluído definitivamente com sucesso!");
    }

    fecharModal(deleteModal);

    produtoParaExcluir = null;

    await carregarProdutos();
  } catch (erro) {
    console.error("Erro ao excluir/desativar produto:", erro);

    alert("Não foi possível concluir a operação.\n\n" + erro.message);
  } finally {
    confirmarExclusao.disabled = false;
    confirmarExclusao.textContent = "Excluir produto";
  }
});

/* =========================================================
   REATIVAR PRODUTO
========================================================= */

async function reativarProduto(id) {
  const produto = produtos.find(function (item) {
    return String(item.id_produto) === String(id);
  });

  if (!produto) {
    alert("Produto não encontrado.");
    return;
  }

  const confirmar = confirm(
    `Deseja reativar o produto "${produto.produto}"?\n\n` +
      "Ele voltará a aparecer na loja para os clientes.",
  );

  if (!confirmar) return;

  try {
    const { error } = await window.supabaseClient
      .from("produtos")
      .update({ status: true })
      .eq("id_produto", id);

    if (error) {
      throw error;
    }

    await carregarProdutos();

    alert("Produto reativado com sucesso!");
  } catch (erro) {
    console.error("Erro ao reativar produto:", erro);

    alert("Não foi possível reativar o produto.\n\n" + erro.message);
  }
}

/* =========================================================
   FECHAR MODAIS
========================================================= */

fecharProdutoModal.addEventListener("click", function () {
  fecharModal(produtoModal);
});

cancelarProdutoModal.addEventListener("click", function () {
  fecharModal(produtoModal);
});

cancelarExclusao.addEventListener("click", function () {
  produtoParaExcluir = null;

  fecharModal(deleteModal);
});

[produtoModal, deleteModal].forEach(function (modal) {
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      fecharModal(modal);
    }
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    fecharModal(produtoModal);
    fecharModal(deleteModal);
  }
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

async function iniciarPaginaProdutos() {
  if (!verificarAdministrador()) return;

  if (!window.supabaseClient) {
    alert("Não foi possível conectar ao banco de dados.");
    return;
  }

  await carregarFornecedores();

  await carregarProdutos();
}

iniciarPaginaProdutos();
