/**
 * ACME Digital - script.js
 * Validação de frontend + integração com backend (fetch) + SweetAlert2.
 *
 * IMPORTANTE: esta validação é apenas a primeira camada (experiência do
 * usuário). A validação real e definitiva acontece no backend (PHP),
 * já que qualquer validação em JavaScript pode ser contornada.
 */

(function () {
  'use strict';

  // Mesmo padrão de detecção usada no backend, para dar feedback imediato.
  const PADROES_XSS = [
    /<\s*script/i,
    /<\s*\/\s*script/i,
    /on\w+\s*=/i,
    /javascript\s*:/i,
    /<\s*iframe/i,
    /<\s*svg/i,
    /document\.cookie/i,
    /<\s*[a-z]+[^>]*>/i,
  ];

  function contemXSS(valor) {
    return PADROES_XSS.some((padrao) => padrao.test(valor));
  }

  function emailValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
  }

  function exibirMensagemInline(elemento, texto, sucesso) {
    elemento.textContent = texto;
    elemento.classList.toggle('sucesso', !!sucesso);
  }

  function alertaSucesso(titulo, texto) {
    // IMPORTANTE: não usamos "await" neste alerta antes de redirecionar
    // (ver chamadas abaixo). Se aguardássemos o usuário clicar em "OK"
    // antes de navegar, a página ficaria travada indefinidamente até
    // alguém fechar o popup manualmente — inclusive travando testes
    // automatizados, que não clicam em nada. O alerta é mostrado com um
    // timer curto e o redirecionamento acontece em paralelo.
    return Swal.fire({
      icon: 'success',
      title: titulo,
      text: texto || '',
      confirmButtonColor: '#6c5ce7',
      background: '#161d2e',
      color: '#eef1f8',
      timer: 1500,
      timerProgressBar: true,
    });
  }

  function alertaErro(titulo, texto) {
    // Também não é aguardado (await) antes de continuar o fluxo — o
    // texto de erro já foi escrito em #mensagem antes desta chamada,
    // então nada depende do usuário fechar este popup.
    return Swal.fire({
      icon: 'error',
      title: titulo,
      text: texto || '',
      confirmButtonColor: '#6c5ce7',
      background: '#161d2e',
      color: '#eef1f8',
      timer: 2500,
      timerProgressBar: true,
    });
  }

  function marcarCampoInvalido(input) {
    if (!input) return;
    input.classList.add('input-error');
    input.addEventListener(
      'input',
      () => input.classList.remove('input-error'),
      { once: true }
    );
  }

  async function enviarJSON(url, payload) {
    const resposta = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let dados;
    try {
      dados = await resposta.json();
    } catch (err) {
      dados = { sucesso: false, mensagem: 'Erro inesperado. Tente novamente.' };
    }
    return dados;
  }

  // ==========================================================
  // FORMULÁRIO DE LOGIN
  // ==========================================================
  const formLogin = document.getElementById('form-login');

  if (formLogin) {
    const inputEmail = document.getElementById('email');
    const inputSenha = document.getElementById('senha');
    const btnLogin = document.getElementById('btn-login');
    const mensagemEl = document.getElementById('mensagem');

    formLogin.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      mensagemEl.textContent = '';

      const email = inputEmail.value.trim();
      const senha = inputSenha.value;

      // 1) Campos vazios
      if (!email || !senha) {
        exibirMensagemInline(mensagemEl, 'Preencha todos os campos.', false);
        if (!email) marcarCampoInvalido(inputEmail);
        if (!senha) marcarCampoInvalido(inputSenha);
        await alertaErro('Campos obrigatórios', 'Preencha todos os campos.');
        return;
      }

      // 2) Tentativa de XSS
      if (contemXSS(email) || contemXSS(senha)) {
        exibirMensagemInline(mensagemEl, 'Input inválido.', false);
        await alertaErro('Input inválido', 'A entrada informada não é permitida.');
        return;
      }

      // 3) Formato de email
      if (!emailValido(email)) {
        exibirMensagemInline(mensagemEl, 'Credenciais inválidas.', false);
        marcarCampoInvalido(inputEmail);
        await alertaErro('Credenciais inválidas', 'Verifique o email informado.');
        return;
      }

      btnLogin.disabled = true;

      try {
        const dados = await enviarJSON('process_login.php', { email, senha });

        if (dados.sucesso) {
          exibirMensagemInline(mensagemEl, dados.mensagem, true);
          // Não aguardamos o popup ser fechado: mostramos o alerta e já
          // programamos o redirecionamento, para não travar a navegação
          // esperando um clique do usuário (ou de um teste automatizado).
          alertaSucesso('Sucesso!', dados.mensagem);
          setTimeout(() => {
            window.location.href = dados.redirect || 'dashboard.php';
          }, 900);
        } else {
          exibirMensagemInline(mensagemEl, dados.mensagem, false);
          alertaErro('Ops!', dados.mensagem);
        }
      } catch (erro) {
        exibirMensagemInline(mensagemEl, 'Erro inesperado. Tente novamente.', false);
        alertaErro('Erro inesperado', 'Tente novamente em instantes.');
      } finally {
        btnLogin.disabled = false;
      }
    });
  }

  // ==========================================================
  // FORMULÁRIO DE CADASTRO
  // ==========================================================
  const formCadastro = document.getElementById('form-cadastro');

  if (formCadastro) {
    const inputNome = document.getElementById('nome');
    const inputEmail = document.getElementById('email');
    const inputSenha = document.getElementById('senha');
    const inputConfirmar = document.getElementById('confirmar_senha');
    const btnCadastro = document.getElementById('btn-cadastro');
    const mensagemEl = document.getElementById('mensagem');

    formCadastro.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      mensagemEl.textContent = '';

      const nome = inputNome.value.trim();
      const email = inputEmail.value.trim();
      const senha = inputSenha.value;
      const confirmarSenha = inputConfirmar.value;

      // 1) Campos vazios
      if (!nome || !email || !senha || !confirmarSenha) {
        exibirMensagemInline(mensagemEl, 'Preencha todos os campos.', false);
        [inputNome, inputEmail, inputSenha, inputConfirmar].forEach((input) => {
          if (!input.value.trim()) marcarCampoInvalido(input);
        });
        await alertaErro('Campos obrigatórios', 'Preencha todos os campos.');
        return;
      }

      // 2) Tentativa de XSS
      if (
        contemXSS(nome) ||
        contemXSS(email) ||
        contemXSS(senha) ||
        contemXSS(confirmarSenha)
      ) {
        exibirMensagemInline(mensagemEl, 'Input inválido.', false);
        await alertaErro('Input inválido', 'A entrada informada não é permitida.');
        return;
      }

      // 3) Formato de email
      if (!emailValido(email)) {
        exibirMensagemInline(mensagemEl, 'Informe um email válido.', false);
        marcarCampoInvalido(inputEmail);
        await alertaErro('Email inválido', 'Informe um endereço de email válido.');
        return;
      }

      // 4) Senhas diferentes
      if (senha !== confirmarSenha) {
        exibirMensagemInline(mensagemEl, 'As senhas não coincidem.', false);
        marcarCampoInvalido(inputConfirmar);
        await alertaErro('Senhas diferentes', 'As senhas não coincidem.');
        return;
      }

      // 5) Tamanho mínimo de senha
      if (senha.length < 8) {
        exibirMensagemInline(mensagemEl, 'A senha deve ter no mínimo 8 caracteres.', false);
        marcarCampoInvalido(inputSenha);
        await alertaErro('Senha fraca', 'A senha deve ter no mínimo 8 caracteres.');
        return;
      }

      btnCadastro.disabled = true;

      try {
        const dados = await enviarJSON('process_register.php', {
          nome,
          email,
          senha,
          confirmar_senha: confirmarSenha,
        });

        if (dados.sucesso) {
          exibirMensagemInline(mensagemEl, dados.mensagem, true);
          alertaSucesso('Sucesso!', dados.mensagem);
          setTimeout(() => {
            window.location.href = dados.redirect || 'login.php';
          }, 900);
        } else {
          exibirMensagemInline(mensagemEl, dados.mensagem, false);
          alertaErro('Ops!', dados.mensagem);
        }
      } catch (erro) {
        exibirMensagemInline(mensagemEl, 'Erro inesperado. Tente novamente.', false);
        alertaErro('Erro inesperado', 'Tente novamente em instantes.');
      } finally {
        btnCadastro.disabled = false;
      }
    });
  }
})();
