<?php
declare(strict_types=1);
require_once __DIR__ . '/config/helpers.php';
iniciarSessaoSegura();

// Se já estiver logado, vai direto pro dashboard.
if (!empty($_SESSION['usuario_id'])) {
    header('Location: dashboard.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ACME Digital | Login</title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<div class="page">
  <div class="auth-card">
    <div class="brand">
      <span class="brand-mark">A</span>
      <h1>ACME <strong>Digital</strong></h1>
    </div>

    <p class="subtitle">Acesse sua conta para continuar</p>

    <form id="form-login" novalidate>
      <div class="field">
        <label for="email">Email</label>
        <input type="email" id="email" name="email" placeholder="seu@email.com" autocomplete="username">
      </div>

      <div class="field">
        <label for="senha">Senha</label>
        <input type="password" id="senha" name="senha" placeholder="••••••••" autocomplete="current-password">
      </div>

      <button type="submit" id="btn-login" class="btn-primary">Entrar</button>

      <p id="mensagem" class="mensagem" aria-live="polite"></p>
    </form>

    <p class="switch-link">
      Ainda não tem conta? <a href="cadastro.php">Cadastre-se</a>
    </p>
  </div>
</div>

<script src="assets/js/sweetalert2.min.js"></script>
<script src="assets/js/script.js"></script>
</body>
</html>
