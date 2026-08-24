<?php
declare(strict_types=1);
require_once __DIR__ . '/config/helpers.php';
iniciarSessaoSegura();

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
<title>ACME Digital | Cadastro</title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<div class="page">
  <div class="auth-card">
    <div class="brand">
      <span class="brand-mark">A</span>
      <h1>ACME <strong>Digital</strong></h1>
    </div>

    <p class="subtitle">Crie sua conta gratuitamente</p>

    <form id="form-cadastro" novalidate>
      <div class="field">
        <label for="nome">Nome</label>
        <input type="text" id="nome" name="nome" placeholder="Seu nome completo" autocomplete="name">
      </div>

      <div class="field">
        <label for="email">Email</label>
        <input type="email" id="email" name="email" placeholder="seu@email.com" autocomplete="email">
      </div>

      <div class="field">
        <label for="senha">Senha</label>
        <input type="password" id="senha" name="senha" placeholder="Mínimo 8 caracteres" autocomplete="new-password">
      </div>

      <div class="field">
        <label for="confirmar_senha">Confirmar senha</label>
        <input type="password" id="confirmar_senha" name="confirmar_senha" placeholder="Repita a senha" autocomplete="new-password">
      </div>

      <button type="submit" id="btn-cadastro" class="btn-primary">Cadastrar</button>

      <p id="mensagem" class="mensagem" aria-live="polite"></p>
    </form>

    <p class="switch-link">
      Já tem conta? <a href="login.php">Entrar</a>
    </p>
  </div>
</div>

<script src="assets/js/sweetalert2.min.js"></script>
<script src="assets/js/script.js"></script>
</body>
</html>
