<?php
declare(strict_types=1);
require_once __DIR__ . '/config/helpers.php';
iniciarSessaoSegura();

// Proteção de rota: sem sessão válida, redireciona para o login.
if (empty($_SESSION['usuario_id'])) {
    header('Location: login.php');
    exit;
}

$nomeExibido = escapar((string) $_SESSION['usuario_nome']);
$emailExibido = escapar((string) $_SESSION['usuario_email']);
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ACME Digital | Dashboard</title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<div class="page">
  <div class="dashboard-card" id="dashboard">
    <div class="brand">
      <span class="brand-mark">A</span>
      <h1>ACME <strong>Digital</strong></h1>
    </div>

    <h2 id="dashboard-titulo">Bem-vindo(a), <?= $nomeExibido ?>!</h2>
    <p class="subtitle">Você está autenticado com sucesso.</p>

    <div class="user-info">
      <p><strong>Nome:</strong> <span id="dashboard-nome"><?= $nomeExibido ?></span></p>
      <p><strong>Email:</strong> <span id="dashboard-email"><?= $emailExibido ?></span></p>
    </div>

    <a href="logout.php" id="btn-logout" class="btn-primary btn-logout">Sair</a>
  </div>
</div>

</body>
</html>
