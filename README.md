# ACME Digital — Login e Cadastro Seguros

Exercício acadêmico de fixação e aprofundamento: telas de **Login** e
**Cadastro** desenvolvidas com foco em **segurança web** (proteção contra
XSS e SQL Injection, senhas com hash, validação de formulário, sessões
seguras) e cobertas por uma suíte de **testes automatizados com
Selenium**.

---

## 1. Objetivo

Corrigir, na prática, os problemas de segurança e usabilidade hipotéticos
encontrados no portal da ACME Digital:

- Campos que aceitavam entradas vazias.
- Ausência de proteção contra XSS.
- Ausência de proteção contra SQL Injection.
- Uso de `alert()` nativo (ou nenhum feedback) para o usuário.
- Falta de feedback visual profissional.
- Possibilidade de acesso com credenciais inválidas.

E validar, com testes automatizados, que essas correções realmente
funcionam.

---

## 2. Tecnologias utilizadas

| Camada          | Tecnologia                              |
|-----------------|------------------------------------------|
| Backend         | PHP 8+ (sem framework)                   |
| Banco de dados  | MySQL (via PDO)                          |
| Frontend        | HTML5, CSS3, JavaScript (vanilla)        |
| Mensagens       | SweetAlert2                              |
| Testes          | Selenium WebDriver (Node.js) + Chrome    |
| Ambiente local  | XAMPP (Apache + MySQL + PHP)             |

---

## 3. Estrutura de pastas

```text
ACME-Digital/
│
├── index.php                 # Redireciona para login.php
├── login.php                 # Tela de login
├── cadastro.php               # Tela de cadastro
├── process_login.php          # Processa o login (backend)
├── process_register.php       # Processa o cadastro (backend)
├── dashboard.php               # Área protegida (requer login)
├── logout.php                  # Encerra a sessão
├── seed.php                    # Cria o usuário de teste (rodar 1x)
│
├── config/
│   ├── database.php            # Conexão PDO
│   └── helpers.php             # Funções de validação/segurança
│
├── assets/
│   ├── css/
│   │   └── style.css           # Visual moderno e responsivo
│   ├── js/
│   │   └── script.js           # Validação + fetch + SweetAlert2
│   └── screenshots/             # Screenshots gerados pelos testes
│
├── tests/
│   └── testeAutomatizado.js    # Suíte Selenium (20 testes)
│
├── database/
│   └── database.sql            # Script de criação do banco
│
├── relatorio.json               # Relatório gerado pelos testes
├── package.json
└── README.md
```

---

## 4. Requisitos

- **XAMPP** (Apache + MySQL + PHP 8+)
- **Node.js** (para rodar os testes Selenium)
- **Google Chrome** instalado

---

## 5. Como instalar o PHP

O PHP já vem embutido no XAMPP, então basta instalar o XAMPP (passo 11).
Se quiser instalar o PHP separadamente:

- **Windows:** baixe em [windows.php.net/download](https://windows.php.net/download/) e adicione ao PATH.
- **Linux (Ubuntu/Debian):** `sudo apt install php`
- **macOS:** `brew install php`

---

## 6. Como instalar o MySQL

Também já vem embutido no XAMPP. Separadamente:

- **Windows/macOS:** baixe em [dev.mysql.com/downloads](https://dev.mysql.com/downloads/)
- **Linux:** `sudo apt install mysql-server`

---

## 7. Como instalar o Node.js

Baixe o instalador em [nodejs.org](https://nodejs.org/) (versão LTS) e
siga o assistente. Para conferir se instalou corretamente:

```bash
node -v
npm -v
```

---

## 8. Como colocar o projeto no XAMPP

1. Localize a pasta `htdocs` da sua instalação do XAMPP:
   - Windows: `C:\xampp\htdocs`
   - Linux: `/opt/lampp/htdocs`
   - macOS: `/Applications/XAMPP/htdocs`
2. Copie a pasta inteira `ACME-Digital` para dentro de `htdocs`.
   O caminho final deve ficar, por exemplo:
   `C:\xampp\htdocs\ACME-Digital`

---

## 9. Como iniciar Apache e MySQL

1. Abra o **XAMPP Control Panel**.
2. Clique em **Start** ao lado de **Apache**.
3. Clique em **Start** ao lado de **MySQL**.
4. Confirme que ambos ficaram com fundo verde ("Running").

---

## 10. Como importar o banco de dados

1. Acesse `http://localhost/phpmyadmin` no navegador.
2. Clique em **Novo** no menu lateral esquerdo.
3. Vá até a aba **Importar**.
4. Clique em **Escolher arquivo** e selecione `database/database.sql`.
5. Clique em **Executar**.

Isso criará o banco `acme_digital` e a tabela `usuarios`.

### Criando o usuário de teste

Como uma senha "hasheada" fixa no SQL pode não bater com a versão do PHP
do seu ambiente, o usuário de teste é criado em tempo real. Acesse, uma
única vez, no navegador:

```text
http://localhost/ACME-Digital/seed.php
```

Isso cria o usuário:

- **Email:** `teste@acme.com`
- **Senha:** `Teste@123`

Você também pode simplesmente se cadastrar pela tela de Cadastro do
sistema.

---

## 11. Onde configurar usuário, senha e banco

Edite o arquivo `config/database.php`:

```php
const DB_HOST = "127.0.0.1";
const DB_NAME = "acme_digital";
const DB_USER = "root";
const DB_PASS = "";
```

Por padrão, o XAMPP usa usuário `root` e senha vazia — normalmente não é
necessário alterar nada.

---

## 12. Como acessar o projeto

Com o Apache e o MySQL rodando, acesse:

```text
http://localhost/ACME-Digital/login.php
```

ou apenas:

```text
http://localhost/ACME-Digital/
```

(o `index.php` redireciona automaticamente para o login).

---

## 13. Como instalar as dependências do Selenium

Dentro da pasta do projeto, rode:

```bash
npm install
```

Isso instala o `selenium-webdriver` (declarado no `package.json`). Ele já
inclui o gerenciamento automático do driver do Chrome nas versões mais
recentes; se o teste reclamar que não encontra o `chromedriver`, instale
também:

```bash
npm install chromedriver
```

---

## 14. Como executar os testes

Com o projeto no ar (Apache + MySQL ligados e o `seed.php` já executado
pelo menos uma vez), rode:

```bash
node tests/testeAutomatizado.js
```

ou, usando o script configurado no `package.json`:

```bash
npm test
```

Uma janela do Chrome vai abrir sozinha e executar os 20 casos de teste
automaticamente. Ao final, o terminal mostra um resumo:

```text
====================================
RESULTADO DOS TESTES
====================================

PASS - Login correto
PASS - Senha incorreta
PASS - Email inexistente
...

Total: 20
Passaram: 20
Falharam: 0
====================================
```

> **Se o projeto estiver em outro endereço/porta**, altere a constante
> `BASE_URL` no topo do arquivo `tests/testeAutomatizado.js`.

---

## 15. Onde ficam os screenshots

Todos os testes tiram um screenshot da tela no momento da verificação,
salvo em:

```text
assets/screenshots/
```

com nomes numerados e descritivos, por exemplo:

```text
01_login_correto.png
02_senha_incorreta.png
07_login_xss.png
08_login_sql_injection.png
```

---

## 16. Onde fica o relatório

O relatório completo (formato JSON) é gerado automaticamente em:

```text
relatorio.json
```

Contendo, para cada teste: nome, status (PASS/FAIL), mensagem observada,
nome do arquivo de screenshot e duração em milissegundos.

---

## 17. Como interpretar PASS e FAIL

- **PASS**: o comportamento esperado pelo requisito de segurança/negócio
  foi observado (ex.: mensagem correta exibida, redirecionamento correto,
  acesso negado quando deveria ser negado).
- **FAIL**: o comportamento esperado **não** ocorreu — pode indicar uma
  regressão de segurança, uma mudança de texto/mensagem no sistema, ou um
  problema de ambiente (ex.: `BASE_URL` incorreta, banco não importado,
  `seed.php` não executado).

Se um teste falhar, o campo `mensagem` no `relatorio.json` (e o
screenshot correspondente) ajudam a diagnosticar o que aconteceu.

---

## 18. Mecanismos de segurança implementados

- **SQL Injection:** todas as consultas usam **PDO com prepared
  statements** (`$stmt->prepare(...)->execute([...])`), com
  `PDO::ATTR_EMULATE_PREPARES` desativado. Nenhum dado do usuário é
  concatenado diretamente em uma string SQL.
- **XSS:**
  - Toda entrada de texto é verificada contra padrões suspeitos
    (`<script>`, atributos `on*=`, `javascript:`, tags HTML genéricas,
    etc.) tanto no frontend (feedback imediato) quanto no **backend**
    (`config/helpers.php::contemXSS()` — a validação que realmente importa).
  - Todo dado do usuário exibido em HTML passa por `htmlspecialchars()`
    (função `escapar()`), como no nome exibido no dashboard.
- **Senhas:** nunca armazenadas em texto puro. Usa-se `password_hash()`
  no cadastro e `password_verify()` no login.
- **Sessões:** cookie de sessão com `HttpOnly` e `SameSite=Strict`;
  `session_regenerate_id(true)` após login bem-sucedido (evita session
  fixation); `dashboard.php` verifica a sessão em toda requisição e
  redireciona para `login.php` se não houver usuário autenticado;
  `logout.php` limpa as variáveis de sessão, remove o cookie e destrói a
  sessão no servidor.
- **Validação de campos vazios:** feita tanto no JavaScript (UX) quanto
  no PHP (obrigatória e definitiva).
- **Mensagens genéricas em login:** "Credenciais inválidas." é usada
  tanto para senha incorreta quanto para email inexistente, para não
  revelar quais emails estão cadastrados no sistema.

---

## 19. Casos de teste realizados

Ver seção "Explicação dos testes" na resposta completa do exercício —
resumidamente, os 20 testes cobrem: login correto, senha incorreta, email
inexistente, campos vazios (isolados e combinados), XSS, SQL Injection,
acesso direto ao dashboard sem sessão, logout, cadastro correto, todos os
campos obrigatórios do cadastro vazios, senhas diferentes, email
inválido, email duplicado, XSS no cadastro e SQL Injection no cadastro.

---

## 20. Observações finais

- Este projeto tem fins **acadêmicos**. Para um ambiente de produção
  real, recomenda-se adicionar, entre outros: HTTPS obrigatório,
  rate-limiting/captcha contra força bruta, política de senha mais
  rígida, tokens CSRF nos formulários e logging estruturado de eventos de
  segurança.
- O arquivo `seed.php` pode ser removido após o primeiro uso, já que sua
  única função é popular o usuário de teste.
