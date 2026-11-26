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
   LOGIN - CONSULTA DIRETA
   NA TABELA usuario
========================= */

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {
  // Impede o recarregamento da página
  event.preventDefault();

  // Obtém os valores digitados
  const usuario = document.getElementById("usuario").value.trim();
  const senha = senhaInput.value;

  // Verifica se os campos estão preenchidos
  if (usuario === "" || senha === "") {
    alert("Por favor, preencha todos os campos.");

    return;
  }

  try {
    // Consulta diretamente a tabela usuario
    const { data, error } = await window.supabaseClient
      .from("usuario")
      .select("id, login, nome, email, perfil")
      .eq("login", usuario)
      .eq("senha", senha)
      .maybeSingle();

    // Verifica se ocorreu algum erro na consulta
    if (error) {
      console.error("Erro na consulta:", error);

      alert("Erro ao consultar o banco de dados.");

      return;
    }

    // Verifica se encontrou um usuário
    if (data) {
      // Guarda os dados do usuário logado
      sessionStorage.setItem("usuarioLogado", JSON.stringify(data));

      alert("Login realizado com sucesso!");

      // Redireciona para a página principal
      window.location.href = "estoque.html";
    } else {
      // Caso login ou senha não correspondam
      alert("Login ou senha incorretos.");
    }
  } catch (erro) {
    // Trata erros inesperados
    console.error("Erro inesperado no login:", erro);

    alert("Não foi possível realizar o login. Tente novamente.");
  }
});

/* =========================
   CADASTRO
========================= */

const registerButton = document.getElementById("registerButton");

registerButton.addEventListener("click", function () {
  window.location.href = "cadastro.html";
});

/* =========================================================
   MÉTODO ALTERNATIVO - SUPABASE AUTH

   Mantido como comentário para estudo e comparação.

   Este método utiliza o sistema de autenticação nativo
   do Supabase, em vez de consultar a tabela usuario.

========================================================= */

/*

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const senha = senhaInput.value;

    if (usuario === "" || senha === "") {

        alert("Por favor, preencha todos os campos.");

        return;

    }

    // Supabase Auth utiliza e-mail e senha
    if (!usuario.includes("@")) {

        alert("Por favor, informe seu e-mail.");

        return;

    }

    try {

        const { data, error } =
            await window.supabaseClient.auth.signInWithPassword({

                email: usuario,
                password: senha

            });

        if (error) {

            console.error("Erro na autenticação:", error);

            alert("E-mail ou senha incorretos.");

            return;

        }

        if (data.user) {

            alert("Login realizado com sucesso!");

            window.location.href = "estoque.html";

        }

    } catch (erro) {

        console.error("Erro inesperado no login:", erro);

        alert("Não foi possível realizar o login. Tente novamente.");

    }

});

*/
