<?php
/**
 * ACME Digital - Funções auxiliares de validação e segurança.
 */

declare(strict_types=1);

/**
 * Detecta padrões claros de tentativa de XSS (tags/script/eventos inline).
 * Usada tanto no login quanto no cadastro para qualquer campo de texto.
 * Não é a única defesa (o escape com htmlspecialchars() na saída é o que
 * realmente impede a execução), mas permite recusar a entrada de forma
 * explícita e dar uma mensagem clara ao usuário.
 */
function contemXSS(string $valor): bool
{
    $padroes = [
        '/<\s*script/i',
        '/<\s*\/\s*script/i',
        '/on\w+\s*=/i',          // onerror=, onload=, onclick=...
        '/javascript\s*:/i',
        '/<\s*iframe/i',
        '/<\s*img[^>]+onerror/i',
        '/<\s*svg/i',
        '/document\.cookie/i',
        '/<\s*[a-z]+[^>]*>/i',   // qualquer tag HTML genérica
    ];

    foreach ($padroes as $padrao) {
        if (preg_match($padrao, $valor) === 1) {
            return true;
        }
    }

    return false;
}

/**
 * Sanitiza uma string para exibição segura em HTML (defesa em profundidade).
 * Sempre que um dado fornecido pelo usuário for exibido em uma página,
 * ele deve passar por aqui.
 */
function escapar(string $valor): string
{
    return htmlspecialchars($valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Remove espaços das extremidades e garante string.
 */
function limpar(?string $valor): string
{
    return trim((string) $valor);
}

/**
 * Valida formato de e-mail.
 */
function emailValido(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/**
 * Envia uma resposta JSON padronizada e encerra a execução.
 */
function responder(bool $sucesso, string $mensagem, array $extra = []): void
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array_merge([
        'sucesso'  => $sucesso,
        'mensagem' => $mensagem,
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Inicia a sessão de forma segura (cookie HttpOnly, SameSite estrito).
 * Deve ser chamada no início de qualquer página que use sessão.
 */
function iniciarSessaoSegura(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}
