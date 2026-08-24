<?php
/**
 * ACME Digital - Conexão com o banco de dados (PDO)
 *
 * Ajuste as constantes abaixo conforme o seu ambiente local (XAMPP).
 * Por padrão, o XAMPP usa usuário "root" e senha vazia.
 */

declare(strict_types=1);

const DB_HOST = "127.0.0.1";
const DB_NAME = "acme_digital";
const DB_USER = "root";
const DB_PASS = "";
const DB_CHARSET = "utf8mb4";

/**
 * Retorna uma conexão PDO configurada de forma segura.
 * - ERRMODE_EXCEPTION: qualquer erro de SQL lança exceção (nunca falha silenciosa)
 * - FETCH_ASSOC: resultados como array associativo
 * - EMULATE_PREPARES = false: usa prepared statements REAIS do driver MySQL,
 *   reforçando a proteção contra SQL Injection.
 */
function getPDO(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        // Nunca exponha detalhes internos da exceção ao usuário final.
        error_log("Erro de conexao com o banco: " . $e->getMessage());
        http_response_code(500);
        die("Erro interno. Tente novamente mais tarde.");
    }

    return $pdo;
}
