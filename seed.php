<?php
/**
 * ACME Digital - Seed do usuário de teste
 *
 * Acesse este arquivo UMA VEZ pelo navegador para criar o usuário de teste
 * com senha corretamente "hasheada" pelo PHP em tempo real:
 *
 *   http://localhost/ACME-Digital/seed.php
 *
 * Email: teste@acme.com
 * Senha: Teste@123
 *
 * Pode apagar este arquivo depois de usar (não é necessário em produção).
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';

$pdo = getPDO();

$email = 'teste@acme.com';
$senha = 'Teste@123';
$nome  = 'Usuario Teste';

$stmt = $pdo->prepare("SELECT id FROM usuarios WHERE email = ?");
$stmt->execute([$email]);

if ($stmt->fetch()) {
    echo "O usuário de teste já existe. Nada a fazer. <br>";
    echo "Email: <b>{$email}</b> | Senha: <b>{$senha}</b>";
    exit;
}

$hash = password_hash($senha, PASSWORD_DEFAULT);

$insert = $pdo->prepare("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)");
$insert->execute([$nome, $email, $hash]);

echo "Usuário de teste criado com sucesso! <br>";
echo "Email: <b>{$email}</b> | Senha: <b>{$senha}</b>";
