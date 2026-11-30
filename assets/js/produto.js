/* =========================
   ELEMENTOS - PRODUTO
========================= */

const produtoForm = document.getElementById("produtoForm");

const produtoInput = document.getElementById("produto");
const quantidadeInput = document.getElementById("quantidade");
const loteInput = document.getElementById("lote");
const validadeInput = document.getElementById("validade");

const fornecedorInput = document.getElementById("fornecedor");
const listaFornecedores = document.getElementById("listaFornecedores");
const idFornecedorInput = document.getElementById("id_fornecedor");
const fornecedorStatus = document.getElementById("fornecedorStatus");

const precoInput = document.getElementById("preco");
const imagemInput = document.getElementById("imagem");

/* =========================
   ELEMENTOS - MODAL
========================= */

const modalFornecedor = document.getElementById("modalFornecedor");

const abrirModalFornecedorButton = document.getElementById(
  "abrirModalFornecedor",
);

const fecharModalFornecedorButton = document.getElementById(
  "fecharModalFornecedor",
);

const cancelarNovoFornecedorButton = document.getElementById(
  "cancelarNovoFornecedor",
);

const novoFornecedorForm = document.getElementById("novoFornecedorForm");

const novoFornecedorNomeInput = document.getElementById("novoFornecedorNome");

const novoFornecedorCnpjInput = document.getElementById("novoFornecedorCnpj");

const novoFornecedorEmailInput = document.getElementById("novoFornecedorEmail");

const novoFornecedorTelefoneInput = document.getElementById(
  "novoFornecedorTelefone",
);

const novoFornecedorCepInput = document.getElementById("novoFornecedorCep");

const novoFornecedorEnderecoInput = document.getElementById(
  "novoFornecedorEndereco",
);

const novoFornecedorBairroInput = document.getElementById(
  "novoFornecedorBairro",
);

const novoFornecedorNumeroInput = document.getElementById(
  "novoFornecedorNumero",
);

const salvarNovoFornecedorButton = document.getElementById(
  "salvarNovoFornecedor",
);

/* =========================
   LISTA DE FORNECEDORES
========================= */

let fornecedores = [];

/* =========================
   BUSCAR FORNECEDORES
========================= */

async function carregarFornecedores() {
  try {
    if (!window.supabaseClient) {
      fornecedorStatus.textContent = "Erro na conexão com o banco de dados.";

      console.error("supabaseClient não encontrado.");

      return;
    }

    const { data, error } = await window.supabaseClient
      .from("fornecedor")
      .select("id_fornecedor, nome, cnpj")
      .order("nome");

    if (error) {
      console.error("Erro ao buscar fornecedores:", error);

      fornecedorStatus.textContent =
        "Não foi possível carregar os fornecedores.";

      return;
    }

    fornecedores = data || [];

    atualizarListaFornecedores();
  } catch (erro) {
    console.error("Erro inesperado ao carregar fornecedores:", erro);

    fornecedorStatus.textContent = "Erro ao carregar fornecedores.";
  }
}

/* =========================
   ATUALIZAR DATALIST
========================= */

function atualizarListaFornecedores() {
  listaFornecedores.innerHTML = "";

  fornecedores.forEach(function (fornecedor) {
    const opcao = document.createElement("option");

    opcao.value = criarNomeCompletoFornecedor(fornecedor);

    listaFornecedores.appendChild(opcao);
  });

  if (fornecedores.length > 0) {
    fornecedorStatus.textContent =
      fornecedores.length + " fornecedor(es) disponível(is).";
  } else {
    fornecedorStatus.textContent = "Nenhum fornecedor cadastrado.";
  }
}

/* =========================
   NOME COMPLETO DO FORNECEDOR
========================= */

function criarNomeCompletoFornecedor(fornecedor) {
  return fornecedor.nome + " - CNPJ: " + fornecedor.cnpj;
}

/* =========================
   IDENTIFICAR FORNECEDOR
========================= */

fornecedorInput.addEventListener("input", function () {
  // Limpa o ID enquanto o usuário digita
  idFornecedorInput.value = "";

  // Procura um fornecedor que corresponda exatamente
  const fornecedorSelecionado = fornecedores.find(function (fornecedor) {
    return criarNomeCompletoFornecedor(fornecedor) === fornecedorInput.value;
  });

  if (fornecedorSelecionado) {
    idFornecedorInput.value = fornecedorSelecionado.id_fornecedor;

    fornecedorStatus.textContent =
      "Fornecedor selecionado: " + fornecedorSelecionado.nome;
  } else {
    fornecedorStatus.textContent =
      "Selecione um fornecedor da lista ou cadastre um novo.";
  }
});

/* =========================
   ABRIR MODAL
========================= */

function abrirModalFornecedor() {
  modalFornecedor.classList.add("modal-active");

  modalFornecedor.setAttribute("aria-hidden", "false");

  novoFornecedorNomeInput.focus();
}

/* =========================
   FECHAR MODAL
========================= */

function fecharModalFornecedor() {
  modalFornecedor.classList.remove("modal-active");

  modalFornecedor.setAttribute("aria-hidden", "true");
}

abrirModalFornecedorButton.addEventListener("click", abrirModalFornecedor);

fecharModalFornecedorButton.addEventListener("click", fecharModalFornecedor);

cancelarNovoFornecedorButton.addEventListener("click", fecharModalFornecedor);

// Fecha clicando fora do modal
modalFornecedor.addEventListener("click", function (event) {
  if (event.target === modalFornecedor) {
    fecharModalFornecedor();
  }
});

// Fecha com a tecla ESC
document.addEventListener("keydown", function (event) {
  if (
    event.key === "Escape" &&
    modalFornecedor.classList.contains("modal-active")
  ) {
    fecharModalFornecedor();
  }
});

/* =========================
   MÁSCARA DE CNPJ
========================= */

novoFornecedorCnpjInput.addEventListener("input", function () {
  let valor = novoFornecedorCnpjInput.value.replace(/\D/g, "");

  // Limita a 14 números
  if (valor.length > 14) {
    valor = valor.substring(0, 14);
  }

  // Aplica a máscara
  valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");

  valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");

  valor = valor.replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4");

  valor = valor.replace(
    /^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/,
    "$1.$2.$3/$4-$5",
  );

  novoFornecedorCnpjInput.value = valor;
});

/* =========================
   MÁSCARA DE TELEFONE
========================= */

novoFornecedorTelefoneInput.addEventListener("input", function () {
  let valor = novoFornecedorTelefoneInput.value.replace(/\D/g, "");

  // Limita a 11 números
  if (valor.length > 11) {
    valor = valor.substring(0, 11);
  }

  if (valor.length <= 10) {
    // Telefone fixo
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  } else {
    // Telefone celular
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  }

  novoFornecedorTelefoneInput.value = valor;
});

/* =========================
   MÁSCARA DE CEP
========================= */

novoFornecedorCepInput.addEventListener("input", function () {
  let valor = novoFornecedorCepInput.value.replace(/\D/g, "");

  // Limita a 8 números
  if (valor.length > 8) {
    valor = valor.substring(0, 8);
  }

  // Aplica a máscara
  valor = valor.replace(/^(\d{5})(\d)/, "$1-$2");

  novoFornecedorCepInput.value = valor;
});

/* =========================
   BUSCA DE CEP - VIACEP
========================= */

novoFornecedorCepInput.addEventListener("blur", async function () {
  const cep = novoFornecedorCepInput.value.replace(/\D/g, "");

  // Verifica se possui 8 números
  if (cep.length !== 8) {
    return;
  }

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    const dados = await resposta.json();

    // CEP não encontrado
    if (dados.erro) {
      alert("CEP não encontrado.");

      return;
    }

    // Preenche endereço e bairro
    novoFornecedorEnderecoInput.value = dados.logradouro || "";

    novoFornecedorBairroInput.value = dados.bairro || "";
  } catch (erro) {
    console.error("Erro ao consultar CEP:", erro);

    alert("Não foi possível consultar o CEP. " + "Verifique sua conexão.");
  }
});

/* =========================
   CADASTRAR NOVO FORNECEDOR
========================= */

novoFornecedorForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  /* =========================
           CAPTURA DOS DADOS
        ========================= */

  const nome = novoFornecedorNomeInput.value.trim();

  const cnpj = novoFornecedorCnpjInput.value.replace(/\D/g, "");

  const email = novoFornecedorEmailInput.value.trim();

  const telefone = novoFornecedorTelefoneInput.value.replace(/\D/g, "");

  const cep = novoFornecedorCepInput.value.replace(/\D/g, "");

  const endereco = novoFornecedorEnderecoInput.value.trim();

  const bairro = novoFornecedorBairroInput.value.trim();

  const numero = novoFornecedorNumeroInput.value.trim();

  /* =========================
           VALIDAÇÕES
        ========================= */

  if (!nome) {
    alert("Informe o nome do fornecedor.");

    novoFornecedorNomeInput.focus();

    return;
  }

  if (cnpj.length !== 14) {
    alert("Informe um CNPJ com 14 números.");

    novoFornecedorCnpjInput.focus();

    return;
  }

  if (telefone.length < 10 || telefone.length > 11) {
    alert("Informe um telefone válido.");

    novoFornecedorTelefoneInput.focus();

    return;
  }

  if (cep.length !== 8) {
    alert("Informe um CEP válido.");

    novoFornecedorCepInput.focus();

    return;
  }

  if (!email || !endereco || !bairro || !numero) {
    alert("Preencha todos os campos obrigatórios.");

    return;
  }

  /* =========================
           CONEXÃO COM SUPABASE
        ========================= */

  try {
    if (!window.supabaseClient) {
      alert("Erro na conexão com o banco de dados.");

      console.error("supabaseClient não encontrado.");

      return;
    }

    /* =========================
               DESABILITA BOTÃO
            ========================= */

    salvarNovoFornecedorButton.disabled = true;

    salvarNovoFornecedorButton.textContent = "Salvando...";

    /* =========================
               VERIFICA CNPJ DUPLICADO
            ========================= */

    const { data: fornecedorExistente, error: erroBusca } =
      await window.supabaseClient
        .from("fornecedor")
        .select("id_fornecedor, nome, cnpj")
        .eq("cnpj", cnpj)
        .maybeSingle();

    if (erroBusca) {
      console.error("Erro ao verificar CNPJ:", erroBusca);

      alert("Não foi possível verificar se o fornecedor já existe.");

      return;
    }

    /* =========================
               CNPJ JÁ CADASTRADO
            ========================= */

    if (fornecedorExistente) {
      alert(
        "Já existe um fornecedor cadastrado com esse CNPJ.\n\n" +
          "O fornecedor existente será selecionado.",
      );

      // Atualiza a lista
      await carregarFornecedores();

      // Seleciona o fornecedor existente
      fornecedorInput.value = criarNomeCompletoFornecedor(fornecedorExistente);

      idFornecedorInput.value = fornecedorExistente.id_fornecedor;

      fornecedorStatus.textContent =
        "Fornecedor selecionado: " + fornecedorExistente.nome;

      // Fecha o modal
      fecharModalFornecedor();

      // Limpa o formulário do modal
      novoFornecedorForm.reset();

      return;
    }

    /* =========================
               INSERT NA TABELA FORNECEDOR
            ========================= */

    const { data: novoFornecedor, error } = await window.supabaseClient
      .from("fornecedor")
      .insert([
        {
          nome: nome,
          cnpj: cnpj,
          email: email,
          fone: telefone,
          cep: cep,
          endereco: endereco,
          bairro: bairro,
          numero: numero,
        },
      ])
      .select("id_fornecedor, nome, cnpj")
      .single();

    /* =========================
               TRATAMENTO DE ERRO
            ========================= */

    if (error) {
      console.error("Erro ao cadastrar fornecedor:", error);

      alert(
        "Não foi possível cadastrar o fornecedor.\n\n" +
          "Erro: " +
          error.message,
      );

      return;
    }

    /* =========================
               ATUALIZA LISTA
            ========================= */

    await carregarFornecedores();

    /* =========================
               SELECIONA NOVO FORNECEDOR
            ========================= */

    fornecedorInput.value = criarNomeCompletoFornecedor(novoFornecedor);

    idFornecedorInput.value = novoFornecedor.id_fornecedor;

    fornecedorStatus.textContent =
      "Novo fornecedor selecionado: " + novoFornecedor.nome;

    /* =========================
               FINALIZA
            ========================= */

    alert(
      "Fornecedor cadastrado com sucesso!\n\n" +
        "Ele já foi selecionado para o produto.",
    );

    // Fecha o modal
    fecharModalFornecedor();

    // Limpa o formulário do modal
    novoFornecedorForm.reset();
  } catch (erro) {
    console.error("Erro inesperado ao cadastrar fornecedor:", erro);

    alert("Ocorreu um erro inesperado ao cadastrar o fornecedor.");
  } finally {
    // Reativa o botão
    salvarNovoFornecedorButton.disabled = false;

    salvarNovoFornecedorButton.textContent = "Salvar fornecedor";
  }
});

/* =========================
   CADASTRO DO PRODUTO
========================= */

produtoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  /* =========================
           CAPTURA DOS DADOS
        ========================= */

  const produto = produtoInput.value.trim();

  const quantidade = Number(quantidadeInput.value);

  const lote = Number(loteInput.value);

  const validade = validadeInput.value;

  const idFornecedor = idFornecedorInput.value;

  const preco = Number(precoInput.value);

  const imagem = imagemInput.value.trim();

  /* =========================
           VALIDAÇÃO DO PRODUTO
        ========================= */

  if (!produto) {
    alert("Informe o nome do produto.");

    produtoInput.focus();

    return;
  }

  /* =========================
           VALIDAÇÃO DA QUANTIDADE
        ========================= */

  if (
    quantidadeInput.value === "" ||
    !Number.isInteger(quantidade) ||
    quantidade < 0
  ) {
    alert(
      "Informe uma quantidade válida. " +
        "Ela deve ser um número inteiro maior ou igual a zero.",
    );

    quantidadeInput.focus();

    return;
  }

  /* =========================
           VALIDAÇÃO DO LOTE
        ========================= */

  if (loteInput.value === "" || !Number.isInteger(lote) || lote < 0) {
    alert("Informe um número de lote válido.");

    loteInput.focus();

    return;
  }

  /* =========================
           VALIDAÇÃO DA VALIDADE
        ========================= */

  if (!validade) {
    alert("Informe a data de validade.");

    validadeInput.focus();

    return;
  }

  /* =========================
           VALIDAÇÃO DO FORNECEDOR
        ========================= */

  if (!idFornecedor) {
    alert(
      "Selecione um fornecedor cadastrado ou " + "cadastre um novo fornecedor.",
    );

    fornecedorInput.focus();

    return;
  }

  /* =========================
           VALIDAÇÃO DO PREÇO
        ========================= */

  if (precoInput.value === "" || isNaN(preco) || preco < 0) {
    alert("Informe um preço válido.");

    precoInput.focus();

    return;
  }

  /* =========================
           CONEXÃO COM SUPABASE
        ========================= */

  try {
    if (!window.supabaseClient) {
      alert("Erro na conexão com o banco de dados.");

      console.error("supabaseClient não encontrado.");

      return;
    }

    /* =========================
               DESABILITA BOTÃO
            ========================= */

    const botaoCadastrar = produtoForm.querySelector('button[type="submit"]');

    if (botaoCadastrar) {
      botaoCadastrar.disabled = true;

      botaoCadastrar.textContent = "Cadastrando...";
    }

    /* =========================
               INSERT NA TABELA PRODUTOS
            ========================= */

    const { error } = await window.supabaseClient.from("produtos").insert([
      {
        produto: produto,
        quantidade: quantidade,
        lote: lote,
        validade: validade,
        id_fornecedor: idFornecedor,
        imagem: imagem || null,
        preco: preco,
      },
    ]);

    /* =========================
               TRATAMENTO DE ERRO
            ========================= */

    if (error) {
      console.error("Erro ao cadastrar produto:", error);

      alert(
        "Não foi possível cadastrar o produto.\n\n" + "Erro: " + error.message,
      );

      return;
    }

    /* =========================
               CADASTRO REALIZADO
            ========================= */

    alert("Produto cadastrado com sucesso!");

    // Limpa o formulário
    produtoForm.reset();

    // Limpa o fornecedor selecionado
    idFornecedorInput.value = "";

    // Atualiza status
    fornecedorStatus.textContent =
      fornecedores.length + " fornecedor(es) disponível(is).";

    // Retorna para o sistema
    window.location.href = "estoque.html";
  } catch (erro) {
    console.error("Erro inesperado:", erro);

    alert("Ocorreu um erro inesperado durante o cadastro.");
  } finally {
    const botaoCadastrar = produtoForm.querySelector('button[type="submit"]');

    if (botaoCadastrar) {
      botaoCadastrar.disabled = false;

      botaoCadastrar.textContent = "Cadastrar produto";
    }
  }
});

/* =========================
   INICIALIZAÇÃO
========================= */

carregarFornecedores();
