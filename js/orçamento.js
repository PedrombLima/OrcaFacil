// Lógica do Painel Principal e Novo Orçamento — OrçaFácil

// Proteção de rota imediata antes da renderização interativa
const USUARIO_ATUAL = OrcaStorage.get(STORAGE_KEYS.USUARIO);
if (!USUARIO_ATUAL) {
  window.location.replace('index.html');
}

const ICONE_LUA_APP = `
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
`;

const ICONE_SOL_APP = `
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

const ICONE_LIXEIRA = `
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
  </svg>
`;

function escapeHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function aplicarMascaraTelefone(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function atualizarIconeTemaApp(isDark) {
  const iconeTema = document.getElementById('icone-tema');
  const btnTema = document.getElementById('btn-tema');
  if (!iconeTema || !btnTema) return;

  iconeTema.innerHTML = isDark ? ICONE_SOL_APP : ICONE_LUA_APP;
  btnTema.setAttribute(
    'aria-label',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
  btnTema.setAttribute(
    'title',
    isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
  );
}

const ESTOQUE_PADRAO_LEGADO = 5;

function obterCategoriaItem(item) {
  if (item?.categoria === 'peca' || item?.categoria === 'servico') {
    return item.categoria;
  }
  const normalizado = String(item?.tipo || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return normalizado === 'servico' ? 'servico' : 'peca';
}

function obterRotuloCategoria(categoria) {
  return categoria === 'servico' ? 'Serviço' : 'Peça';
}

function obterClasseBadge(tipoOuCategoria) {
  const normalizado = String(tipoOuCategoria || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return normalizado === 'peca' ? 'badge-peca' : 'badge-servico';
}

function obterClasseEstoqueBadge(estoque) {
  if (estoque <= 0) return 'esgotado';
  if (estoque <= 2) return 'baixo';
  return '';
}

function normalizarItemCatalogoOrcamento(item) {
  const categoria = obterCategoriaItem(item);
  let estoque = null;

  if (categoria === 'peca') {
    if (
      item?.estoque !== undefined &&
      item?.estoque !== null &&
      Number.isFinite(Number(item.estoque))
    ) {
      estoque = Math.max(0, Math.floor(Number(item.estoque)));
    } else {
      estoque = ESTOQUE_PADRAO_LEGADO;
    }
  }

  return {
    id: item?.id ?? Date.now() + Math.floor(Math.random() * 1000),
    nome: String(item?.nome || '').trim(),
    modelo: String(item?.modelo || '').trim(),
    categoria,
    tipo: obterRotuloCategoria(categoria),
    estoque,
    preco: Number(item?.preco) || 0
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO);
  if (!usuario) {
    window.location.replace('index.html');
    return;
  }

  const ramo = usuario.ramo && NICHOS_CONFIG[usuario.ramo] ? usuario.ramo : 'assistencia';
  const nichoConfig = NICHOS_CONFIG[ramo];

  // Garante catálogo inicial se não estiver populado
  if (!OrcaStorage.get(STORAGE_KEYS.CATALOGO)) {
    OrcaStorage.set(STORAGE_KEYS.CATALOGO, nichoConfig.catalogoInicial);
  }

  // Elementos do tema e abas
  const btnTema = document.getElementById('btn-tema');
  const tabBtns = document.querySelectorAll('.tab-btn[data-tab]');
  const barraTotal = document.getElementById('barra-total-orcamento');

  // Elementos do formulário de atendimento
  const inputClienteNome = document.getElementById('cliente-nome');
  const erroClienteNome = document.getElementById('erro-cliente-nome');
  const inputClienteWhatsapp = document.getElementById('cliente-whatsapp');
  const labelEquipamento = document.getElementById('label-equipamento');
  const inputEquipamento = document.getElementById('orc-equipamento');
  const inputDefeito = document.getElementById('orc-defeito');

  // Elementos de itens e valores
  const inputBuscaCatalogo = document.getElementById('busca-catalogo');
  const dropdownCatalogo = document.getElementById('dropdown-catalogo');
  const btnAbrirModalItens = document.getElementById('btn-abrir-modal-itens');
  const listaItensEl = document.getElementById('lista-itens-orcamento');
  const erroItensEl = document.getElementById('erro-itens');
  const inputDesconto = document.getElementById('orc-desconto');
  const inputValidade = document.getElementById('orc-validade');
  const totalGeralEl = document.getElementById('total-geral');
  const btnGerarPdf = document.getElementById('btn-gerar-pdf');
  const btnEnviarWhatsapp = document.getElementById('btn-enviar-whatsapp');

  // Elementos do modal
  const modalItens = document.getElementById('modal-itens');
  const btnFecharModal = document.getElementById('btn-fechar-modal');
  const modalBuscaCatalogo = document.getElementById('modal-busca-catalogo');
  const modalListaCatalogo = document.getElementById('modal-lista-catalogo');
  const formItemAvulso = document.getElementById('form-item-avulso');
  const inputAvulsoNome = document.getElementById('avulso-nome');
  const selectAvulsoTipo = document.getElementById('avulso-tipo');
  const inputAvulsoPreco = document.getElementById('avulso-preco');
  const erroItemAvulso = document.getElementById('erro-item-avulso');

  // Estado local dos itens do orçamento atual
  let itensOrcamento = [];

  // 1. Tema Claro/Escuro
  const temaSalvo = localStorage.getItem(STORAGE_KEYS.TEMA) || 'light';
  atualizarIconeTemaApp(temaSalvo === 'dark');

  btnTema?.addEventListener('click', () => {
    const isDark = alternarTema();
    atualizarIconeTemaApp(isDark);
  });

  // 2. Adaptação dinâmica do rótulo/placeholder por ramo de atuação
  if (labelEquipamento) {
    labelEquipamento.textContent = nichoConfig.labelEquipamento;
  }
  if (inputEquipamento) {
    inputEquipamento.placeholder = nichoConfig.placeholderEquipamento;
  }

  // 3. Navegação entre abas (Novo Orçamento, Catálogo, Histórico)
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const alvo = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const ativo = b === btn;
        b.classList.toggle('active', ativo);
        b.setAttribute('aria-selected', String(ativo));
      });

      ['novo-orcamento', 'catalogo', 'historico'].forEach((id) => {
        const secao = document.getElementById(`tab-${id}`);
        if (secao) secao.classList.toggle('hidden', id !== alvo);
      });

      if (barraTotal) {
        barraTotal.classList.toggle('hidden', alvo !== 'novo-orcamento');
      }
    });
  });

  // Máscara de WhatsApp do cliente e limpeza de erro
  inputClienteWhatsapp?.addEventListener('input', () => {
    inputClienteWhatsapp.value = aplicarMascaraTelefone(inputClienteWhatsapp.value);
  });

  inputClienteNome?.addEventListener('input', () => {
    inputClienteNome.classList.remove('input-error');
    if (erroClienteNome) {
      erroClienteNome.textContent = '';
      erroClienteNome.classList.remove('visible');
    }
  });

  function obterCatalogoAtual() {
    const catalogo = OrcaStorage.get(STORAGE_KEYS.CATALOGO, []);
    if (!Array.isArray(catalogo)) return [];
    return catalogo.map(normalizarItemCatalogoOrcamento);
  }

  function limparErroItens() {
    if (erroItensEl) {
      erroItensEl.textContent = '';
      erroItensEl.classList.remove('visible');
    }
  }

  function exibirErroItens(mensagem) {
    if (erroItensEl) {
      erroItensEl.textContent = mensagem;
      erroItensEl.classList.add('visible');
    }
  }

  function obterEstoqueDisponivelNoCatalogo(catalogoId) {
    if (catalogoId === undefined || catalogoId === null) return null;
    const itemCat = obterCatalogoAtual().find((c) => String(c.id) === String(catalogoId));
    if (!itemCat || itemCat.categoria !== 'peca') return null;
    return Math.max(0, Number(itemCat.estoque) || 0);
  }

  function calcularValores() {
    const subtotal = itensOrcamento.reduce(
      (acc, item) => acc + Number(item.preco || 0) * Number(item.qtd || 1),
      0
    );
    const descontoBruto = parseFloat(inputDesconto?.value);
    const desconto = Number.isFinite(descontoBruto) && descontoBruto > 0 ? descontoBruto : 0;
    const total = Math.max(0, subtotal - desconto);
    return { subtotal, desconto, total };
  }

  function atualizarTotalGeral() {
    const { total } = calcularValores();
    if (totalGeralEl) {
      totalGeralEl.textContent = formatarMoeda(total);
    }
  }

  function adicionarItemAoOrcamento(item, origemCatalogo = false) {
    limparErroItens();

    const categoria = obterCategoriaItem(item);
    const tipoRotulo = obterRotuloCategoria(categoria);
    const modelo = String(item.modelo || '').trim();
    const catalogoId = origemCatalogo ? item.id : null;

    const existente = itensOrcamento.find((atual) => {
      if (origemCatalogo && atual.origemCatalogo) {
        return String(atual.catalogoId) === String(catalogoId);
      }
      return (
        !origemCatalogo &&
        !atual.origemCatalogo &&
        atual.nome === String(item.nome).trim() &&
        atual.modelo === modelo &&
        atual.categoria === categoria &&
        Number(atual.preco) === Number(item.preco)
      );
    });

    if (origemCatalogo && categoria === 'peca') {
      const estoqueDisponivel = obterEstoqueDisponivelNoCatalogo(catalogoId);
      const qtdAtual = existente ? existente.qtd : 0;

      if (estoqueDisponivel !== null && estoqueDisponivel <= 0) {
        exibirErroItens(`"${item.nome}" está sem estoque disponível no catálogo.`);
        return false;
      }

      if (estoqueDisponivel !== null && qtdAtual >= estoqueDisponivel) {
        exibirErroItens(
          `Limite de estoque atingido para "${item.nome}" (${estoqueDisponivel}x disponível).`
        );
        return false;
      }
    }

    if (existente) {
      existente.qtd += 1;
    } else {
      itensOrcamento.push({
        id: item.id ?? Date.now() + Math.floor(Math.random() * 1000),
        catalogoId,
        origemCatalogo,
        nome: String(item.nome).trim(),
        modelo,
        categoria,
        tipo: tipoRotulo,
        preco: Number(item.preco) || 0,
        qtd: 1
      });
    }

    renderizarItensOrcamento();
    return true;
  }

  function renderizarItensOrcamento() {
    if (!listaItensEl) return;

    if (itensOrcamento.length === 0) {
      listaItensEl.innerHTML = '<p class="itens-vazio">Nenhum item adicionado ainda</p>';
      atualizarTotalGeral();
      return;
    }

    listaItensEl.innerHTML = itensOrcamento
      .map((item, index) => {
        const subtotalItem = Number(item.preco) * Number(item.qtd);
        const classeBadge = obterClasseBadge(item.categoria || item.tipo);
        const modeloHtml = item.modelo
          ? `<span class="item-modelo-texto">${escapeHtml(item.modelo)}</span>`
          : '';

        const estoqueDisp =
          item.origemCatalogo && item.categoria === 'peca'
            ? obterEstoqueDisponivelNoCatalogo(item.catalogoId)
            : null;
        const noLimite = estoqueDisp !== null && item.qtd >= estoqueDisp;

        return `
          <div class="orc-item">
            <div class="orc-item-top">
              <div class="orc-item-info">
                <span class="orc-item-nome">${escapeHtml(item.nome)}</span>
                ${modeloHtml}
              </div>
              <button
                type="button"
                class="btn-remover-item"
                data-remove-index="${index}"
                aria-label="Remover ${escapeHtml(item.nome)}"
                title="Remover item"
              >
                ${ICONE_LIXEIRA}
              </button>
            </div>
            <div class="orc-item-bottom">
              <span class="badge-tipo ${classeBadge}">${escapeHtml(item.tipo)}</span>
              <div class="qtd-stepper" aria-label="Quantidade de ${escapeHtml(item.nome)}">
                <button
                  type="button"
                  class="qtd-btn"
                  data-action="dec"
                  data-index="${index}"
                  aria-label="Diminuir quantidade"
                >−</button>
                <span class="qtd-valor valor-tabular">${item.qtd}</span>
                <button
                  type="button"
                  class="qtd-btn ${noLimite ? 'limite-atingido' : ''}"
                  data-action="inc"
                  data-index="${index}"
                  aria-label="Aumentar quantidade"
                  title="${noLimite ? 'Limite de estoque atingido' : 'Aumentar quantidade'}"
                >+</button>
              </div>
              <span class="orc-item-subtotal valor-tabular">${formatarMoeda(subtotalItem)}</span>
            </div>
          </div>
        `;
      })
      .join('');

    atualizarTotalGeral();
  }

  // Delegação de eventos para remover item e alterar quantidade (- / +)
  listaItensEl?.addEventListener('click', (event) => {
    const btnRemover = event.target.closest('[data-remove-index]');
    if (btnRemover) {
      const idx = Number(btnRemover.dataset.removeIndex);
      if (!Number.isNaN(idx)) {
        limparErroItens();
        itensOrcamento.splice(idx, 1);
        renderizarItensOrcamento();
      }
      return;
    }

    const btnQtd = event.target.closest('[data-action][data-index]');
    if (btnQtd) {
      const idx = Number(btnQtd.dataset.index);
      const acao = btnQtd.dataset.action;
      const item = itensOrcamento[idx];
      if (!item) return;

      limparErroItens();

      if (acao === 'inc') {
        if (item.origemCatalogo && item.categoria === 'peca') {
          const estoqueDisponivel = obterEstoqueDisponivelNoCatalogo(item.catalogoId);
          if (estoqueDisponivel !== null && item.qtd >= estoqueDisponivel) {
            exibirErroItens(
              `Limite de estoque atingido para "${item.nome}" (${estoqueDisponivel}x disponível).`
            );
            return;
          }
        }
        item.qtd += 1;
      } else if (acao === 'dec') {
        if (item.qtd > 1) {
          item.qtd -= 1;
        } else {
          itensOrcamento.splice(idx, 1);
        }
      }
      renderizarItensOrcamento();
    }
  });

  // Atualização em tempo real do desconto
  inputDesconto?.addEventListener('input', atualizarTotalGeral);

  // 4. Busca em tempo real no catálogo com dropdown rápido
  function renderizarDropdownCatalogo(termo) {
    if (!dropdownCatalogo) return;
    const consulta = termo.trim().toLowerCase();

    if (!consulta) {
      dropdownCatalogo.classList.add('hidden');
      dropdownCatalogo.innerHTML = '';
      return;
    }

    const resultados = obterCatalogoAtual().filter((item) => {
      const nome = String(item.nome || '').toLowerCase();
      const modelo = String(item.modelo || '').toLowerCase();
      const tipo = String(item.tipo || '').toLowerCase();
      return nome.includes(consulta) || modelo.includes(consulta) || tipo.includes(consulta);
    });

    if (resultados.length === 0) {
      dropdownCatalogo.innerHTML = '<div class="dropdown-vazio">Nenhum item encontrado no catálogo.</div>';
      dropdownCatalogo.classList.remove('hidden');
      return;
    }

    dropdownCatalogo.innerHTML = resultados
      .map((item) => {
        const ehPeca = item.categoria === 'peca';
        const classeBadge = obterClasseBadge(item.categoria);
        const esgotado = ehPeca && item.estoque <= 0;
        const modeloHtml = item.modelo
          ? `<span class="item-modelo-texto">${escapeHtml(item.modelo)}</span>`
          : '';
        const estoqueHtml = ehPeca
          ? `<span class="badge-estoque ${obterClasseEstoqueBadge(item.estoque)}">${
              item.estoque > 0 ? `${item.estoque}x` : 'Sem estoque'
            }</span>`
          : '';

        return `
          <button
            type="button"
            class="dropdown-item ${esgotado ? 'esgotado' : ''}"
            data-catalog-id="${escapeHtml(item.id)}"
            role="option"
            ${esgotado ? 'disabled' : ''}
          >
            <span class="dropdown-item-info">
              <span class="dropdown-item-nome">${escapeHtml(item.nome)}</span>
              ${modeloHtml}
              <span class="dropdown-item-meta">
                <span class="badge-tipo ${classeBadge}">${escapeHtml(item.tipo)}</span>
                ${estoqueHtml}
              </span>
            </span>
            <span class="dropdown-item-preco valor-tabular">${formatarMoeda(item.preco)}</span>
          </button>
        `;
      })
      .join('');

    dropdownCatalogo.classList.remove('hidden');
  }

  inputBuscaCatalogo?.addEventListener('input', () => {
    renderizarDropdownCatalogo(inputBuscaCatalogo.value);
  });

  inputBuscaCatalogo?.addEventListener('focus', () => {
    if (inputBuscaCatalogo.value.trim()) {
      renderizarDropdownCatalogo(inputBuscaCatalogo.value);
    }
  });

  dropdownCatalogo?.addEventListener('click', (event) => {
    const btnItem = event.target.closest('[data-catalog-id]');
    if (!btnItem || btnItem.disabled) return;

    const idSelecionado = btnItem.dataset.catalogId;
    const item = obterCatalogoAtual().find((c) => String(c.id) === String(idSelecionado));
    if (item) {
      adicionarItemAoOrcamento(item, true);
    }

    if (inputBuscaCatalogo) inputBuscaCatalogo.value = '';
    dropdownCatalogo.classList.add('hidden');
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.search-catalog-wrapper')) {
      dropdownCatalogo?.classList.add('hidden');
    }
  });

  // 5. Modal de Seleção de Peças / Serviços + Item Avulso
  function renderizarListaModalCatalogo(termo = '') {
    if (!modalListaCatalogo) return;
    const consulta = termo.trim().toLowerCase();
    const itens = obterCatalogoAtual().filter((item) => {
      if (!consulta) return true;
      const nome = String(item.nome || '').toLowerCase();
      const modelo = String(item.modelo || '').toLowerCase();
      const tipo = String(item.tipo || '').toLowerCase();
      return nome.includes(consulta) || modelo.includes(consulta) || tipo.includes(consulta);
    });

    if (itens.length === 0) {
      modalListaCatalogo.innerHTML =
        '<div class="dropdown-vazio">Nenhuma peça ou serviço encontrado no catálogo.</div>';
      return;
    }

    modalListaCatalogo.innerHTML = itens
      .map((item) => {
        const ehPeca = item.categoria === 'peca';
        const classeBadge = obterClasseBadge(item.categoria);
        const itemNoOrcamento = itensOrcamento.find(
          (o) => o.origemCatalogo && String(o.catalogoId) === String(item.id)
        );
        const qtdJaAdicionada = itemNoOrcamento ? itemNoOrcamento.qtd : 0;
        const esgotado = ehPeca && item.estoque <= 0;
        const noLimite = ehPeca && !esgotado && qtdJaAdicionada >= item.estoque;
        const modeloHtml = item.modelo
          ? `<span class="item-modelo-texto">${escapeHtml(item.modelo)}</span>`
          : '';
        const estoqueHtml = ehPeca
          ? `<span class="badge-estoque ${obterClasseEstoqueBadge(item.estoque)}">${
              item.estoque > 0 ? `${item.estoque}x` : 'Sem estoque'
            }</span>`
          : '';

        let textoBotao = '+ Incluir';
        if (esgotado) textoBotao = 'Esgotado';
        else if (noLimite) textoBotao = 'Limite';

        return `
          <div class="modal-catalog-row">
            <div class="modal-catalog-info">
              <span class="modal-catalog-nome">${escapeHtml(item.nome)}</span>
              ${modeloHtml}
              <div class="modal-catalog-meta">
                <span class="badge-tipo ${classeBadge}">${escapeHtml(item.tipo)}</span>
                ${estoqueHtml}
                <span class="modal-catalog-preco valor-tabular">${formatarMoeda(item.preco)}</span>
              </div>
            </div>
            <button
              type="button"
              class="btn-incluir-item"
              data-modal-incluir="${escapeHtml(item.id)}"
              ${esgotado || noLimite ? 'disabled' : ''}
            >
              ${textoBotao}
            </button>
          </div>
        `;
      })
      .join('');
  }

  function abrirModalItens() {
    if (!modalItens) return;
    if (modalBuscaCatalogo) modalBuscaCatalogo.value = '';
    if (erroItemAvulso) {
      erroItemAvulso.textContent = '';
      erroItemAvulso.classList.remove('visible');
    }
    renderizarListaModalCatalogo('');
    modalItens.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    modalBuscaCatalogo?.focus();
  }

  function fecharModalItens() {
    if (!modalItens) return;
    modalItens.classList.add('hidden');
    document.body.style.overflow = '';
  }

  btnAbrirModalItens?.addEventListener('click', abrirModalItens);
  btnFecharModal?.addEventListener('click', fecharModalItens);

  modalItens?.addEventListener('click', (event) => {
    if (event.target === modalItens) {
      fecharModalItens();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      dropdownCatalogo?.classList.add('hidden');
      if (modalItens && !modalItens.classList.contains('hidden')) {
        fecharModalItens();
      }
    }
  });

  modalBuscaCatalogo?.addEventListener('input', () => {
    renderizarListaModalCatalogo(modalBuscaCatalogo.value);
  });

  modalListaCatalogo?.addEventListener('click', (event) => {
    const btnIncluir = event.target.closest('[data-modal-incluir]');
    if (!btnIncluir || btnIncluir.disabled) return;

    const idSelecionado = btnIncluir.dataset.modalIncluir;
    const item = obterCatalogoAtual().find((c) => String(c.id) === String(idSelecionado));
    if (!item) return;

    const incluido = adicionarItemAoOrcamento(item, true);
    if (!incluido) {
      renderizarListaModalCatalogo(modalBuscaCatalogo?.value || '');
      return;
    }

    btnIncluir.textContent = 'Adicionado ✓';
    btnIncluir.classList.add('adicionado');
    setTimeout(() => {
      renderizarListaModalCatalogo(modalBuscaCatalogo?.value || '');
    }, 600);
  });

  // Sincronia automática quando o catálogo muda na aba Catálogo
  window.addEventListener('catalogoAtualizado', () => {
    if (modalItens && !modalItens.classList.contains('hidden')) {
      renderizarListaModalCatalogo(modalBuscaCatalogo?.value || '');
    }
    if (inputBuscaCatalogo && inputBuscaCatalogo.value.trim()) {
      renderizarDropdownCatalogo(inputBuscaCatalogo.value);
    }
    renderizarItensOrcamento();
  });

  // Formulário rápido de item avulso dentro do modal
  formItemAvulso?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (erroItemAvulso) {
      erroItemAvulso.textContent = '';
      erroItemAvulso.classList.remove('visible');
    }

    const nome = inputAvulsoNome?.value.trim() || '';
    const tipo = selectAvulsoTipo?.value || 'Peça';
    const preco = parseFloat(inputAvulsoPreco?.value);

    if (!nome) {
      if (erroItemAvulso) {
        erroItemAvulso.textContent = 'Informe o nome do item avulso.';
        erroItemAvulso.classList.add('visible');
      }
      inputAvulsoNome?.focus();
      return;
    }

    if (!Number.isFinite(preco) || preco < 0) {
      if (erroItemAvulso) {
        erroItemAvulso.textContent = 'Informe um valor válido em reais.';
        erroItemAvulso.classList.add('visible');
      }
      inputAvulsoPreco?.focus();
      return;
    }

    adicionarItemAoOrcamento({
      id: Date.now() + Math.floor(Math.random() * 1000),
      nome,
      tipo,
      preco
    });

    formItemAvulso.reset();
    fecharModalItens();
  });

  // 6. Helper compartilhado: Validar e Salvar Orçamento
  function salvarOrcamento() {
    let valido = true;

    const nomeCliente = inputClienteNome?.value.trim() || '';
    if (!nomeCliente) {
      inputClienteNome?.classList.add('input-error');
      if (erroClienteNome) {
        erroClienteNome.textContent = 'Informe o nome do cliente.';
        erroClienteNome.classList.add('visible');
      }
      inputClienteNome?.focus();
      valido = false;
    }

    if (itensOrcamento.length === 0) {
      exibirErroItens('Adicione pelo menos 1 item ao orçamento.');
      if (valido) {
        erroItensEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      valido = false;
    }

    // Validação final de estoque disponível para peças do catálogo
    if (valido) {
      for (const item of itensOrcamento) {
        if (item.origemCatalogo && item.categoria === 'peca') {
          const estoqueDisp = obterEstoqueDisponivelNoCatalogo(item.catalogoId);
          if (estoqueDisp !== null && item.qtd > estoqueDisp) {
            exibirErroItens(
              `Estoque insuficiente para "${item.nome}" (disponível: ${estoqueDisp}x).`
            );
            erroItensEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            valido = false;
            break;
          }
        }
      }
    }

    if (!valido) return null;

    const orcamentosExistentes = OrcaStorage.get(STORAGE_KEYS.ORCAMENTOS, []) || [];
    const { desconto, total } = calcularValores();
    const validadeNumero = Number(inputValidade?.value);

    const novoOrcamento = {
      id: Date.now(),
      numero: String(orcamentosExistentes.length + 1).padStart(3, '0'),
      data: new Date().toLocaleDateString('pt-BR'),
      validadeDias: Number.isFinite(validadeNumero) && validadeNumero > 0 ? validadeNumero : 7,
      cliente: {
        nome: nomeCliente,
        whatsapp: inputClienteWhatsapp?.value.trim() || ''
      },
      equipamento: inputEquipamento?.value.trim() || '',
      defeito: inputDefeito?.value.trim() || '',
      itens: itensOrcamento.map((item) => ({
        id: item.id,
        nome: item.nome,
        modelo: item.modelo || '',
        categoria: item.categoria || obterCategoriaItem(item),
        tipo: item.tipo,
        preco: Number(item.preco),
        qtd: Number(item.qtd)
      })),
      desconto,
      total,
      status: 'Pendente'
    };

    // Abate automático do estoque para peças originadas do catálogo
    const catalogoAtual = obterCatalogoAtual();
    let estoqueAlterado = false;

    itensOrcamento.forEach((itemOrc) => {
      if (itemOrc.origemCatalogo && itemOrc.categoria === 'peca') {
        const itemCat = catalogoAtual.find((c) => String(c.id) === String(itemOrc.catalogoId));
        if (itemCat && itemCat.categoria === 'peca') {
          itemCat.estoque = Math.max(0, (Number(itemCat.estoque) || 0) - Number(itemOrc.qtd || 1));
          estoqueAlterado = true;
        }
      }
    });

    if (estoqueAlterado) {
      OrcaStorage.set(STORAGE_KEYS.CATALOGO, catalogoAtual);
      window.dispatchEvent(new Event('catalogoAtualizado'));
    }

    orcamentosExistentes.push(novoOrcamento);
    OrcaStorage.set(STORAGE_KEYS.ORCAMENTOS, orcamentosExistentes);

    return novoOrcamento;
  }

  // 7. Ação: Gerar PDF (envia para imprimir.html via STORAGE_KEYS.IMPRESSAO)
  btnGerarPdf?.addEventListener('click', () => {
    const orcamento = salvarOrcamento();
    if (!orcamento) return;

    OrcaStorage.set(STORAGE_KEYS.IMPRESSAO, orcamento);
    window.location.href = 'imprimir.html';
  });

  // 8. Ação: Enviar WhatsApp
  btnEnviarWhatsapp?.addEventListener('click', () => {
    const orcamento = salvarOrcamento();
    if (!orcamento) return;

    const nomeEmpresa = usuario.empresa?.nome || usuario.nome || 'OrçaFácil';
    const garantia = usuario.empresa?.garantia || nichoConfig.garantiaPadrao;

    const linhas = [
      `*${nomeEmpresa}*`,
      `📋 *Orçamento #${orcamento.numero}* (${orcamento.data})`,
      '',
      `*Cliente:* ${orcamento.cliente.nome}`
    ];

    if (orcamento.equipamento) {
      linhas.push(`*${nichoConfig.labelEquipamento}:* ${orcamento.equipamento}`);
    }
    if (orcamento.defeito) {
      linhas.push(`*Defeito Relatado:* ${orcamento.defeito}`);
    }

    linhas.push('', '*Itens do Orçamento:*');
    orcamento.itens.forEach((item) => {
      const subtotalItem = formatarMoeda(item.preco * item.qtd);
      linhas.push(`• ${item.qtd}x ${item.nome} (${item.tipo}) — ${subtotalItem}`);
    });

    if (orcamento.desconto > 0) {
      linhas.push('', `*Desconto:* -${formatarMoeda(orcamento.desconto)}`);
    }

    linhas.push(
      `*Total Geral:* ${formatarMoeda(orcamento.total)}`,
      `*Validade:* ${orcamento.validadeDias} dias`,
      '',
      `_${garantia}_`
    );

    const textoCodificado = encodeURIComponent(linhas.join('\n'));
    const digitosTelefone = orcamento.cliente.whatsapp.replace(/\D/g, '');
    let urlWhatsapp = `https://wa.me/?text=${textoCodificado}`;

    if (digitosTelefone.length >= 10) {
      const numeroComDdi = digitosTelefone.startsWith('55')
        ? digitosTelefone
        : `55${digitosTelefone}`;
      urlWhatsapp = `https://wa.me/${numeroComDdi}?text=${textoCodificado}`;
    }

    window.open(urlWhatsapp, '_blank', 'noopener,noreferrer');
  });

  // Inicialização visual do total
  atualizarTotalGeral();
});
