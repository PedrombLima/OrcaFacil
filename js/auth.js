// Lógica de Autenticação (Login e Recuperação de Senha) — OrçaFácil

function renderizarIconesLucide() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

function atualizarIconeTema(isDark) {
  const btnTema = document.getElementById('btn-tema');
  if (!btnTema) return;

  btnTema.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
  btnTema.setAttribute(
    'aria-label',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
  btnTema.setAttribute(
    'title',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
  renderizarIconesLucide();
}

function exibirErro(inputEl, erroEl, mensagem) {
  if (inputEl) inputEl.classList.add('input-error');
  if (erroEl) {
    erroEl.textContent = mensagem;
    erroEl.classList.add('visible');
  }
}

function limparErro(inputEl, erroEl) {
  if (inputEl) inputEl.classList.remove('input-error');
  if (erroEl) {
    erroEl.textContent = '';
    erroEl.classList.remove('visible');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const btnTema = document.getElementById('btn-tema');
  const formLogin = document.getElementById('form-login');
  const inputEmail = document.getElementById('email');
  const inputSenha = document.getElementById('senha');
  const erroEmail = document.getElementById('erro-email');
  const erroSenha = document.getElementById('erro-senha');
  const btnToggleSenha = document.getElementById('btn-toggle-senha');
  const btnAcessoDemo = document.getElementById('btn-acesso-demo');

  // 1. Sincronizar ícone do tema salvo ao carregar e renderizar ícones Lucide
  const temaSalvo = localStorage.getItem(STORAGE_KEYS.TEMA) || 'light';
  atualizarIconeTema(temaSalvo === 'dark');
  renderizarIconesLucide();

  btnTema?.addEventListener('click', () => {
    const isDark = alternarTema();
    atualizarIconeTema(isDark);
  });

  // 2. Alternar visibilidade da senha (Login e Recuperação de Senha)
  btnToggleSenha?.addEventListener('click', () => {
    const mostrar = inputSenha.type === 'password';
    inputSenha.type = mostrar ? 'text' : 'password';
    btnToggleSenha.innerHTML = `<i data-lucide="${mostrar ? 'eye-off' : 'eye'}" aria-hidden="true"></i>`;
    btnToggleSenha.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    btnToggleSenha.setAttribute('aria-pressed', String(mostrar));
    renderizarIconesLucide();
  });

  document.querySelectorAll('[data-toggle-password]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const alvoId = botao.getAttribute('data-toggle-password');
      const campo = document.getElementById(alvoId);
      if (!campo) return;

      const mostrar = campo.type === 'password';
      campo.type = mostrar ? 'text' : 'password';
      botao.innerHTML = `<i data-lucide="${mostrar ? 'eye-off' : 'eye'}" aria-hidden="true"></i>`;
      botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      botao.setAttribute('aria-pressed', String(mostrar));
      renderizarIconesLucide();
    });
  });

  // Limpar erros ao digitar
  inputEmail?.addEventListener('input', () => limparErro(inputEmail, erroEmail));
  inputSenha?.addEventListener('input', () => limparErro(inputSenha, erroSenha));

  // Preenchimento rápido da conta comercial provisionada para demonstrações
  btnAcessoDemo?.addEventListener('click', () => {
    const usuarioProvisionado = OrcaStorage.get(STORAGE_KEYS.USUARIO) || CONTA_PROVISIONADA_DEMO;
    if (inputEmail) inputEmail.value = usuarioProvisionado.email || CONTA_PROVISIONADA_DEMO.email;
    if (inputSenha) inputSenha.value = usuarioProvisionado.senha || CONTA_PROVISIONADA_DEMO.senha;
    limparErro(inputEmail, erroEmail);
    limparErro(inputSenha, erroSenha);
    inputEmail?.focus();
  });

  // 3. Validação de login no submit (contra a conta provisionada no localStorage)
  formLogin?.addEventListener('submit', (event) => {
    event.preventDefault();
    limparErro(inputEmail, erroEmail);
    limparErro(inputSenha, erroSenha);

    const emailDigitado = inputEmail.value.trim().toLowerCase();
    const senhaDigitada = inputSenha.value;

    let valido = true;

    if (!emailDigitado) {
      exibirErro(inputEmail, erroEmail, 'Informe seu e-mail.');
      valido = false;
    } else if (!inputEmail.checkValidity()) {
      exibirErro(inputEmail, erroEmail, 'Informe um e-mail válido.');
      valido = false;
    }

    if (!senhaDigitada) {
      exibirErro(inputSenha, erroSenha, 'Informe sua senha.');
      valido = false;
    }

    if (!valido) return;

    const usuarioSalvo = OrcaStorage.get(STORAGE_KEYS.USUARIO);

    if (!usuarioSalvo) {
      exibirErro(
        inputEmail,
        erroEmail,
        'Nenhuma conta credenciada encontrada neste dispositivo.'
      );
      return;
    }

    const emailSalvo = String(usuarioSalvo.email || '').trim().toLowerCase();
    const senhaSalva = String(usuarioSalvo.senha || '');

    if (emailDigitado !== emailSalvo) {
      exibirErro(inputEmail, erroEmail, 'E-mail não credenciado neste dispositivo.');
      return;
    }

    if (senhaDigitada !== senhaSalva) {
      exibirErro(inputSenha, erroSenha, 'Senha incorreta. Tente novamente.');
      return;
    }

    window.location.href = 'app.html';
  });

  // 4. Recuperação de Senha (recuperar-senha.html)
  const formRecuperarEtapa1 = document.getElementById('form-recuperar-etapa1');
  const formRecuperarEtapa2 = document.getElementById('form-recuperar-etapa2');

  if (formRecuperarEtapa1 && formRecuperarEtapa2) {
    const inputRecEmail = document.getElementById('recuperar-email');
    const erroRecEmail = document.getElementById('erro-recuperar-email');
    const badgeContaVerificada = document.getElementById('badge-conta-verificada');
    const inputNovaSenha = document.getElementById('recuperar-nova-senha');
    const inputConfirmarNovaSenha = document.getElementById('recuperar-confirmar-senha');
    const erroRecSenha = document.getElementById('erro-recuperar-senha');
    const avisoSucesso = document.getElementById('recuperar-sucesso');

    inputRecEmail?.addEventListener('input', () => limparErro(inputRecEmail, erroRecEmail));
    inputNovaSenha?.addEventListener('input', () => {
      limparErro(inputNovaSenha, erroRecSenha);
      inputConfirmarNovaSenha?.classList.remove('input-error');
    });
    inputConfirmarNovaSenha?.addEventListener('input', () => {
      limparErro(inputConfirmarNovaSenha, erroRecSenha);
      inputNovaSenha?.classList.remove('input-error');
    });

    formRecuperarEtapa1.addEventListener('submit', (event) => {
      event.preventDefault();
      limparErro(inputRecEmail, erroRecEmail);

      const emailDigitado = inputRecEmail.value.trim().toLowerCase();
      const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO);
      const emailSalvo = usuario?.email ? String(usuario.email).trim().toLowerCase() : '';

      if (!emailDigitado || !usuario || emailDigitado !== emailSalvo) {
        exibirErro(
          inputRecEmail,
          erroRecEmail,
          'Nenhuma conta encontrada com este e-mail neste dispositivo.'
        );
        return;
      }

      if (badgeContaVerificada) {
        badgeContaVerificada.textContent = `Conta: ${usuario.email}`;
      }

      formRecuperarEtapa1.classList.add('hidden');
      formRecuperarEtapa2.classList.remove('hidden');
      inputNovaSenha?.focus();
    });

    formRecuperarEtapa2.addEventListener('submit', (event) => {
      event.preventDefault();
      limparErro(inputNovaSenha, erroRecSenha);
      inputConfirmarNovaSenha?.classList.remove('input-error');

      const novaSenha = inputNovaSenha.value;
      const confirmarNovaSenha = inputConfirmarNovaSenha.value;

      if (novaSenha.length < 6) {
        exibirErro(
          inputNovaSenha,
          erroRecSenha,
          'A nova senha deve ter pelo menos 6 caracteres.'
        );
        return;
      }

      if (novaSenha !== confirmarNovaSenha) {
        inputNovaSenha.classList.add('input-error');
        exibirErro(inputConfirmarNovaSenha, erroRecSenha, 'As senhas não coincidem.');
        return;
      }

      const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO);
      if (!usuario) {
        exibirErro(
          inputConfirmarNovaSenha,
          erroRecSenha,
          'Nenhuma conta encontrada neste dispositivo.'
        );
        return;
      }

      usuario.senha = novaSenha;
      OrcaStorage.set(STORAGE_KEYS.USUARIO, usuario);

      formRecuperarEtapa2.classList.add('hidden');
      avisoSucesso?.classList.remove('hidden');

      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    });
  }
});
