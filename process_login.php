<?php
declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/helpers.php';

iniciarSessaoSegura();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    responder(false, 'Método não permitido.');
}

$dadosBrutos = file_get_contents('php://input');
$dados = json_decode($dadosBrutos, true);

if (!is_array($dados)) {
    // fallback para envio via formulário tradicional (application/x-www-form-urlencoded)
    $dados = $_POST;
}

$email = limpar($dados['email'] ?? '');
$senha = (string) ($dados['senha'] ?? '');

// 1) Campos vazios --------------------------------------------------------
if ($email === '' || $senha === '') {
    responder(false, 'Preencha todos os campos.');
}

// 2) Tentativa de XSS -------------------------------------------------------
if (contemXSS($email) || contemXSS($senha)) {
    responder(false, 'Input inválido.');
}

// 3) Formato de email --------------------------------------------------------
if (!emailValido($email)) {
    responder(false, 'Credenciais inválidas.');
}

try {
    $pdo = getPDO();

    // Consulta preparada com PDO - imune a SQL Injection.
    $stmt = $pdo->prepare('SELECT id, nome, email, senha FROM usuarios WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $usuario = $stmt->fetch();

    // Mensagem genérica proposital: não revela se o email existe ou não.
    if (!$usuario || !password_verify($senha, $usuario['senha'])) {
        responder(false, 'Credenciais inválidas.');
    }

    // Login válido: regenera o ID de sessão (evita session fixation)
    // e armazena apenas os dados necessários.
    session_regenerate_id(true);
    $_SESSION['usuario_id']    = (int) $usuario['id'];
    $_SESSION['usuario_nome']  = $usuario['nome'];
    $_SESSION['usuario_email'] = $usuario['email'];

    responder(true, 'Login realizado com sucesso!', [
        'redirect' => 'dashboard.php',
    ]);
} catch (Throwable $e) {
    error_log('Erro no login: ' . $e->getMessage());
    responder(false, 'Erro inesperado. Tente novamente.');
}
