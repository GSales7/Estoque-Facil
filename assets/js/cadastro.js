/* =========================
   ELEMENTOS
========================= */

const cadastroForm = document.getElementById("cadastroForm");

const senhaInput = document.getElementById("senha");
const togglePassword = document.getElementById("togglePassword");

const telefoneInput = document.getElementById("telefone");
const cpfInput = document.getElementById("cpf");
const cepInput = document.getElementById("cep");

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

    document.getElementById("endereco").value = dados.logradouro || "";

    document.getElementById("bairro").value = dados.bairro || "";
  } catch (erro) {
    console.error("Erro ao consultar CEP:", erro);

    alert("Não foi possível consultar o CEP. Verifique sua conexão.");
  }
});

/* =========================
   VALIDAÇÃO DE CPF
========================= */

function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, "");

  if (cpf.length !== 11) {
    return false;
  }

  // Rejeita CPFs com todos os números iguais
  if (/^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  // Primeiro dígito verificador
  let soma = 0;

  for (let i = 0; i < 9; i++) {
    soma += Number(cpf[i]) * (10 - i);
  }

  let primeiroDigito = (soma * 10) % 11;

  if (primeiroDigito === 10) {
    primeiroDigito = 0;
  }

  if (primeiroDigito !== Number(cpf[9])) {
    return false;
  }

  // Segundo dígito verificador
  soma = 0;

  for (let i = 0; i < 10; i++) {
    soma += Number(cpf[i]) * (11 - i);
  }

  let segundoDigito = (soma * 10) % 11;

  if (segundoDigito === 10) {
    segundoDigito = 0;
  }

  if (segundoDigito !== Number(cpf[10])) {
    return false;
  }

  return true;
}

/* =========================
   SUBMIT DO CADASTRO
========================= */

cadastroForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // Validação do CPF
  if (!validarCPF(cpfInput.value)) {
    alert("CPF inválido. Verifique o número digitado.");

    cpfInput.focus();

    return;
  }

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

  /*
        Aqui estamos apenas simulando o cadastro.

        Posteriormente, os dados poderão ser enviados
        para um backend e armazenados em um banco de dados.
    */

  alert(
    "Cadastro realizado com sucesso!\n\n" +
      "O sistema ainda precisa ser conectado ao banco de dados.",
  );

  // Limpa o formulário
  cadastroForm.reset();
});
