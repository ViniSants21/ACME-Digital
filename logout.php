<?php
declare(strict_types=1);
require_once __DIR__ . '/config/helpers.php';
iniciarSessaoSegura();

// Limpa todas as variáveis de sessão.
$_SESSION = [];

// Remove o cookie de sessão do navegador.
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

// Destroi a sessão no servidor.
session_destroy();

header('Location: login.php');
exit;
