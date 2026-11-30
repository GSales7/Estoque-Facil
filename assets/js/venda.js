/* =========================
   ELEMENTOS
========================= */

const vendaForm = document.getElementById("vendaForm");

const usuarioSelect = document.getElementById("usuario");
const usuarioStatus = document.getElementById("usuarioStatus");

const produtoSelect = document.getElementById("produto");

const quantidadeInput = document.getElementById("quantidade");

const precoUnitarioInput = document.getElementById("precoUnitario");

const totalVendaInput = document.getElementById("totalVenda");

const estoqueDisponivel = document.getElementById("estoqueDisponivel");

const registrarVendaButton = document.getElementById("registrarVendaButton");

/* =========================
   LISTAS
========================= */

let usuarios = [];

let produtos = [];

let produtoSelecionado = null;

/* =========================
   FORMATAR MOEDA
========================= */

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/* =========================
   CARREGAR USUÁRIOS
========================= */

async function carregarUsuarios() {
  try {
    if (!window.supabaseClient) {
      console.error("Supabase não inicializado.");

      usuarioSelect.innerHTML = `
                <option value="">
                    Erro na conexão com o banco
                </option>
            `;

      usuarioStatus.textContent = "Não foi possível conectar ao banco.";

      return;
    }

    /*
            A tabela usuario possui, conforme a estrutura
            apresentada anteriormente, os campos id, nome e login.

            Caso a chave primária seja id_usuario,
            altere o SELECT e os usos abaixo.
        */

    const { data, error } = await window.supabaseClient
      .from("usuario")
      .select("id, nome, login")
      .order("nome");

    if (error) {
      console.error("Erro ao carregar usuários:", error);

      usuarioSelect.innerHTML = `
                <option value="">
                    Erro ao carregar usuários
                </option>
            `;

      usuarioStatus.textContent = "Não foi possível carregar os usuários.";

      alert("Erro ao carregar os usuários cadastrados.");

      return;
    }

    usuarios = data || [];

    /* =========================
           LIMPA SELECT
        ========================= */

    usuarioSelect.innerHTML = `
            <option value="">
                Selecione um usuário
            </option>
        `;

    /* =========================
           ADICIONA USUÁRIOS
        ========================= */

    usuarios.forEach(function (usuario) {
      const opcao = document.createElement("option");

      opcao.value = usuario.id;

      opcao.textContent = usuario.nome + " (" + usuario.login + ")";

      usuarioSelect.appendChild(opcao);
    });

    /* =========================
           STATUS
        ========================= */

    if (usuarios.length > 0) {
      usuarioStatus.textContent =
        usuarios.length + " usuário(s) disponível(is).";
    } else {
      usuarioStatus.textContent = "Nenhum usuário cadastrado.";
    }
  } catch (erro) {
    console.error("Erro inesperado ao carregar usuários:", erro);

    usuarioStatus.textContent = "Erro ao carregar usuários.";
  }
}

/* =========================
   CARREGAR PRODUTOS
========================= */

async function carregarProdutos() {
  try {
    if (!window.supabaseClient) {
      console.error("Supabase não inicializado.");

      produtoSelect.innerHTML = `
                <option value="">
                    Erro na conexão com o banco
                </option>
            `;

      return;
    }

    const { data, error } = await window.supabaseClient
      .from("produtos")
      .select("id_produto, produto, quantidade, preco")
      .order("produto");

    if (error) {
      console.error("Erro ao carregar produtos:", error);

      produtoSelect.innerHTML = `
                <option value="">
                    Erro ao carregar produtos
                </option>
            `;

      alert("Não foi possível carregar os produtos.");

      return;
    }

    produtos = data || [];

    /* =========================
           LIMPA SELECT
        ========================= */

    produtoSelect.innerHTML = `
            <option value="">
                Selecione um produto
            </option>
        `;

    /* =========================
           ADICIONA PRODUTOS
        ========================= */

    produtos.forEach(function (produto) {
      const opcao = document.createElement("option");

      opcao.value = produto.id_produto;

      opcao.textContent =
        produto.produto +
        " | Estoque: " +
        produto.quantidade +
        " | " +
        formatarMoeda(produto.preco);

      // Produtos sem estoque não podem ser selecionados
      if (produto.quantidade <= 0) {
        opcao.disabled = true;

        opcao.textContent += " | SEM ESTOQUE";
      }

      produtoSelect.appendChild(opcao);
    });

    if (produtos.length === 0) {
      produtoSelect.innerHTML = `
                <option value="">
                    Nenhum produto cadastrado
                </option>
            `;
    }
  } catch (erro) {
    console.error("Erro inesperado ao carregar produtos:", erro);

    alert("Ocorreu um erro ao carregar os produtos.");
  }
}

/* =========================
   SELECIONAR PRODUTO
========================= */

produtoSelect.addEventListener("change", function () {
  const idProduto = produtoSelect.value;

  produtoSelecionado = produtos.find(function (produto) {
    return String(produto.id_produto) === String(idProduto);
  });

  if (!produtoSelecionado) {
    precoUnitarioInput.value = formatarMoeda(0);

    totalVendaInput.value = formatarMoeda(0);

    estoqueDisponivel.textContent = "Selecione um produto.";

    quantidadeInput.value = 1;

    quantidadeInput.max = "";

    return;
  }

  /* =========================
           PREÇO
        ========================= */

  precoUnitarioInput.value = formatarMoeda(produtoSelecionado.preco);

  /* =========================
           ESTOQUE
        ========================= */

  estoqueDisponivel.textContent =
    "Estoque disponível: " + produtoSelecionado.quantidade;

  quantidadeInput.max = produtoSelecionado.quantidade;

  quantidadeInput.value = 1;

  calcularTotal();
});

/* =========================
   CALCULAR TOTAL
========================= */

function calcularTotal() {
  if (!produtoSelecionado) {
    totalVendaInput.value = formatarMoeda(0);

    return;
  }

  const quantidade = Number(quantidadeInput.value);

  const preco = Number(produtoSelecionado.preco);

  const total = quantidade * preco;

  totalVendaInput.value = formatarMoeda(total);
}

/* =========================
   ALTERAÇÃO DA QUANTIDADE
========================= */

quantidadeInput.addEventListener("input", function () {
  calcularTotal();
});

/* =========================
   REGISTRAR VENDA
========================= */

vendaForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  /* =========================
           VALIDAR USUÁRIO
        ========================= */

  const idUsuario = usuarioSelect.value;

  if (!idUsuario) {
    alert("Selecione o usuário responsável pela venda.");

    usuarioSelect.focus();

    return;
  }

  /* =========================
           VALIDAR PRODUTO
        ========================= */

  if (!produtoSelecionado) {
    alert("Selecione um produto.");

    produtoSelect.focus();

    return;
  }

  /* =========================
           CAPTURAR QUANTIDADE
        ========================= */

  const quantidade = Number(quantidadeInput.value);

  if (
    quantidadeInput.value === "" ||
    !Number.isInteger(quantidade) ||
    quantidade <= 0
  ) {
    alert("Informe uma quantidade válida.");

    quantidadeInput.focus();

    return;
  }

  /* =========================
           VALIDAR ESTOQUE
        ========================= */

  if (quantidade > produtoSelecionado.quantidade) {
    alert(
      "Quantidade maior que o estoque disponível.\n\n" +
        "Estoque atual: " +
        produtoSelecionado.quantidade,
    );

    quantidadeInput.focus();

    return;
  }

  /* =========================
           PREÇO E TOTAL
        ========================= */

  const preco = Number(produtoSelecionado.preco);

  const total = preco * quantidade;

  /* =========================
           IDENTIFICAR USUÁRIO
        ========================= */

  const usuarioSelecionado = usuarios.find(function (usuario) {
    return String(usuario.id) === String(idUsuario);
  });

  if (!usuarioSelecionado) {
    alert("Não foi possível identificar o usuário selecionado.");

    return;
  }

  /* =========================
           CONFIRMAÇÃO
        ========================= */

  const confirmar = confirm(
    "CONFIRMAR VENDA?\n\n" +
      "Usuário: " +
      usuarioSelecionado.nome +
      "\n" +
      "Produto: " +
      produtoSelecionado.produto +
      "\n" +
      "Quantidade: " +
      quantidade +
      "\n" +
      "Preço unitário: " +
      formatarMoeda(preco) +
      "\n" +
      "Total: " +
      formatarMoeda(total),
  );

  if (!confirmar) {
    return;
  }

  /* =========================
           CONEXÃO COM SUPABASE
        ========================= */

  try {
    registrarVendaButton.disabled = true;

    registrarVendaButton.textContent = "Registrando venda...";

    /* =========================
               INSERT NA TABELA VENDAS
            ========================= */

    const { error: erroVenda } = await window.supabaseClient
      .from("vendas")
      .insert([
        {
          id_usuario: idUsuario,

          id_produto: produtoSelecionado.id_produto,

          quantidade: quantidade,
        },
      ]);

    /* =========================
               ERRO NA VENDA
            ========================= */

    if (erroVenda) {
      console.error("Erro ao registrar venda:", erroVenda);

      alert(
        "Não foi possível registrar a venda.\n\n" +
          "Erro: " +
          erroVenda.message,
      );

      return;
    }

    /* =========================
               ATUALIZAR ESTOQUE
            ========================= */

    const novoEstoque = produtoSelecionado.quantidade - quantidade;

    const { error: erroEstoque } = await window.supabaseClient
      .from("produtos")
      .update({
        quantidade: novoEstoque,
      })
      .eq("id_produto", produtoSelecionado.id_produto);

    /* =========================
               ERRO AO ATUALIZAR ESTOQUE
            ========================= */

    if (erroEstoque) {
      console.error(
        "Venda registrada, mas houve erro ao atualizar estoque:",
        erroEstoque,
      );

      alert(
        "A venda foi registrada, mas não foi possível " +
          "atualizar o estoque.\n\n" +
          "É necessário verificar o estoque manualmente.\n\n" +
          "Erro: " +
          erroEstoque.message,
      );

      return;
    }

    /* =========================
               SUCESSO
            ========================= */

    alert(
      "Venda registrada com sucesso!\n\n" +
        "Usuário: " +
        usuarioSelecionado.nome +
        "\n" +
        "Produto: " +
        produtoSelecionado.produto +
        "\n" +
        "Quantidade: " +
        quantidade +
        "\n" +
        "Total: " +
        formatarMoeda(total) +
        "\n\n" +
        "Estoque atualizado.",
    );

    /* =========================
               LIMPAR FORMULÁRIO
            ========================= */

    vendaForm.reset();

    produtoSelecionado = null;

    precoUnitarioInput.value = formatarMoeda(0);

    totalVendaInput.value = formatarMoeda(0);

    estoqueDisponivel.textContent = "Selecione um produto.";

    quantidadeInput.value = 1;

    /* =========================
               RECARREGAR PRODUTOS
            ========================= */

    await carregarProdutos();
  } catch (erro) {
    console.error("Erro inesperado ao registrar venda:", erro);

    alert("Ocorreu um erro inesperado ao registrar a venda.");
  } finally {
    registrarVendaButton.disabled = false;

    registrarVendaButton.textContent = "Registrar venda";
  }
});

/* =========================
   INICIALIZAÇÃO
========================= */

carregarUsuarios();

carregarProdutos();
