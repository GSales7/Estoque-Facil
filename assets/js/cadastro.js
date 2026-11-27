/* =========================
   ELEMENTOS
========================= */

const cadastroForm = document.getElementById("cadastroForm");

const senhaInput = document.getElementById("senha");
const togglePassword = document.getElementById("togglePassword");

const telefoneInput = document.getElementById("telefone");
const cpfInput = document.getElementById("cpf");
const cepInput = document.getElementById("cep");

const nomeInput = document.getElementById("nome");
const loginInput = document.getElementById("login");
const emailInput = document.getElementById("email");

const enderecoInput = document.getElementById("endereco");
const bairroInput = document.getElementById("bairro");
const numeroInput = document.getElementById("numero");

/* =========================
   MOSTRAR / OCULTAR SENHA
========================= */

togglePassword.addEventListener("click", function () {
  if (senhaInput.type === "password") {
    senhaInput.type = "text";

    togglePassword.textContent = "🙈";

    togglePassword.setAttribute("aria-label", "Ocultar senha");
  } else {
    senhaInput.type = "password";

    togglePassword.textContent = "👁";

    togglePassword.setAttribute("aria-label", "Mostrar senha");
  }
});

/* =========================
   MÁSCARA DE TELEFONE
========================= */

telefoneInput.addEventListener("input", function () {
  let valor = telefoneInput.value.replace(/\D/g, "");

  if (valor.length > 11) {
    valor = valor.substring(0, 11);
  }

  if (valor.length <= 10) {
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  } else {
    valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

    valor = valor.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  }

  telefoneInput.value = valor;
});

/* =========================
   MÁSCARA DE CPF
========================= */

cpfInput.addEventListener("input", function () {
  let valor = cpfInput.value.replace(/\D/g, "");

  if (valor.length > 11) {
    valor = valor.substring(0, 11);
  }

  valor = valor.replace(/(\d{3})(\d)/, "$1.$2");

  valor = valor.replace(/(\d{3})(\d)/, "$1.$2");

  valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

  cpfInput.value = valor;
});

/* =========================
   MÁSCARA DE CEP
========================= */

cepInput.addEventListener("input", function () {
  let valor = cepInput.value.replace(/\D/g, "");

  if (valor.length > 8) {
    valor = valor.substring(0, 8);
  }

  valor = valor.replace(/^(\d{5})(\d)/, "$1-$2");

  cepInput.value = valor;
});

/* =========================
   BUSCA DE CEP - VIACEP
========================= */

cepInput.addEventListener("blur", async function () {
  const cep = cepInput.value.replace(/\D/g, "");

  if (cep.length !== 8) {
    return;
  }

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

    alert("Não foi possível consultar o CEP. Verifique sua conexão.");
  }
});

/* =========================
   VALIDAÇÃO DE CPF
========================= */

// function validarCPF(cpf) {
//   cpf = cpf.replace(/\D/g, "");

//   if (cpf.length !== 11) {
//     return false;
//   }

//   // Rejeita CPFs com todos os números iguais
//   if (/^(\d)\1{10}$/.test(cpf)) {
//     return false;
//   }

//   // Primeiro dígito verificador
//   let soma = 0;

//   for (let i = 0; i < 9; i++) {
//     soma += Number(cpf[i]) * (10 - i);
//   }

//   let primeiroDigito = (soma * 10) % 11;

//   if (primeiroDigito === 10) {
//     primeiroDigito = 0;
//   }

//   if (primeiroDigito !== Number(cpf[9])) {
//     return false;
//   }

//   // Segundo dígito verificador
//   soma = 0;

//   for (let i = 0; i < 10; i++) {
//     soma += Number(cpf[i]) * (11 - i);
//   }

//   let segundoDigito = (soma * 10) % 11;

//   if (segundoDigito === 10) {
//     segundoDigito = 0;
//   }

//   if (segundoDigito !== Number(cpf[10])) {
//     return false;
//   }

//   return true;
// }

/* =========================
   SUBMIT DO CADASTRO
========================= */

cadastroForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  /* =========================
     VALIDAÇÕES
  ========================= */

  // Validação do CPF
  // if (!validarCPF(cpfInput.value)) {
  //   alert("CPF inválido. Verifique o número digitado.");

  //   cpfInput.focus();

  //   return;
  // }

  // Validação de telefone
  const telefone = telefoneInput.value.replace(/\D/g, "");

  if (telefone.length < 10 || telefone.length > 11) {
    alert("Digite um telefone válido.");

    telefoneInput.focus();

    return;
  }

  // Validação de CEP
  const cep = cepInput.value.replace(/\D/g, "");

  if (cep.length !== 8) {
    alert("Digite um CEP válido.");

    cepInput.focus();

    return;
  }

  // Validação de senha
  if (senhaInput.value.length < 6) {
    alert("A senha deve possuir pelo menos 6 caracteres.");

    senhaInput.focus();

    return;
  }

  /* =========================
     CAPTURA DOS DADOS
  ========================= */

  const nome = nomeInput.value.trim();
  const login = loginInput.value.trim();
  const senha = senhaInput.value;
  const email = emailInput.value.trim();

  const cpf = cpfInput.value.replace(/\D/g, "");
  const cepLimpo = cepInput.value.replace(/\D/g, "");

  const telefoneLimpo = telefoneInput.value.trim();

  const endereco = enderecoInput.value.trim();
  const bairro = bairroInput.value.trim();
  const numero = numeroInput.value.trim();

  // Verifica campos obrigatórios
  if (
    !nome ||
    !login ||
    !senha ||
    !email ||
    !cpf ||
    !cepLimpo ||
    !telefoneLimpo ||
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
    // Verifica se o Supabase está conectado
    if (!window.supabaseClient) {
      alert("Erro na conexão com o banco de dados.");

      console.error("supabaseClient não encontrado.");

      return;
    }

    // Evita múltiplos envios
    const botaoCadastrar = cadastroForm.querySelector('button[type="submit"]');

    if (botaoCadastrar) {
      botaoCadastrar.disabled = true;
      botaoCadastrar.textContent = "Cadastrando...";
    }

    /* =========================
       INSERT NA TABELA USUARIO
    ========================= */

    const { data, error } = await window.supabaseClient.from("usuario").insert([
      {
        nome: nome,
        login: login,
        senha: senha,
        email: email,
        fone: telefoneLimpo,
        cpf: cpf,
        cep: cepLimpo,
        endereco: endereco,
        bairro: bairro,
        numero: numero,
        perfil: "usuario",
      },
    ]);

    /* =========================
       TRATAMENTO DE ERRO
    ========================= */

    if (error) {
      console.error("Erro ao cadastrar usuário:", error);

      alert(
        "Não foi possível realizar o cadastro.\n\n" + "Erro: " + error.message,
      );

      return;
    }

    /* =========================
       CADASTRO REALIZADO
    ========================= */

    console.log("Usuário cadastrado:", data);

    alert("Cadastro realizado com sucesso!");

    // Limpa o formulário
    cadastroForm.reset();

    // Volta para a página de login
    window.location.href = "index.html";
  } catch (erro) {
    console.error("Erro inesperado:", erro);

    alert("Ocorreu um erro inesperado durante o cadastro.");
  } finally {
    // Reativa o botão
    const botaoCadastrar = cadastroForm.querySelector('button[type="submit"]');

    if (botaoCadastrar) {
      botaoCadastrar.disabled = false;
      botaoCadastrar.textContent = "Cadastrar";
    }
  }
});
