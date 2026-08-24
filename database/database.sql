-- ============================================================
-- ACME Digital - Script de criação do banco de dados
-- ============================================================
-- Como importar (phpMyAdmin):
-- 1. Abra o phpMyAdmin (http://localhost/phpmyadmin)
-- 2. Clique em "Novo" no menu lateral esquerdo
-- 3. Clique na aba "Importar"
-- 4. Selecione este arquivo (database.sql)
-- 5. Clique em "Executar"
-- O script já cria o banco, a tabela e um usuário de teste.
-- ============================================================

CREATE DATABASE IF NOT EXISTS acme_digital
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE acme_digital;

DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Usuário de teste
-- Este script NÃO insere uma senha com hash fixo no SQL, porque um hash
-- bcrypt copiado "pronto" pode não bater com a senha esperada e passaria
-- a falsa impressão de estar funcionando quando não está.
--
-- Em vez disso, o próprio projeto cria o usuário de teste automaticamente
-- na primeira execução, através do arquivo seed.php (na raiz do projeto).
-- Basta acessar, uma única vez, pelo navegador:
--
--   http://localhost/ACME-Digital/seed.php
--
-- Isso irá gerar o hash com password_hash() em tempo real e inserir:
--   Email: teste@acme.com
--   Senha: Teste@123
--
-- Alternativamente, você pode simplesmente cadastrar um usuário novo
-- pela própria tela de Cadastro do sistema.
-- ============================================================
