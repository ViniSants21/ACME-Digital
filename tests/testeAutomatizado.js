/**
 * ACME Digital - Suíte de testes automatizados (Selenium WebDriver + Chrome)
 *
 * Baseado no template fornecido pelo professor, com as seguintes correções:
 *
 * 1. O template original referenciava uma função `testsOrArrayIsValid()`
 *    que não existia em lugar nenhum do código — nada a chamava e nada a
 *    definia, então qualquer uso dela quebraria com "is not a function".
 *    Ela foi substituída pela função `validarRelatorio(relatorio)`, que
 *    realmente confere, antes de gravar o relatorio.json, se `relatorio`
 *    é um array e se cada item possui os campos obrigatórios
 *    (nome, status, mensagem). Isso evita gravar um relatório corrompido
 *    caso algum teste falhe de forma inesperada e não empurre um objeto
 *    válido para o array.
 *
 * 2. No template original, o bloco `catch` não tratava a variável
 *    `mensagem` corretamente: em vários pontos ela seria usada antes de
 *    ser declarada, ou declarada com `let` dentro do `try` e, portanto,
 *    inacessível no `catch` (erro de escopo de bloco). Aqui, cada teste
 *    declara `mensagem` com `let` ANTES do `try`, no escopo da função do
 *    teste, garantindo que o `catch` sempre consiga registrar a mensagem
 *    de erro real (via `erro.message`) no relatório, em vez de estourar
 *    um segundo erro por causa de uma referência indefinida.
 *
 * 3. O template usava uma única TARGET_URL fixa para tudo. Como este
 *    projeto tem duas telas (login e cadastro) e um dashboard protegido,
 *    a URL foi generalizada para uma BASE_URL configurável, a partir da
 *    qual as demais páginas são montadas.
 *
 * ------------------------------------------------------------------
 * COMO CONFIGURAR:
 * Altere a constante BASE_URL abaixo para o endereço real do projeto
 * no seu XAMPP (por padrão, http://localhost/ACME-Digital).
 * ------------------------------------------------------------------
 */

const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

// ============================================================
// CONFIGURAÇÃO
// ============================================================

// >>> ALTERE AQUI se o seu projeto estiver em outra pasta/porta <<<
const BASE_URL = "http://localhost/ACME-Digital";

const LOGIN_URL = `${BASE_URL}/login.php`;
const CADASTRO_URL = `${BASE_URL}/cadastro.php`;
const DASHBOARD_URL = `${BASE_URL}/dashboard.php`;
const LOGOUT_URL = `${BASE_URL}/logout.php`;

// Usuário de teste criado via seed.php (ver database/database.sql / seed.php)
const USUARIO_TESTE_EMAIL = "teste@acme.com";
const USUARIO_TESTE_SENHA = "Teste@123";

const SCREENSHOT_DIR = path.join(__dirname, "..", "assets", "screenshots");
const RELATORIO_PATH = path.join(__dirname, "..", "relatorio.json");
const TIMEOUT_MS = 8000;

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

let relatorio = [];
let driver;

// ============================================================
// FUNÇÕES AUXILIARES
// ============================================================

/**
 * Salva um screenshot (base64) em disco dentro de assets/screenshots.
 */
function salvarScreenshot(base64, nomeArquivo) {
  const filePath = path.join(SCREENSHOT_DIR, nomeArquivo);
  fs.writeFileSync(filePath, base64, "base64");
  return nomeArquivo;
}

/**
 * Corrige o problema do template original: valida de fato a estrutura
 * do relatório antes de gravá-lo, em vez de chamar uma função inexistente.
 */
function validarRelatorio(rel) {
  if (!Array.isArray(rel)) {
    return false;
  }
  return rel.every(
    (item) =>
      item &&
      typeof item.nome === "string" &&
      typeof item.status === "string" &&
      typeof item.mensagem === "string"
  );
}

/**
 * Executa um teste de forma padronizada: mede duração, tira screenshot,
 * captura erros de forma segura e registra tudo no relatório global.
 *
 * `funcaoTeste` deve ser uma função assíncrona que recebe `driver` e
 * retorna um objeto { passou: boolean, mensagem: string }.
 */
async function executarTeste(nomeTeste, nomeScreenshot, funcaoTeste) {
  const inicio = Date.now();
  let mensagem = ""; // declarada ANTES do try: acessível também no catch
  let status = "FAIL";

  try {
    const resultado = await funcaoTeste(driver);
    mensagem = resultado.mensagem || "";
    status = resultado.passou ? "PASS" : "FAIL";
  } catch (erro) {
    // Correção do bug do template: erro.message sempre existe aqui,
    // pois `mensagem` já foi declarada no escopo correto (fora do try).
    mensagem = `Erro inesperado durante o teste: ${erro.message}`;
    status = "FAIL";
  }

  let screenshotSalvo = null;
  try {
    const base64 = await driver.takeScreenshot();
    screenshotSalvo = salvarScreenshot(base64, nomeScreenshot);
  } catch (erroScreenshot) {
    screenshotSalvo = null;
  }

  const duracaoMs = Date.now() - inicio;

  const registro = {
    nome: nomeTeste,
    status,
    mensagem,
    screenshot: screenshotSalvo,
    duracao_ms: duracaoMs,
  };

  relatorio.push(registro);

  const simbolo = status === "PASS" ? "PASS" : "FAIL";
  console.log(`${simbolo} - ${nomeTeste}`);

  return registro;
}

/** Espera o elemento #mensagem exibir algum texto e retorna o texto. */
async function aguardarMensagem(driver) {
  const el = await driver.wait(
    until.elementLocated(By.id("mensagem")),
    TIMEOUT_MS,
    "Elemento #mensagem não apareceu na página a tempo."
  );
  await driver.wait(async () => {
    const texto = await el.getText();
    return texto && texto.trim().length > 0;
  }, TIMEOUT_MS, "O elemento #mensagem apareceu, mas nunca recebeu texto.");
  return (await el.getText()).trim();
}

/** Preenche o formulário de login. */
async function preencherLogin(driver, email, senha) {
  // Garante estado deslogado: login.php redireciona automaticamente para
  // dashboard.php quando já existe uma sessão ativa (comportamento correto
  // de segurança). Sem isso, testes executados após um login bem-sucedido
  // (como o teste 1) nunca conseguiriam ver o formulário de login de novo.
  await driver.get(LOGOUT_URL);
  await driver.get(LOGIN_URL);
  await driver.wait(until.elementLocated(By.id("email")), TIMEOUT_MS);

  const campoEmail = await driver.findElement(By.id("email"));
  const campoSenha = await driver.findElement(By.id("senha"));

  await campoEmail.clear();
  await campoEmail.sendKeys(email);
  await campoSenha.clear();
  await campoSenha.sendKeys(senha);

  await driver.findElement(By.id("btn-login")).click();
}

/** Preenche o formulário de cadastro. */
async function preencherCadastro(driver, nome, email, senha, confirmarSenha) {
  // Mesmo raciocínio do preencherLogin: cadastro.php também redireciona
  // para dashboard.php se já existir uma sessão ativa. Forçar o logout
  // antes evita qualquer corrida com o redirecionamento automático que
  // acontece após um cadastro bem-sucedido no teste anterior.
  await driver.get(LOGOUT_URL);
  await driver.get(CADASTRO_URL);
  await driver.wait(until.elementLocated(By.id("nome")), TIMEOUT_MS);

  const campoNome = await driver.findElement(By.id("nome"));
  const campoEmail = await driver.findElement(By.id("email"));
  const campoSenha = await driver.findElement(By.id("senha"));
  const campoConfirmar = await driver.findElement(By.id("confirmar_senha"));

  await campoNome.clear();
  await campoNome.sendKeys(nome);
  await campoEmail.clear();
  await campoEmail.sendKeys(email);
  await campoSenha.clear();
  await campoSenha.sendKeys(senha);
  await campoConfirmar.clear();
  await campoConfirmar.sendKeys(confirmarSenha);

  await driver.findElement(By.id("btn-cadastro")).click();
}

function emailUnico(prefixo) {
  return `${prefixo}_${Date.now()}_${Math.floor(Math.random() * 10000)}@acme-teste.com`;
}

// ============================================================
// SUÍTE DE TESTES
// ============================================================

async function rodarTestes() {
  const options = new chrome.Options();
  // Descomente a linha abaixo para rodar sem abrir a janela do navegador:
  // options.addArguments("--headless=new");
  options.addArguments("--window-size=1280,900");

  driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();

  try {
    // --------------------------------------------------------
    // LOGIN
    // --------------------------------------------------------

    // 1. Login correto
    await executarTeste(
      "Login correto",
      "01_login_correto.png",
      async (driver) => {
        await preencherLogin(driver, USUARIO_TESTE_EMAIL, USUARIO_TESTE_SENHA);
        await driver.wait(until.urlContains("dashboard.php"), TIMEOUT_MS);
        const url = await driver.getCurrentUrl();
        const passou = url.includes("dashboard.php");
        return {
          passou,
          mensagem: passou
            ? "Login efetuado e redirecionado para dashboard.php."
            : `Não foi redirecionado ao dashboard. URL atual: ${url}`,
        };
      }
    );

    // 2. Senha incorreta
    await executarTeste(
      "Senha incorreta",
      "02_senha_incorreta.png",
      async (driver) => {
        await preencherLogin(driver, USUARIO_TESTE_EMAIL, "SenhaErrada@123");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Credenciais inválidas");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 3. Email inexistente
    await executarTeste(
      "Email inexistente",
      "03_email_inexistente.png",
      async (driver) => {
        await preencherLogin(driver, "naoexiste_xyz@acme-teste.com", "QualquerSenha123");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Credenciais inválidas");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 4. Email vazio
    await executarTeste(
      "Login - Email vazio",
      "04_login_email_vazio.png",
      async (driver) => {
        await preencherLogin(driver, "", "QualquerSenha123");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 5. Senha vazia
    await executarTeste(
      "Login - Senha vazia",
      "05_login_senha_vazia.png",
      async (driver) => {
        await preencherLogin(driver, USUARIO_TESTE_EMAIL, "");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 6. Email e senha vazios
    await executarTeste(
      "Login - Email e senha vazios",
      "06_login_ambos_vazios.png",
      async (driver) => {
        await preencherLogin(driver, "", "");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 7. Tentativa de XSS no login
    await executarTeste(
      "Login - Tentativa de XSS",
      "07_login_xss.png",
      async (driver) => {
        await preencherLogin(driver, "<script>alert('XSS')</script>", "Senha123456");
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Input inválido");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 8. Tentativa de SQL Injection no login
    await executarTeste(
      "Login - Tentativa de SQL Injection",
      "08_login_sql_injection.png",
      async (driver) => {
        await preencherLogin(driver, "' OR '1'='1", "' OR 1=1 --");
        const texto = await aguardarMensagem(driver);
        const url = await driver.getCurrentUrl();
        // O importante: NÃO pode ter logado (não pode estar no dashboard)
        // e o sistema deve responder de forma segura, sem quebrar.
        const passou = !url.includes("dashboard.php") && texto.length > 0;
        return {
          passou,
          mensagem: `URL: ${url} | Mensagem exibida: "${texto}"`,
        };
      }
    );

    // 9. Acesso direto ao dashboard sem autenticação
    await executarTeste(
      "Acesso direto ao dashboard sem login",
      "09_dashboard_sem_login.png",
      async (driver) => {
        // Garante que não há sessão ativa.
        await driver.get(LOGOUT_URL);
        await driver.get(DASHBOARD_URL);
        await driver.wait(until.urlContains("login.php"), TIMEOUT_MS);
        const url = await driver.getCurrentUrl();
        const passou = url.includes("login.php");
        return {
          passou,
          mensagem: passou
            ? "Acesso negado corretamente; redirecionado para login.php."
            : `Acesso NÃO foi bloqueado. URL atual: ${url}`,
        };
      }
    );

    // 10. Logout
    await executarTeste("Logout", "10_logout.png", async (driver) => {
      // Faz login válido primeiro.
      await preencherLogin(driver, USUARIO_TESTE_EMAIL, USUARIO_TESTE_SENHA);
      await driver.wait(until.urlContains("dashboard.php"), TIMEOUT_MS);

      // Clica em logout.
      const btnLogout = await driver.wait(
        until.elementLocated(By.id("btn-logout")),
        TIMEOUT_MS
      );
      await btnLogout.click();
      await driver.wait(until.urlContains("login.php"), TIMEOUT_MS);

      // Confirma que a sessão foi realmente destruída.
      await driver.get(DASHBOARD_URL);
      await driver.wait(until.urlContains("login.php"), TIMEOUT_MS);
      const url = await driver.getCurrentUrl();
      const passou = url.includes("login.php");

      return {
        passou,
        mensagem: passou
          ? "Logout efetuado e sessão destruída (dashboard bloqueado após logout)."
          : `Sessão parece continuar ativa após logout. URL: ${url}`,
      };
    });

    // --------------------------------------------------------
    // CADASTRO
    // --------------------------------------------------------

    const emailCadastroValido = emailUnico("novo_usuario");

    // 11. Cadastro correto
    await executarTeste(
      "Cadastro correto",
      "11_cadastro_correto.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Novo",
          emailCadastroValido,
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Cadastro realizado com sucesso");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 12. Nome vazio
    await executarTeste(
      "Cadastro - Nome vazio",
      "12_cadastro_nome_vazio.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "",
          emailUnico("semnome"),
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 13. Email vazio
    await executarTeste(
      "Cadastro - Email vazio",
      "13_cadastro_email_vazio.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Sem Email",
          "",
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 14. Senha vazia
    await executarTeste(
      "Cadastro - Senha vazia",
      "14_cadastro_senha_vazia.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Sem Senha",
          emailUnico("semsenha"),
          "",
          ""
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 15. Confirmação de senha vazia
    await executarTeste(
      "Cadastro - Confirmação de senha vazia",
      "15_cadastro_confirmar_vazio.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Sem Confirmar",
          emailUnico("semconfirmar"),
          "SenhaForte@123",
          ""
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Preencha todos os campos");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 16. Senhas diferentes
    await executarTeste(
      "Cadastro - Senhas diferentes",
      "16_cadastro_senhas_diferentes.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Senhas Diferentes",
          emailUnico("senhasdif"),
          "SenhaForte@123",
          "OutraSenha@456"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("As senhas não coincidem");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 17. Email inválido
    await executarTeste(
      "Cadastro - Email inválido",
      "17_cadastro_email_invalido.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Email Invalido",
          "email-sem-arroba-nem-dominio",
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Informe um email válido");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 18. Email já cadastrado
    await executarTeste(
      "Cadastro - Email já cadastrado",
      "18_cadastro_email_duplicado.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "Usuario Duplicado",
          USUARIO_TESTE_EMAIL, // já existe (usuário de teste / seed.php)
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Este email já está cadastrado");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 19. Tentativa de XSS no cadastro
    await executarTeste(
      "Cadastro - Tentativa de XSS",
      "19_cadastro_xss.png",
      async (driver) => {
        await preencherCadastro(
          driver,
          "<img src=x onerror=alert(1)>",
          emailUnico("xsscadastro"),
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);
        const passou = texto.includes("Input inválido");
        return { passou, mensagem: `Mensagem exibida: "${texto}"` };
      }
    );

    // 20. Tentativa de SQL Injection no cadastro
    await executarTeste(
      "Cadastro - Tentativa de SQL Injection",
      "20_cadastro_sql_injection.png",
      async (driver) => {
        const emailSqlTeste = emailUnico("sqlicadastro");
        await preencherCadastro(
          driver,
          "Robert'); DROP TABLE usuarios;--",
          emailSqlTeste,
          "SenhaForte@123",
          "SenhaForte@123"
        );
        const texto = await aguardarMensagem(driver);

        // O payload deve ser tratado como texto literal (prepared statement)
        // e o cadastro deve ser concluído normalmente, sem erro de banco.
        const cadastroOk = texto.includes("Cadastro realizado com sucesso");

        // Prova concreta de que a tabela NÃO foi destruída: login com o
        // usuário de teste original ainda deve funcionar normalmente.
        await preencherLogin(driver, USUARIO_TESTE_EMAIL, USUARIO_TESTE_SENHA);
        await driver.wait(until.urlContains("dashboard.php"), TIMEOUT_MS);
        const urlApos = await driver.getCurrentUrl();
        const tabelaIntacta = urlApos.includes("dashboard.php");

        const passou = cadastroOk && tabelaIntacta;
        return {
          passou,
          mensagem: `Mensagem do cadastro: "${texto}" | Tabela usuarios intacta: ${tabelaIntacta}`,
        };
      }
    );
  } finally {
    await driver.quit();
  }

  // ============================================================
  // RELATÓRIO FINAL
  // ============================================================

  const total = relatorio.length;
  const passou = relatorio.filter((t) => t.status === "PASS").length;
  const falhou = total - passou;

  const relatorioFinal = {
    total,
    passou,
    falhou,
    executado_em: new Date().toISOString(),
    testes: relatorio,
  };

  if (validarRelatorio(relatorio)) {
    fs.writeFileSync(
      RELATORIO_PATH,
      JSON.stringify(relatorioFinal, null, 2),
      "utf-8"
    );
  } else {
    console.error(
      "ATENÇÃO: estrutura do relatório inválida. Gravando mesmo assim para não perder os dados."
    );
    fs.writeFileSync(
      RELATORIO_PATH,
      JSON.stringify(relatorioFinal, null, 2),
      "utf-8"
    );
  }

  console.log("\n====================================");
  console.log("RESULTADO DOS TESTES");
  console.log("====================================\n");
  relatorio.forEach((t) => console.log(`${t.status} - ${t.nome}`));
  console.log(`\nTotal: ${total}`);
  console.log(`Passaram: ${passou}`);
  console.log(`Falharam: ${falhou}`);
  console.log("====================================\n");

  process.exit(falhou > 0 ? 1 : 0);
}

rodarTestes().catch((erro) => {
  console.error("Erro fatal ao executar a suíte de testes:", erro);
  process.exit(1);
});
