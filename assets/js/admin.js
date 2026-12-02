/* =========================================================
   ESTOQUE FÁCIL - PAINEL ADMINISTRATIVO
========================================================= */

/* ELEMENTOS */

const userInfo = document.getElementById("userInfo");

const logoutButton = document.getElementById("logoutButton");

/* =========================================================
   RECUPERAR USUÁRIO LOGADO
========================================================= */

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

/* =========================================================
   VERIFICAR PERMISSÃO DE ADMINISTRADOR
========================================================= */

function verificarAdministrador() {
  const usuarioLogado = obterUsuarioLogado();

  /* VERIFICAR SE ESTÁ LOGADO */

  if (!usuarioLogado) {
    window.location.href = "login.html";

    return false;
  }

  /* IDENTIFICAR PERFIL */

  const perfil = String(usuarioLogado.perfil || "")
    .trim()
    .toLowerCase();

  /* ACEITAR OS PERFIS DE ADMINISTRADOR */

  const perfisAdministradores = ["adm", "admin", "administrador"];

  const ehAdministrador = perfisAdministradores.includes(perfil);

  /* BLOQUEAR ACESSO SE NÃO FOR ADMINISTRADOR */

  if (!ehAdministrador) {
    alert("Acesso negado! Você não possui permissão de administrador.");

    window.location.href = "index.html";

    return false;
  }

  /* IDENTIFICAR ADMINISTRADOR NO CABEÇALHO */

  userInfo.textContent = "Olá, " + usuarioLogado.nome;

  return true;
}

/* =========================================================
   SAIR DA CONTA
========================================================= */

logoutButton.addEventListener("click", function () {
  const confirmar = confirm("Deseja realmente sair da sua conta?");

  if (!confirmar) {
    return;
  }

  sessionStorage.removeItem("usuarioLogado");

  window.location.href = "index.html";
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

verificarAdministrador();
