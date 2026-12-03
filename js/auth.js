// Lógica da Tela de Login — OrçaFácil

const ICONE_LUA = `
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
`;

const ICONE_SOL = `
  <circle cx="12" cy="12" r="5"></circle>
  <line x1="12" y1="1" x2="12" y2="3"></line>
  <line x1="12" y1="21" x2="12" y2="23"></line>
  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
  <line x1="1" y1="12" x2="3" y2="12"></line>
  <line x1="21" y1="12" x2="23" y2="12"></line>
  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
`;

const ICONE_OLHO_ABERTO = `
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
  <circle cx="12" cy="12" r="3"></circle>
`;

const ICONE_OLHO_FECHADO = `
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"></path>
  <line x1="1" y1="1" x2="23" y2="23"></line>
`;

function atualizarIconeTema(isDark) {
  const iconeTema = document.getElementById('icone-tema');
  const btnTema = document.getElementById('btn-tema');
  if (!iconeTema || !btnTema) return;

  iconeTema.innerHTML = isDark ? ICONE_SOL : ICONE_LUA;
  btnTema.setAttribute(
    'aria-label',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
  btnTema.setAttribute(
    'title',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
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

function aplicarMascaraData(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function aplicarMascaraWhatsapp(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function aplicarMascaraDocumento(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 14);
  if (digitos.length <= 11) {
    if (digitos.length <= 3) return digitos;
    if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    if (digitos.length <= 9) {
      return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    }
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
  }

  if (digitos.length <= 12) {
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8)}`;
  }
  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
}

function validarDataMaioridade(dataStr) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataStr.trim());
  if (!match) {
    return { valido: false, mensagem: 'Informe uma data válida no formato dd/mm/aaaa.' };
  }

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);

  const dataNasc = new Date(ano, mes - 1, dia);
  const dataValida =
    ano >= 1900 &&
    dataNasc.getFullYear() === ano &&
    dataNasc.getMonth() === mes - 1 &&
    dataNasc.getDate() === dia;

  if (!dataValida) {
    return { valido: false, mensagem: 'Data de nascimento inválida.' };
  }

  const hoje = new Date();
  if (dataNasc > hoje) {
    return { valido: false, mensagem: 'Data de nascimento não pode ser futura.' };
  }

  let idade = hoje.getFullYear() - ano;
  const mesAtual = hoje.getMonth() + 1;
  const diaAtual = hoje.getDate();

  if (mesAtual < mes || (mesAtual === mes && diaAtual < dia)) {
    idade -= 1;
  }

  if (idade < 18) {
    return { valido: false, mensagem: 'É necessário ter 18 anos ou mais para criar uma conta.' };
  }

  return { valido: true, mensagem: '' };
}

document.addEventListener('DOMContentLoaded', () => {
  const btnTema = document.getElementById('btn-tema');
  const formLogin = document.getElementById('form-login');
  const inputEmail = document.getElementById('email');
  const inputSenha = document.getElementById('senha');
  const erroEmail = document.getElementById('erro-email');
  const erroSenha = document.getElementById('erro-senha');
  const btnToggleSenha = document.getElementById('btn-toggle-senha');
  const iconeOlho = document.getElementById('icone-olho');

  // 1. Sincronizar ícone do tema salvo ao carregar
  const temaSalvo = localStorage.getItem(STORAGE_KEYS.TEMA) || 'light';
  atualizarIconeTema(temaSalvo === 'dark');

  btnTema?.addEventListener('click', () => {
    const isDark = alternarTema();
    atualizarIconeTema(isDark);
  });

  // 2. Alternar visibilidade da senha (Login e formulários com data-toggle-password)
  btnToggleSenha?.addEventListener('click', () => {
    const mostrar = inputSenha.type === 'password';
    inputSenha.type = mostrar ? 'text' : 'password';
    iconeOlho.innerHTML = mostrar ? ICONE_OLHO_FECHADO : ICONE_OLHO_ABERTO;
    btnToggleSenha.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    btnToggleSenha.setAttribute('aria-pressed', String(mostrar));
  });

  document.querySelectorAll('[data-toggle-password]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const alvoId = botao.getAttribute('data-toggle-password');
      const campo = document.getElementById(alvoId);
      const svg = botao.querySelector('svg');
      if (!campo || !svg) return;

      const mostrar = campo.type === 'password';
      campo.type = mostrar ? 'text' : 'password';
      svg.innerHTML = mostrar ? ICONE_OLHO_FECHADO : ICONE_OLHO_ABERTO;
      botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      botao.setAttribute('aria-pressed', String(mostrar));
    });
  });

  // Limpar erros ao digitar
  inputEmail?.addEventListener('input', () => limparErro(inputEmail, erroEmail));
  inputSenha?.addEventListener('input', () => limparErro(inputSenha, erroSenha));

  // 3. Validação de login no submit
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
        'Nenhuma conta encontrada neste dispositivo. Crie seu cadastro abaixo.'
      );
      return;
    }

    const emailSalvo = String(usuarioSalvo.email || '').trim().toLowerCase();
    const senhaSalva = String(usuarioSalvo.senha || '');

    if (emailDigitado !== emailSalvo) {
      exibirErro(inputEmail, erroEmail, 'E-mail não encontrado neste dispositivo.');
      return;
    }

    if (senhaDigitada !== senhaSalva) {
      exibirErro(inputSenha, erroSenha, 'Senha incorreta. Tente novamente.');
      return;
    }

    window.location.href = 'app.html';
  });

  // 4. Seleção de ramo na tela de Onboarding (onboarding.html)
  const opcoesRamo = document.querySelectorAll('.card-option[data-ramo]');
  const onboardingSeletor = document.getElementById('onboarding-seletor');
  const onboardingEmDesenvolvimento = document.getElementById('onboarding-em-desenvolvimento');
  const tituloEmDesenvolvimento = document.getElementById('titulo-em-desenvolvimento');
  const btnVoltarSeletor = document.getElementById('btn-voltar-seletor');

  const RAMOS_EM_DESENVOLVIMENTO = {
    mecanica: 'Oficina Mecânica',
    marcenaria: 'Marceneiro'
  };

  opcoesRamo.forEach((opcao) => {
    opcao.addEventListener('click', () => {
      const ramo = opcao.dataset.ramo;

      if (ramo === 'assistencia') {
        sessionStorage.setItem('ramo_provisorio', 'assistencia');
        OrcaStorage.set(STORAGE_KEYS.CATALOGO, NICHOS_CONFIG.assistencia.catalogoInicial);
        window.location.href = 'cadastro.html';
        return;
      }

      if (RAMOS_EM_DESENVOLVIMENTO[ramo]) {
        if (tituloEmDesenvolvimento) {
          tituloEmDesenvolvimento.textContent = `Adaptação para ${RAMOS_EM_DESENVOLVIMENTO[ramo]} em desenvolvimento`;
        }
        onboardingSeletor?.classList.add('hidden');
        onboardingEmDesenvolvimento?.classList.remove('hidden');
      }
    });
  });

  btnVoltarSeletor?.addEventListener('click', () => {
    onboardingEmDesenvolvimento?.classList.add('hidden');
    onboardingSeletor?.classList.remove('hidden');
  });

  // 6. Cadastro em 2 Etapas (cadastro.html)
  const formEtapa1 = document.getElementById('form-cadastro-etapa1');
  const formEtapa2 = document.getElementById('form-cadastro-etapa2');

  if (formEtapa1 && formEtapa2) {
    const ramoSalvo = sessionStorage.getItem('ramo_provisorio');
    const ramo = ramoSalvo && NICHOS_CONFIG[ramoSalvo] ? ramoSalvo : 'assistencia';

    const badgePerfil = document.getElementById('badge-perfil');
    const textoEtapa = document.getElementById('texto-etapa');
    const barraProgresso = document.getElementById('barra-progresso');
    const progressoTrilha = barraProgresso?.parentElement;
    const cadFooter = document.getElementById('cad-footer');
    const btnVoltarTopo = document.getElementById('btn-voltar-topo');
    const btnVoltarEtapa1 = document.getElementById('btn-voltar-etapa1');

    // Campos Etapa 1
    const inputNome = document.getElementById('cad-nome');
    const inputNascimento = document.getElementById('cad-nascimento');
    const inputCadEmail = document.getElementById('cad-email');
    const inputCadSenha = document.getElementById('cad-senha');
    const inputConfirmarSenha = document.getElementById('cad-confirmar-senha');

    const erroNome = document.getElementById('erro-cad-nome');
    const erroNascimento = document.getElementById('erro-cad-nascimento');
    const erroCadEmail = document.getElementById('erro-cad-email');
    const erroCadSenha = document.getElementById('erro-cad-senha');
    const erroConfirmarSenha = document.getElementById('erro-cad-confirmar-senha');

    // Campos Etapa 2
    const inputEmpresa = document.getElementById('cad-empresa');
    const inputWhatsapp = document.getElementById('cad-whatsapp');
    const inputDocumento = document.getElementById('cad-documento');

    const erroWhatsapp = document.getElementById('erro-cad-whatsapp');
    const erroDocumento = document.getElementById('erro-cad-documento');

    let etapaAtual = 1;

    if (badgePerfil) {
      badgePerfil.textContent = `Perfil: ${NICHOS_CONFIG[ramo].titulo}`;
    }

    function irParaEtapa(etapa) {
      etapaAtual = etapa;
      const naEtapa2 = etapa === 2;

      formEtapa1.classList.toggle('hidden', naEtapa2);
      cadFooter?.classList.toggle('hidden', naEtapa2);
      formEtapa2.classList.toggle('hidden', !naEtapa2);

      if (textoEtapa) {
        textoEtapa.textContent = naEtapa2
          ? 'Etapa 2 de 2 — Dados Profissionais'
          : 'Etapa 1 de 2 — Dados Pessoais';
      }

      if (barraProgresso) {
        barraProgresso.style.width = naEtapa2 ? '100%' : '50%';
      }

      if (progressoTrilha) {
        progressoTrilha.setAttribute('aria-valuenow', naEtapa2 ? '100' : '50');
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Máscaras automáticas e limpeza de erros ao digitar
    inputNome?.addEventListener('input', () => limparErro(inputNome, erroNome));

    inputNascimento?.addEventListener('input', () => {
      inputNascimento.value = aplicarMascaraData(inputNascimento.value);
      limparErro(inputNascimento, erroNascimento);
    });

    inputCadEmail?.addEventListener('input', () => limparErro(inputCadEmail, erroCadEmail));
    inputCadSenha?.addEventListener('input', () => limparErro(inputCadSenha, erroCadSenha));
    inputConfirmarSenha?.addEventListener('input', () =>
      limparErro(inputConfirmarSenha, erroConfirmarSenha)
    );

    inputWhatsapp?.addEventListener('input', () => {
      inputWhatsapp.value = aplicarMascaraWhatsapp(inputWhatsapp.value);
      limparErro(inputWhatsapp, erroWhatsapp);
    });

    inputDocumento?.addEventListener('input', () => {
      inputDocumento.value = aplicarMascaraDocumento(inputDocumento.value);
      limparErro(inputDocumento, erroDocumento);
    });

    // Navegação de retorno
    btnVoltarEtapa1?.addEventListener('click', () => irParaEtapa(1));

    btnVoltarTopo?.addEventListener('click', () => {
      if (etapaAtual === 2) {
        irParaEtapa(1);
      } else {
        window.location.href = 'onboarding.html';
      }
    });

    // Validação e avanço da Etapa 1
    formEtapa1.addEventListener('submit', (event) => {
      event.preventDefault();

      limparErro(inputNome, erroNome);
      limparErro(inputNascimento, erroNascimento);
      limparErro(inputCadEmail, erroCadEmail);
      limparErro(inputCadSenha, erroCadSenha);
      limparErro(inputConfirmarSenha, erroConfirmarSenha);

      let valido = true;

      const nome = inputNome.value.trim();
      const nascimento = inputNascimento.value.trim();
      const email = inputCadEmail.value.trim();
      const senha = inputCadSenha.value;
      const confirmarSenha = inputConfirmarSenha.value;

      if (nome.length < 3) {
        exibirErro(inputNome, erroNome, 'Informe seu nome completo (mínimo 3 caracteres).');
        valido = false;
      }

      const resultadoIdade = validarDataMaioridade(nascimento);
      if (!resultadoIdade.valido) {
        exibirErro(inputNascimento, erroNascimento, resultadoIdade.mensagem);
        valido = false;
      }

      if (!email) {
        exibirErro(inputCadEmail, erroCadEmail, 'Informe seu e-mail.');
        valido = false;
      } else if (!inputCadEmail.checkValidity()) {
        exibirErro(inputCadEmail, erroCadEmail, 'Informe um e-mail válido.');
        valido = false;
      }

      if (senha.length < 6) {
        exibirErro(inputCadSenha, erroCadSenha, 'A senha deve ter pelo menos 6 caracteres.');
        valido = false;
      }

      if (!confirmarSenha) {
        exibirErro(inputConfirmarSenha, erroConfirmarSenha, 'Confirme sua senha.');
        valido = false;
      } else if (confirmarSenha !== senha) {
        exibirErro(inputConfirmarSenha, erroConfirmarSenha, 'As senhas não coincidem.');
        valido = false;
      }

      if (!valido) return;

      irParaEtapa(2);
    });

    // Validação e conclusão da Etapa 2
    formEtapa2.addEventListener('submit', (event) => {
      event.preventDefault();

      limparErro(inputWhatsapp, erroWhatsapp);
      limparErro(inputDocumento, erroDocumento);

      let valido = true;

      const nome = inputNome.value.trim();
      const nascimento = inputNascimento.value.trim();
      const email = inputCadEmail.value.trim().toLowerCase();
      const senha = inputCadSenha.value;
      const nomeEmpresa = inputEmpresa.value.trim();
      const whatsapp = inputWhatsapp.value.trim();
      const documento = inputDocumento.value.trim();

      const digitosWhatsapp = whatsapp.replace(/\D/g, '');
      if (digitosWhatsapp.length < 10 || digitosWhatsapp.length > 11) {
        exibirErro(inputWhatsapp, erroWhatsapp, 'Informe um WhatsApp válido com DDD.');
        valido = false;
      }

      const digitosDocumento = documento.replace(/\D/g, '');
      if (digitosDocumento.length !== 11 && digitosDocumento.length !== 14) {
        exibirErro(
          inputDocumento,
          erroDocumento,
          'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.'
        );
        valido = false;
      }

      if (!valido) return;

      OrcaStorage.set(STORAGE_KEYS.USUARIO, {
        nome,
        nascimento,
        email,
        senha,
        ramo,
        empresa: {
          nome: nomeEmpresa || nome,
          whatsapp,
          documento,
          garantia: NICHOS_CONFIG[ramo].garantiaPadrao
        }
      });

      if (!OrcaStorage.get(STORAGE_KEYS.CATALOGO)) {
        OrcaStorage.set(STORAGE_KEYS.CATALOGO, NICHOS_CONFIG[ramo].catalogoInicial);
      }

      if (!OrcaStorage.get(STORAGE_KEYS.ORCAMENTOS)) {
        OrcaStorage.set(STORAGE_KEYS.ORCAMENTOS, []);
      }

      sessionStorage.removeItem('ramo_provisorio');
      window.location.href = 'app.html';
    });
  }

  // 7. Recuperação de Senha (recuperar-senha.html)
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
