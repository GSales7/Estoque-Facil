/* =========================
   ELEMENTOS
========================= */

const fornecedorForm = document.getElementById("fornecedorForm");

const nomeInput = document.getElementById("nome");
const cnpjInput = document.getElementById("cnpj");
const emailInput = document.getElementById("email");
const telefoneInput = document.getElementById("telefone");
const cepInput = document.getElementById("cep");
const enderecoInput = document.getElementById("endereco");
const bairroInput = document.getElementById("bairro");
const numeroInput = document.getElementById("numero");

/* =========================
   MÁSCARA DE CNPJ
========================= */

cnpjInput.addEventListener("input", function () {
  let valor = cnpjInput.value.replace(/\D/g, "");

  // Limita o CNPJ a 14 números
  if (valor.length > 14) {
    valor = valor.substring(0, 14);
  }

  // Aplica a máscara do CNPJ
  valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");

  valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");

  valor = valor.replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4");

  valor = valor.replace(
    /^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/,
    "$1.$2.$3/$4-$5",
  );

  cnpjInput.value = valor;
});

/* =========================
   VALIDAÇÃO DE CNPJ
========================= */

/*
function validarCNPJ(cnpj) {

    // Remove todos os caracteres que não sejam números
    cnpj = cnpj.replace(/\D/g, "");

    // Verifica se possui 14 dígitos
    if (cnpj.length !== 14) {
        return false;
    }

    // Rejeita CNPJs com todos os números iguais
    if (/^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }

    // Pesos utilizados no cálculo do primeiro dígito
    const pesosPrimeiroDigito = [
        5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

    // Calcula a soma para o primeiro dígito
    let soma = 0;

    for (let i = 0; i < 12; i++) {
        soma += Number(cnpj[i]) * pesosPrimeiroDigito[i];
    }

    // Calcula o resto da divisão por 11
    let resto = soma % 11;

    // Calcula o primeiro dígito verificador
    let primeiroDigito = resto < 2 ? 0 : 11 - resto;

    // Verifica o primeiro dígito
    if (primeiroDigito !== Number(cnpj[12])) {
        return false;
    }

    // Pesos utilizados no cálculo do segundo dígito
    const pesosSegundoDigito = [
        6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

    // Calcula a soma para o segundo dígito
    soma = 0;

    for (let i = 0; i < 13; i++) {
        soma += Number(cnpj[i]) * pesosSegundoDigito[i];
    }

    // Calcula o resto da divisão por 11
    resto = soma % 11;

    // Calcula o segundo dígito verificador
    let segundoDigito = resto < 2 ? 0 : 11 - resto;

    // Verifica o segundo dígito
    if (segundoDigito !== Number(cnpj[13])) {
        return false;
    }

    // CNPJ válido
    return true;

}
*/

/* =========================
   MÁSCARA DE TELEFONE
========================= */

telefoneInput.addEventListener("input", function () {
  let valor = telefoneInput.value.replace(/\D/g, "");

  // Limita a 11 números
  if (valor.length > 11) {
    valor = valor.substring(0, 11);
  }

  if (valor.length <= 10) {
    // Formato para telefone fixo
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  } else {
    // Formato para celular
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  }

  telefoneInput.value = valor;
});

/* =========================
   MÁSCARA DE CEP
========================= */

cepInput.addEventListener("input", function () {
  let valor = cepInput.value.replace(/\D/g, "");

  // Limita a 8 números
  if (valor.length > 8) {
    valor = valor.substring(0, 8);
  }

  // Formata o CEP
  valor = valor.replace(/^(\d{5})(\d)/, "$1-$2");

  cepInput.value = valor;
});

/* =========================
   BUSCA DE CEP - VIACEP
========================= */

cepInput.addEventListener("blur", async function () {
  const cep = cepInput.value.replace(/\D/g, "");

  // Verifica se possui 8 números
  if (cep.length !== 8) {
    return;
  }

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    const dados = await resposta.json();

    // Verifica se o CEP foi encontrado
    if (dados.erro) {
      alert("CEP não encontrado.");

      return;
    }

    // Preenche os campos automaticamente
    enderecoInput.value = dados.logradouro || "";

    bairroInput.value = dados.bairro || "";
  } catch (erro) {
    console.error("Erro ao consultar CEP:", erro);

    alert("Não foi possível consultar o CEP. Verifique sua conexão.");
  }
});

/* =========================
   CADASTRO DO FORNECEDOR
========================= */

fornecedorForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  /* =========================
       CAPTURA DOS DADOS
    ========================= */

  const nome = nomeInput.value.trim();

  const cnpj = cnpjInput.value.replace(/\D/g, "");

  const email = emailInput.value.trim();

  const telefone = telefoneInput.value.replace(/\D/g, "");

  const cep = cepInput.value.replace(/\D/g, "");

  const endereco = enderecoInput.value.trim();

  const bairro = bairroInput.value.trim();

  const numero = numeroInput.value.trim();

  /* =========================
       VALIDAÇÃO DE CNPJ
    ========================= */

  /*
    if (!validarCNPJ(cnpjInput.value)) {

        alert("CNPJ inválido. Verifique o número digitado.");

        cnpjInput.focus();

        return;

    }
    */

  /* =========================
       VALIDAÇÃO DE TELEFONE
    ========================= */

  if (telefone.length < 10 || telefone.length > 11) {
    alert("Digite um telefone válido.");

    telefoneInput.focus();

    return;
  }

  /* =========================
       VALIDAÇÃO DE CEP
    ========================= */

  if (cep.length !== 8) {
    alert("Digite um CEP válido.");

    cepInput.focus();

    return;
  }

  /* =========================
       VALIDAÇÃO DOS CAMPOS
    ========================= */

  if (
    !nome ||
    !cnpj ||
    !email ||
    !telefone ||
    !cep ||
    !endereco ||
    !bairro ||
    !numero
  ) {
    alert("Preencha todos os campos obrigatórios.");

    return;
  }

  /* =========================
       CONEXÃO COM SUPABASE
    ========================= */

  try {
    // Verifica se o cliente Supabase existe
    if (!window.supabaseClient) {
      alert("Erro na conexão com o banco de dados.");

      console.error("supabaseClient não encontrado.");

      return;
    }

    /* =========================
           DESABILITA O BOTÃO
        ========================= */

    const botaoCadastrar = fornecedorForm.querySelector(
      'button[type="submit"]',
    );

    if (botaoCadastrar) {
      botaoCadastrar.disabled = true;

      botaoCadastrar.textContent = "Cadastrando...";
    }

    /* =========================
           INSERT NA TABELA FORNECEDOR
        ========================= */

    const { error } = await window.supabaseClient.from("fornecedor").insert([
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
    ]);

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
           CADASTRO REALIZADO
        ========================= */

    alert("Fornecedor cadastrado com sucesso!");

    // Limpa o formulário
    fornecedorForm.reset();

    // Retorna para a página principal
    window.location.href = "estoque.html";
  } catch (erro) {
    console.error("Erro inesperado:", erro);

    alert("Ocorreu um erro inesperado durante o cadastro.");
  } finally {
    // Reativa o botão
    const botaoCadastrar = fornecedorForm.querySelector(
      'button[type="submit"]',
    );

    if (botaoCadastrar) {
      botaoCadastrar.disabled = false;

      botaoCadastrar.textContent = "Cadastrar fornecedor";
    }
  }
});
