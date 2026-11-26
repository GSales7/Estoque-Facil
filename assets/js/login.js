/* =========================
   MOSTRAR / OCULTAR SENHA
========================= */

const senhaInput = document.getElementById("senha");
const togglePassword = document.getElementById("togglePassword");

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
   LOGIN
========================= */

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const usuario = document.getElementById("usuario").value.trim();
  const senha = senhaInput.value;

  if (usuario === "" || senha === "") {
    alert("Por favor, preencha todos os campos.");
    return;
  }

  /*
        Neste momento, o login ainda não está conectado
        a um banco de dados.

        Posteriormente, aqui poderá ser feita a validação
        do usuário e da senha.
    */

  alert("Login enviado!\n\nA autenticação será implementada posteriormente.");
});

/* =========================
   CADASTRO
========================= */

const registerButton = document.getElementById("registerButton");

registerButton.addEventListener("click", function () {
  window.location.href = "/cadastro.html";
});
