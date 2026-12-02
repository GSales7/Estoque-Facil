/* =========================================================
   ESTOQUE FÁCIL - GERENCIAMENTO DE FORNECEDORES
========================================================= */

/* =========================
   ELEMENTOS
========================= */

const suppliersContainer = document.getElementById("suppliersContainer");

const suppliersCount = document.getElementById("suppliersCount");

const pesquisaFornecedor = document.getElementById("pesquisaFornecedor");

const novoFornecedorButton = document.getElementById("novoFornecedorButton");

/* MODAL FORNECEDOR */

const fornecedorModal = document.getElementById("fornecedorModal");

const fecharFornecedorModal = document.getElementById("fecharFornecedorModal");

const cancelarFornecedorModal = document.getElementById(
  "cancelarFornecedorModal",
);

const fornecedorForm = document.getElementById("fornecedorForm");

const modalFornecedorTitulo = document.getElementById("modalFornecedorTitulo");

const salvarFornecedorButton = document.getElementById(
  "salvarFornecedorButton",
);

/* CAMPOS */

const idFornecedorInput = document.getElementById("id_fornecedor");

const nomeInput = document.getElementById("nome");

const cnpjInput = document.getElementById("cnpj");

const emailInput = document.getElementById("email");

const telefoneInput = document.getElementById("telefone");

const cepInput = document.getElementById("cep");

const enderecoInput = document.getElementById("endereco");

const bairroInput = document.getElementById("bairro");

const numeroInput = document.getElementById("numero");

/* MODAL DE EXCLUSÃO */

const deleteModal = document.getElementById("deleteModal");

const deleteMessage = document.getElementById("deleteMessage");

const cancelarExclusao = document.getElementById("cancelarExclusao");

const confirmarExclusao = document.getElementById("confirmarExclusao");

/* =========================
   DADOS
========================= */

let fornecedores = [];

let fornecedorParaExcluir = null;

/* =========================================================
   UTILITÁRIOS
========================================================= */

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
   MÁSCARA CNPJ
========================================================= */

cnpjInput.addEventListener("input", function () {
  let valor = cnpjInput.value.replace(/\D/g, "");

  valor = valor.substring(0, 14);

  valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");

  valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");

  valor = valor.replace(/\.(\d{3})(\d)/, ".$1/$2");

  valor = valor.replace(/(\d{4})(\d)/, "$1-$2");

  cnpjInput.value = valor;
});

/* =========================================================
   MÁSCARA TELEFONE
========================================================= */

telefoneInput.addEventListener("input", function () {
  let valor = telefoneInput.value.replace(/\D/g, "");

  valor = valor.substring(0, 11);

  if (valor.length <= 10) {
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{4})(\d)/, "$1-$2");
  } else {
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{5})(\d)/, "$1-$2");
  }

  telefoneInput.value = valor;
});

/* =========================================================
   MÁSCARA CEP
========================================================= */

cepInput.addEventListener("input", function () {
  let valor = cepInput.value.replace(/\D/g, "");

  valor = valor.substring(0, 8);

  if (valor.length > 5) {
    valor = valor.replace(/^(\d{5})(\d)/, "$1-$2");
  }

  cepInput.value = valor;
});

/* =========================================================
   BUSCAR CEP
========================================================= */

cepInput.addEventListener("blur", async function () {
  const cep = cepInput.value.replace(/\D/g, "");

  if (cep.length !== 8) return;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    const dados = await resposta.json();

    if (dados.erro) {
      alert("CEP não encontrado.");

      return;
    }

    enderecoInput.value = dados.logradouro || "";
    bairroInput.value = dados.bairro || "";
  } catch (erro) {
    console.error("Erro ao consultar CEP:", erro);
  }
});

/* =========================================================
   CONSULTAR FORNECEDORES
   ADMINISTRADOR VISUALIZA ATIVOS E INATIVOS
========================================================= */

async function carregarFornecedores() {
  suppliersContainer.innerHTML =
    '<p class="loading-message">Carregando fornecedores...</p>';

  try {
    // const { data, error } = await window.supabaseClient
    //   .from("fornecedor")
    //   .select(
    //     `
    //             id_fornecedor,
    //             nome,
    //             cnpj,
    //             email,
    //             telefone,
    //             cep,
    //             endereco,
    //             bairro,
    //             numero,
    //             status
    //         `,
    //   )
    //   .order("nome");
    const { data, error } = await window.supabaseClient
      .from("fornecedor")
      .select("*")
      .order("nome");

    if (error) throw error;

    fornecedores = data || [];

    renderizarFornecedores(fornecedores);
  } catch (erro) {
    console.error("Erro ao consultar fornecedores:", erro);

    suppliersContainer.innerHTML = `
            <p class="error-message">
                Não foi possível carregar os fornecedores.
                Verifique a conexão e as permissões do banco.
            </p>
        `;

    suppliersCount.textContent = "Erro ao carregar";
  }
}

/* =========================================================
   EXIBIR FORNECEDORES
========================================================= */

function renderizarFornecedores(lista) {
  suppliersContainer.innerHTML = "";

  const ativos = lista.filter((item) => item.status !== false).length;

  const inativos = lista.filter((item) => item.status === false).length;

  suppliersCount.textContent = `${lista.length} fornecedor(es) | ${ativos} ativo(s) | ${inativos} inativo(s)`;

  if (lista.length === 0) {
    suppliersContainer.innerHTML = `
            <div class="empty-state">
                <span>🚚</span>
                <h3>Nenhum fornecedor encontrado</h3>
                <p>Cadastre um fornecedor ou altere sua pesquisa.</p>
            </div>
        `;

    return;
  }

  lista.forEach(function (fornecedor) {
    const card = document.createElement("article");

    const fornecedorAtivo = fornecedor.status !== false;

    card.className = fornecedorAtivo
      ? "supplier-card"
      : "supplier-card supplier-inactive";

    card.innerHTML = `

            <div class="supplier-card-header">

                <div class="supplier-icon">
                    🚚
                </div>

                ${
                  fornecedorAtivo
                    ? `
                        <span class="status-badge status-active">
                            ATIVO
                        </span>
                    `
                    : `
                        <span class="status-badge status-inactive">
                            INATIVO
                        </span>
                    `
                }

            </div>


            <div class="supplier-content">

                <h3>
                    ${escaparHTML(fornecedor.nome)}
                </h3>

                <div class="supplier-details">

                    <p>
                        <strong>CNPJ:</strong>
                        ${escaparHTML(fornecedor.cnpj)}
                    </p>

                    <p>
                        <strong>E-mail:</strong>
                        ${escaparHTML(fornecedor.email)}
                    </p>

                    <p>
                        <strong>Telefone:</strong>
                        ${escaparHTML(fornecedor.fone)}
                    </p>

                    <p>
                        <strong>CEP:</strong>
                        ${escaparHTML(fornecedor.cep)}
                    </p>

                    <p>
                        <strong>Endereço:</strong>
                        ${escaparHTML(fornecedor.endereco)},
                        ${escaparHTML(fornecedor.numero)}
                    </p>

                    <p>
                        <strong>Bairro:</strong>
                        ${escaparHTML(fornecedor.bairro)}
                    </p>

                </div>


                <div class="supplier-actions">

                    <button
                        type="button"
                        class="edit-button"
                        data-action="editar"
                        data-id="${fornecedor.id_fornecedor}"
                    >
                        ✏️ Editar
                    </button>


                    ${
                      fornecedorAtivo
                        ? `
                            <button
                                type="button"
                                class="delete-button"
                                data-action="excluir"
                                data-id="${fornecedor.id_fornecedor}"
                            >
                                🗑️ Excluir
                            </button>
                        `
                        : `
                            <button
                                type="button"
                                class="reactivate-button"
                                data-action="reativar"
                                data-id="${fornecedor.id_fornecedor}"
                            >
                                ↻ Reativar
                            </button>
                        `
                    }

                </div>

            </div>

        `;

    suppliersContainer.appendChild(card);
  });
}

/* =========================================================
   PESQUISAR FORNECEDORES
========================================================= */

pesquisaFornecedor.addEventListener("input", function () {
  const termo = pesquisaFornecedor.value.trim().toLowerCase();

  const resultado = fornecedores.filter(function (fornecedor) {
    const nome = String(fornecedor.nome || "").toLowerCase();

    const cnpj = String(fornecedor.cnpj || "").toLowerCase();

    return nome.includes(termo) || cnpj.includes(termo);
  });

  renderizarFornecedores(resultado);
});

/* =========================================================
   ABRIR MODAL DE CADASTRO
========================================================= */

function abrirCadastroFornecedor() {
  fornecedorForm.reset();

  idFornecedorInput.value = "";

  modalFornecedorTitulo.textContent = "Cadastrar fornecedor";

  salvarFornecedorButton.textContent = "Cadastrar fornecedor";

  abrirModal(fornecedorModal);

  nomeInput.focus();
}

novoFornecedorButton.addEventListener("click", abrirCadastroFornecedor);

/* =========================================================
   ABRIR MODAL DE EDIÇÃO
========================================================= */

function editarFornecedor(id) {
  const fornecedor = fornecedores.find(function (item) {
    return String(item.id_fornecedor) === String(id);
  });

  if (!fornecedor) {
    alert("Fornecedor não encontrado.");

    return;
  }

  fornecedorForm.reset();

  idFornecedorInput.value = fornecedor.id_fornecedor;

  nomeInput.value = fornecedor.nome || "";
  cnpjInput.value = fornecedor.cnpj || "";
  emailInput.value = fornecedor.email || "";
  telefoneInput.value = fornecedor.fone || "";
  cepInput.value = fornecedor.cep || "";
  enderecoInput.value = fornecedor.endereco || "";
  bairroInput.value = fornecedor.bairro || "";
  numeroInput.value = fornecedor.numero || "";

  modalFornecedorTitulo.textContent = "Editar fornecedor";

  salvarFornecedorButton.textContent = "Salvar alterações";

  abrirModal(fornecedorModal);
}

/* =========================================================
   EVENTOS DOS BOTÕES DOS CARDS
========================================================= */

suppliersContainer.addEventListener("click", function (event) {
  const botao = event.target.closest("button[data-action]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.action === "editar") {
    editarFornecedor(id);
  }

  if (botao.dataset.action === "excluir") {
    prepararExclusao(id);
  }

  if (botao.dataset.action === "reativar") {
    reativarFornecedor(id);
  }
});

/* =========================================================
   CADASTRAR OU ATUALIZAR FORNECEDOR
========================================================= */

fornecedorForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const id = idFornecedorInput.value;

  const dadosFornecedor = {
    nome: nomeInput.value.trim(),

    cnpj: cnpjInput.value.trim(),

    email: emailInput.value.trim(),

    fone: telefoneInput.value.trim(),

    cep: cepInput.value.trim(),

    endereco: enderecoInput.value.trim(),

    bairro: bairroInput.value.trim(),

    numero: numeroInput.value.trim(),
  };

  /* VALIDAR CAMPOS */

  for (const [campo, valor] of Object.entries(dadosFornecedor)) {
    if (!valor) {
      alert("Preencha todos os campos.");

      return;
    }
  }

  salvarFornecedorButton.disabled = true;

  salvarFornecedorButton.textContent = "Salvando...";

  try {
    let resultado;

    if (id) {
      /* UPDATE */

      resultado = await window.supabaseClient
        .from("fornecedor")
        .update(dadosFornecedor)
        .eq("id_fornecedor", id);
    } else {
      /* INSERT */

      dadosFornecedor.status = true;

      resultado = await window.supabaseClient
        .from("fornecedor")
        .insert([dadosFornecedor]);
    }

    if (resultado.error) {
      throw resultado.error;
    }

    fecharModal(fornecedorModal);

    await carregarFornecedores();

    alert(
      id
        ? "Fornecedor atualizado com sucesso!"
        : "Fornecedor cadastrado com sucesso!",
    );
  } catch (erro) {
    console.error("Erro ao salvar fornecedor:", erro);

    alert("Não foi possível salvar o fornecedor.\n\n" + erro.message);
  } finally {
    salvarFornecedorButton.disabled = false;

    salvarFornecedorButton.textContent = idFornecedorInput.value
      ? "Salvar alterações"
      : "Cadastrar fornecedor";
  }
});

/* =========================================================
   PREPARAR EXCLUSÃO
========================================================= */

function prepararExclusao(id) {
  const fornecedor = fornecedores.find(function (item) {
    return String(item.id_fornecedor) === String(id);
  });

  if (!fornecedor) {
    alert("Fornecedor não encontrado.");

    return;
  }

  fornecedorParaExcluir = fornecedor.id_fornecedor;

  deleteMessage.textContent =
    `Deseja realmente excluir "${fornecedor.nome}"? ` +
    "Se houver produtos vinculados, ele será desativado e continuará no banco.";

  abrirModal(deleteModal);
}

/* =========================================================
   EXCLUIR OU DESATIVAR FORNECEDOR
========================================================= */

confirmarExclusao.addEventListener("click", async function () {
  if (!fornecedorParaExcluir) return;

  const id = fornecedorParaExcluir;

  confirmarExclusao.disabled = true;

  confirmarExclusao.textContent = "Verificando...";

  try {
    /*
           VERIFICAR SE EXISTEM PRODUTOS
           VINCULADOS AO FORNECEDOR
        */

    const { data: produtosEncontrados, error: erroProdutos } =
      await window.supabaseClient
        .from("produtos")
        .select("id_produto")
        .eq("id_fornecedor", id)
        .limit(1);

    if (erroProdutos) {
      throw erroProdutos;
    }

    const possuiProdutos =
      produtosEncontrados && produtosEncontrados.length > 0;

    if (possuiProdutos) {
      /* =====================================
               POSSUI PRODUTOS: STATUS FALSE
            ===================================== */

      confirmarExclusao.textContent = "Desativando...";

      const { error } = await window.supabaseClient
        .from("fornecedor")
        .update({ status: false })
        .eq("id_fornecedor", id);

      if (error) {
        throw error;
      }

      alert(
        "Este fornecedor possui produtos vinculados.\n\n" +
          "Por isso, ele não foi excluído do banco.\n" +
          "Seu status foi alterado para INATIVO.",
      );
    } else {
      /* =====================================
               SEM PRODUTOS: DELETE DEFINITIVO
            ===================================== */

      confirmarExclusao.textContent = "Excluindo...";

      const { error } = await window.supabaseClient
        .from("fornecedor")
        .delete()
        .eq("id_fornecedor", id);

      if (error) {
        throw error;
      }

      alert("Fornecedor excluído definitivamente com sucesso!");
    }

    fecharModal(deleteModal);

    fornecedorParaExcluir = null;

    await carregarFornecedores();
  } catch (erro) {
    console.error("Erro ao excluir/desativar fornecedor:", erro);

    alert("Não foi possível concluir a operação.\n\n" + erro.message);
  } finally {
    confirmarExclusao.disabled = false;

    confirmarExclusao.textContent = "Excluir fornecedor";
  }
});

/* =========================================================
   REATIVAR FORNECEDOR
========================================================= */

async function reativarFornecedor(id) {
  const fornecedor = fornecedores.find(function (item) {
    return String(item.id_fornecedor) === String(id);
  });

  if (!fornecedor) {
    alert("Fornecedor não encontrado.");

    return;
  }

  const confirmar = confirm(
    `Deseja reativar o fornecedor "${fornecedor.nome}"?`,
  );

  if (!confirmar) return;

  try {
    const { error } = await window.supabaseClient
      .from("fornecedor")
      .update({ status: true })
      .eq("id_fornecedor", id);

    if (error) {
      throw error;
    }

    await carregarFornecedores();

    alert("Fornecedor reativado com sucesso!");
  } catch (erro) {
    console.error("Erro ao reativar fornecedor:", erro);

    alert("Não foi possível reativar o fornecedor.\n\n" + erro.message);
  }
}

/* =========================================================
   FECHAR MODAIS
========================================================= */

fecharFornecedorModal.addEventListener("click", function () {
  fecharModal(fornecedorModal);
});

cancelarFornecedorModal.addEventListener("click", function () {
  fecharModal(fornecedorModal);
});

cancelarExclusao.addEventListener("click", function () {
  fornecedorParaExcluir = null;

  fecharModal(deleteModal);
});

[fornecedorModal, deleteModal].forEach(function (modal) {
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      fecharModal(modal);
    }
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    fecharModal(fornecedorModal);

    fecharModal(deleteModal);
  }
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

async function iniciarPaginaFornecedores() {
  if (!verificarAdministrador()) return;

  if (!window.supabaseClient) {
    alert("Não foi possível conectar ao banco de dados.");

    return;
  }

  await carregarFornecedores();
}

iniciarPaginaFornecedores();
