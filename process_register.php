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
    $dados = $_POST;
}

$nome            = limpar($dados['nome'] ?? '');
$email           = limpar($dados['email'] ?? '');
$senha           = (string) ($dados['senha'] ?? '');
$confirmarSenha  = (string) ($dados['confirmar_senha'] ?? '');

// 1) Campos vazios --------------------------------------------------------
if ($nome === '' || $email === '' || $senha === '' || $confirmarSenha === '') {
    responder(false, 'Preencha todos os campos.');
}

// 2) Tentativa de XSS ---------------------------------------------------------
if (contemXSS($nome) || contemXSS($email) || contemXSS($senha) || contemXSS($confirmarSenha)) {
    responder(false, 'Input inválido.');
}

// 3) Nome com tamanho mínimo razoável -----------------------------------------
if (mb_strlen($nome) < 2) {
    responder(false, 'Informe um nome válido.');
}

// 4) Formato de email -----------------------------------------------------
if (!emailValido($email)) {
    responder(false, 'Informe um email válido.');
}

// 5) Senhas coincidem -------------------------------------------------------
if ($senha !== $confirmarSenha) {
    responder(false, 'As senhas não coincidem.');
}

// 6) Tamanho mínimo de senha ------------------------------------------------
if (mb_strlen($senha) < 8) {
    responder(false, 'A senha deve ter no mínimo 8 caracteres.');
}

try {
    $pdo = getPDO();

    // Verifica duplicidade de email com consulta preparada.
    $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        responder(false, 'Este email já está cadastrado.');
    }

    $hash = password_hash($senha, PASSWORD_DEFAULT);

    $insert = $pdo->prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)');
    $insert->execute([$nome, $email, $hash]);

    responder(true, 'Cadastro realizado com sucesso!', [
        'redirect' => 'login.php',
    ]);
} catch (Throwable $e) {
    error_log('Erro no cadastro: ' . $e->getMessage());
    responder(false, 'Erro inesperado. Tente novamente.');
}
