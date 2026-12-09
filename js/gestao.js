// Lógica da Aba Catálogo (com Modelo e Controle de Estoque) e Configuração da Empresa — OrçaFácil

(() => {
  const ESTOQUE_PADRAO_MIGRACAO = 5;

  const ICONE_LIXEIRA_CAT = `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
      <path d="M10 11v6"></path>
      <path d="M14 11v6"></path>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
    </svg>
  `;

  function escaparTexto(texto) {
    return String(texto ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolverCategoria(item) {
    if (item?.categoria === 'peca' || item?.categoria === 'servico') {
      return item.categoria;
    }
    const tipoNorm = String(item?.tipo || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    return tipoNorm === 'servico' ? 'servico' : 'peca';
  }

  function rotuloCategoria(categoria) {
    return categoria === 'servico' ? 'Serviço' : 'Peça';
  }

  const MIGRACAO_ITENS_LEGADOS = {
    'Troca de Tela Frontal': {
      nome: 'Tela Frontal OLED',
      modelo: 'iPhone 13 / 13 Pro - Preto',
      categoria: 'peca',
      estoque: 5
    },
    'Troca de Bateria': {
      nome: 'Bateria Interna Original',
      modelo: 'Samsung Galaxy S21 / S22 (4000mAh)',
      categoria: 'peca',
      estoque: 8
    },
    'Mão de Obra Técnica': {
      nome: 'Mão de Obra Técnica',
      modelo: 'Diagnóstico e instalação especializada',
      categoria: 'servico',
      estoque: null
    },
    'Reparo Conector de Carga': {
      nome: 'Reparo Conector de Carga',
      modelo: 'Solda e substituição USB-C / Lightning',
      categoria: 'servico',
      estoque: null
    }
  };

  function normalizarItemCatalogo(item) {
    const nomeOriginal = String(item?.nome || '').trim();
    const modeloOriginal = String(item?.modelo || '').trim();
    const legado = !modeloOriginal ? MIGRACAO_ITENS_LEGADOS[nomeOriginal] : null;

    if (legado) {
      return {
        id: item?.id ?? Date.now() + Math.floor(Math.random() * 1000),
        nome: legado.nome,
        modelo: legado.modelo,
        categoria: legado.categoria,
        tipo: rotuloCategoria(legado.categoria),
        estoque: legado.estoque,
        preco: Number(item?.preco) || 0
      };
    }

    const categoria = resolverCategoria(item);
    let estoque = null;

    if (categoria === 'peca') {
      if (item?.estoque !== undefined && item?.estoque !== null && Number.isFinite(Number(item.estoque))) {
        estoque = Math.max(0, Math.floor(Number(item.estoque)));
      } else {
        estoque = ESTOQUE_PADRAO_MIGRACAO;
      }
    }

    return {
      id: item?.id ?? Date.now() + Math.floor(Math.random() * 1000),
      nome: nomeOriginal,
      modelo: modeloOriginal,
      categoria,
      tipo: rotuloCategoria(categoria),
      estoque,
      preco: Number(item?.preco) || 0
    };
  }

  function obterCatalogoMigrado() {
    const bruto = OrcaStorage.get(STORAGE_KEYS.CATALOGO, []);
    if (!Array.isArray(bruto)) return [];

    let precisouMigrar = false;
    const migrado = bruto.map((item) => {
      const normalizado = normalizarItemCatalogo(item);
      if (
        item?.nome !== normalizado.nome ||
        item?.modelo !== normalizado.modelo ||
        item?.categoria !== normalizado.categoria ||
        (normalizado.categoria === 'peca' && item?.estoque !== normalizado.estoque) ||
        (normalizado.categoria === 'servico' && item?.estoque !== null)
      ) {
        precisouMigrar = true;
      }
      return normalizado;
    });

    if (precisouMigrar) {
      OrcaStorage.set(STORAGE_KEYS.CATALOGO, migrado);
    }

    return migrado;
  }

  function classeBadgeEstoque(estoque) {
    if (estoque <= 0) return 'esgotado';
    if (estoque <= 2) return 'baixo';
    return '';
  }

  function mascaraWhatsappEmpresa(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    if (digitos.length === 0) return '';
    if (digitos.length <= 2) return `(${digitos}`;
    if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    if (digitos.length <= 10) {
      return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  function mascaraDocumentoEmpresa(valor) {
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

  document.addEventListener('DOMContentLoaded', () => {
    const formNovoCatalogo = document.getElementById('form-novo-catalogo');
    const inputCatNome = document.getElementById('cat-nome');
    const erroCatNome = document.getElementById('erro-cat-nome');
    const inputCatModelo = document.getElementById('cat-modelo');
    const gridPrecoEstoque = document.getElementById('cat-preco-estoque-grid');
    const grupoCatEstoque = document.getElementById('grupo-cat-estoque');
    const inputCatEstoque = document.getElementById('cat-estoque');
    const erroCatEstoque = document.getElementById('erro-cat-estoque');
    const inputCatPreco = document.getElementById('cat-preco');
    const erroCatPreco = document.getElementById('erro-cat-preco');
    const botoesCategoria = document.querySelectorAll('.segmented-btn[data-categoria]');
    const contadorEl = document.getElementById('catalogo-contador');
    const listaCatalogoEl = document.getElementById('lista-catalogo-itens');

    // Elementos do Modal de Empresa
    const btnAbrirModalEmpresa = document.getElementById('btn-abrir-modal-empresa');
    const modalEmpresa = document.getElementById('modal-empresa');
    const btnFecharModalEmpresa = document.getElementById('btn-fechar-modal-empresa');
    const btnCancelarEmpresa = document.getElementById('btn-cancelar-empresa');
    const formConfigEmpresa = document.getElementById('form-config-empresa');
    const inputEmpNome = document.getElementById('emp-nome');
    const erroEmpNome = document.getElementById('erro-emp-nome');
    const inputEmpWhatsapp = document.getElementById('emp-whatsapp');
    const inputEmpDocumento = document.getElementById('emp-documento');
    const textareaEmpGarantia = document.getElementById('emp-garantia');
    const feedbackModalEmpresa = document.getElementById('feedback-modal-empresa');
    const feedbackEmpresaSalva = document.getElementById('feedback-empresa-salva');

    if (!formNovoCatalogo || !listaCatalogoEl) return;

    let categoriaSelecionada = 'peca';
    let timeoutFeedbackExterno = null;
    let timeoutFecharModal = null;

    function salvarCatalogo(novaLista) {
      OrcaStorage.set(STORAGE_KEYS.CATALOGO, novaLista);
      window.dispatchEvent(new Event('catalogoAtualizado'));
      renderizarCatalogo();
    }

    function limparErroCampo(inputEl, erroEl) {
      inputEl?.classList.remove('input-error');
      if (erroEl) {
        erroEl.textContent = '';
        erroEl.classList.remove('visible');
      }
    }

    function mostrarErroCampo(inputEl, erroEl, mensagem) {
      inputEl?.classList.add('input-error');
      if (erroEl) {
        erroEl.textContent = mensagem;
        erroEl.classList.add('visible');
      }
    }

    function definirCategoriaSelecionada(novaCategoria) {
      categoriaSelecionada = novaCategoria === 'servico' ? 'servico' : 'peca';
      const ehServico = categoriaSelecionada === 'servico';

      botoesCategoria.forEach((btn) => {
        const ativo = btn.dataset.categoria === categoriaSelecionada;
        btn.classList.toggle('active', ativo);
        btn.setAttribute('aria-checked', String(ativo));
      });

      grupoCatEstoque?.classList.toggle('hidden', ehServico);
      gridPrecoEstoque?.classList.toggle('single-col', ehServico);

      if (inputCatEstoque) {
        inputCatEstoque.required = !ehServico;
        if (!ehServico && (!inputCatEstoque.value || Number(inputCatEstoque.value) < 1)) {
          inputCatEstoque.value = '1';
        }
      }

      limparErroCampo(inputCatEstoque, erroCatEstoque);
    }

    botoesCategoria.forEach((btn) => {
      btn.addEventListener('click', () => {
        definirCategoriaSelecionada(btn.dataset.categoria);
      });
    });

    inputCatNome?.addEventListener('input', () => limparErroCampo(inputCatNome, erroCatNome));
    inputCatEstoque?.addEventListener('input', () =>
      limparErroCampo(inputCatEstoque, erroCatEstoque)
    );
    inputCatPreco?.addEventListener('input', () => limparErroCampo(inputCatPreco, erroCatPreco));

    // Renderizar lista de itens cadastrados + contador
    function renderizarCatalogo() {
      const catalogo = obterCatalogoMigrado();

      if (contadorEl) {
        contadorEl.textContent = String(catalogo.length);
      }

      if (catalogo.length === 0) {
        listaCatalogoEl.innerHTML =
          '<p class="catalogo-vazio">Nenhum item cadastrado no catálogo ainda.</p>';
        return;
      }

      listaCatalogoEl.innerHTML = catalogo
        .map((item) => {
          const ehPeca = item.categoria === 'peca';
          const badgeCategoria = ehPeca ? 'badge-peca' : 'badge-servico';
          const rotulo = rotuloCategoria(item.categoria);
          const modeloHtml = item.modelo
            ? `<span class="card-catalogo-modelo">${escaparTexto(item.modelo)}</span>`
            : '';

          let badgeEstoqueHtml = '';
          if (ehPeca) {
            const qtdEstoque = Math.max(0, Number(item.estoque) || 0);
            const textoEstoque = qtdEstoque > 0 ? `${qtdEstoque}x` : '0x · Sem estoque';
            const classeQtd = classeBadgeEstoque(qtdEstoque);
            badgeEstoqueHtml = `<span class="badge-estoque ${classeQtd}">${textoEstoque}</span>`;
          }

          return `
            <article class="card-catalogo-item">
              <div class="card-catalogo-top">
                <div class="card-catalogo-header-info">
                  <span class="card-catalogo-nome">${escaparTexto(item.nome)}</span>
                  ${modeloHtml}
                </div>
                <button
                  type="button"
                  class="btn-excluir-catalogo"
                  data-excluir-id="${escaparTexto(item.id)}"
                  aria-label="Excluir ${escaparTexto(item.nome)}"
                  title="Excluir item"
                >
                  ${ICONE_LIXEIRA_CAT}
                </button>
              </div>
              <div class="card-catalogo-bottom">
                <div class="card-catalogo-badges">
                  <span class="badge-tipo ${badgeCategoria}">${rotulo}</span>
                  ${badgeEstoqueHtml}
                </div>
                <span class="card-catalogo-preco valor-tabular">${formatarMoeda(item.preco)}</span>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // Adicionar novo item no catálogo
    formNovoCatalogo.addEventListener('submit', (event) => {
      event.preventDefault();
      limparErroCampo(inputCatNome, erroCatNome);
      limparErroCampo(inputCatEstoque, erroCatEstoque);
      limparErroCampo(inputCatPreco, erroCatPreco);

      const nome = inputCatNome.value.trim();
      const modelo = inputCatModelo?.value.trim() || '';
      const preco = parseFloat(inputCatPreco.value);
      const ehPeca = categoriaSelecionada === 'peca';
      const estoqueInt = parseInt(inputCatEstoque?.value, 10);

      let valido = true;

      if (!nome) {
        mostrarErroCampo(inputCatNome, erroCatNome, 'Informe o nome da peça ou serviço.');
        valido = false;
      }

      if (ehPeca && (!Number.isFinite(estoqueInt) || estoqueInt < 1)) {
        mostrarErroCampo(inputCatEstoque, erroCatEstoque, 'Informe uma quantidade mínima de 1.');
        valido = false;
      }

      if (!Number.isFinite(preco) || preco < 0) {
        mostrarErroCampo(inputCatPreco, erroCatPreco, 'Informe um preço unitário válido.');
        valido = false;
      }

      if (!valido) return;

      const catalogoAtual = obterCatalogoMigrado();
      const novoItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        nome,
        modelo,
        categoria: categoriaSelecionada,
        tipo: rotuloCategoria(categoriaSelecionada),
        estoque: ehPeca ? estoqueInt : null,
        preco
      };

      catalogoAtual.unshift(novoItem);
      salvarCatalogo(catalogoAtual);

      formNovoCatalogo.reset();
      if (inputCatEstoque) inputCatEstoque.value = '1';
      definirCategoriaSelecionada('peca');
      inputCatNome.focus();
    });

    // Excluir item do catálogo
    listaCatalogoEl.addEventListener('click', (event) => {
      const btnExcluir = event.target.closest('[data-excluir-id]');
      if (!btnExcluir) return;

      const idParaExcluir = btnExcluir.dataset.excluirId;
      const novaLista = obterCatalogoMigrado().filter(
        (item) => String(item.id) !== String(idParaExcluir)
      );
      salvarCatalogo(novaLista);
    });

    // ======================================================================
    // Modal: Configurar Dados da Minha Empresa (#modal-empresa)
    // ======================================================================

    function abrirModalEmpresa() {
      if (!modalEmpresa) return;
      clearTimeout(timeoutFecharModal);
      limparErroCampo(inputEmpNome, erroEmpNome);
      feedbackModalEmpresa?.classList.add('hidden');

      const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO) || {};
      const ramo = usuario.ramo && NICHOS_CONFIG[usuario.ramo] ? usuario.ramo : 'assistencia';
      const empresa = usuario.empresa || {};

      if (inputEmpNome) inputEmpNome.value = empresa.nome || usuario.nome || '';
      if (inputEmpWhatsapp) inputEmpWhatsapp.value = empresa.whatsapp || '';
      if (inputEmpDocumento) inputEmpDocumento.value = empresa.documento || '';
      if (textareaEmpGarantia) {
        textareaEmpGarantia.value = empresa.garantia || NICHOS_CONFIG[ramo].garantiaPadrao;
      }

      modalEmpresa.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      inputEmpNome?.focus();
    }

    function fecharModalEmpresa() {
      if (!modalEmpresa) return;
      clearTimeout(timeoutFecharModal);
      modalEmpresa.classList.add('hidden');
      document.body.style.overflow = '';
    }

    btnAbrirModalEmpresa?.addEventListener('click', abrirModalEmpresa);
    btnFecharModalEmpresa?.addEventListener('click', fecharModalEmpresa);
    btnCancelarEmpresa?.addEventListener('click', fecharModalEmpresa);

    modalEmpresa?.addEventListener('click', (event) => {
      if (event.target === modalEmpresa) {
        fecharModalEmpresa();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modalEmpresa && !modalEmpresa.classList.contains('hidden')) {
        fecharModalEmpresa();
      }
    });

    // Máscaras e limpeza de erro no modal de empresa
    inputEmpNome?.addEventListener('input', () => limparErroCampo(inputEmpNome, erroEmpNome));

    inputEmpWhatsapp?.addEventListener('input', () => {
      inputEmpWhatsapp.value = mascaraWhatsappEmpresa(inputEmpWhatsapp.value);
    });

    inputEmpDocumento?.addEventListener('input', () => {
      inputEmpDocumento.value = mascaraDocumentoEmpresa(inputEmpDocumento.value);
    });

    // Salvar dados da empresa no localStorage
    formConfigEmpresa?.addEventListener('submit', (event) => {
      event.preventDefault();
      limparErroCampo(inputEmpNome, erroEmpNome);

      const nomeEmpresa = inputEmpNome?.value.trim() || '';
      if (!nomeEmpresa) {
        mostrarErroCampo(inputEmpNome, erroEmpNome, 'Informe o nome da empresa ou assistência.');
        inputEmpNome?.focus();
        return;
      }

      const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO);
      if (!usuario) return;

      const ramo = usuario.ramo && NICHOS_CONFIG[usuario.ramo] ? usuario.ramo : 'assistencia';
      const garantiaTexto =
        textareaEmpGarantia?.value.trim() || NICHOS_CONFIG[ramo].garantiaPadrao;

      usuario.empresa = {
        ...(usuario.empresa || {}),
        nome: nomeEmpresa,
        whatsapp: inputEmpWhatsapp?.value.trim() || '',
        documento: inputEmpDocumento?.value.trim() || '',
        garantia: garantiaTexto
      };

      OrcaStorage.set(STORAGE_KEYS.USUARIO, usuario);
      window.dispatchEvent(new Event('empresaAtualizada'));

      feedbackModalEmpresa?.classList.remove('hidden');

      timeoutFecharModal = setTimeout(() => {
        fecharModalEmpresa();
        if (feedbackEmpresaSalva) {
          feedbackEmpresaSalva.classList.remove('hidden');
          clearTimeout(timeoutFeedbackExterno);
          timeoutFeedbackExterno = setTimeout(() => {
            feedbackEmpresaSalva.classList.add('hidden');
          }, 2600);
        }
      }, 650);
    });

    // ======================================================================
    // Aba Histórico (#tab-historico)
    // ======================================================================
    const totalOrcadoEl = document.getElementById('hist-total-orcado');
    const totalAprovadoEl = document.getElementById('hist-total-aprovado');
    const listaHistoricoEl = document.getElementById('lista-historico');
    const btnTabHistorico = document.querySelector('.tab-btn[data-tab="historico"]');

    const CICLO_STATUS = ['Pendente', 'Aprovado', 'Recusado'];

    function obterOrcamentosSalvos() {
      const lista = OrcaStorage.get(STORAGE_KEYS.ORCAMENTOS, []);
      return Array.isArray(lista) ? lista : [];
    }

    function classeStatusBadge(status) {
      if (status === 'Aprovado') return 'aprovado';
      if (status === 'Recusado') return 'recusado';
      return 'pendente';
    }

    function formatarDataRelativa(dataStr) {
      const texto = String(dataStr || '').trim();
      const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
      if (!match) return texto || 'Hoje';

      const dia = Number(match[1]);
      const mes = Number(match[2]);
      const ano = Number(match[3]);
      const dataItem = new Date(ano, mes - 1, dia);
      dataItem.setHours(0, 0, 0, 0);

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      const diffDias = Math.round((hoje.getTime() - dataItem.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDias === 0) return 'Hoje';
      if (diffDias === 1) return 'Ontem';

      return `${match[1]}/${match[2]}`;
    }

    function montarUrlWhatsappHistorico(orcamento) {
      const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO) || {};
      const ramo = usuario.ramo && NICHOS_CONFIG[usuario.ramo] ? usuario.ramo : 'assistencia';
      const nichoConfig = NICHOS_CONFIG[ramo];

      const nomeEmpresa = usuario.empresa?.nome || usuario.nome || 'OrçaFácil';
      const garantia = usuario.empresa?.garantia || nichoConfig.garantiaPadrao;
      const numero = String(orcamento.numero || '001').padStart(3, '0');
      const dataEmissao = orcamento.data || new Date().toLocaleDateString('pt-BR');
      const validadeDias = Number(orcamento.validadeDias) || 7;

      const linhas = [
        `*${nomeEmpresa}*`,
        `📋 *Orçamento #${numero}* (${dataEmissao})`,
        '',
        `*Cliente:* ${orcamento.cliente?.nome || 'Não informado'}`
      ];

      if (orcamento.equipamento) {
        linhas.push(`*${nichoConfig.labelEquipamento}:* ${orcamento.equipamento}`);
      }
      if (orcamento.defeito) {
        linhas.push(`*Defeito Relatado:* ${orcamento.defeito}`);
      }

      const itens = Array.isArray(orcamento.itens) ? orcamento.itens : [];
      if (itens.length > 0) {
        linhas.push('', '*Itens do Orçamento:*');
        itens.forEach((item) => {
          const qtd = Number(item.qtd) || 1;
          const preco = Number(item.preco) || 0;
          const tipoRotulo = item.tipo || rotuloCategoria(resolverCategoria(item));
          linhas.push(`• ${qtd}x ${item.nome} (${tipoRotulo}) — ${formatarMoeda(preco * qtd)}`);
        });
      }

      const desconto = Math.max(0, Number(orcamento.desconto) || 0);
      if (desconto > 0) {
        linhas.push('', `*Desconto:* -${formatarMoeda(desconto)}`);
      }

      linhas.push(
        `*Total Geral:* ${formatarMoeda(orcamento.total)}`,
        `*Validade:* ${validadeDias} ${validadeDias === 1 ? 'dia' : 'dias'}`,
        '',
        `_${garantia}_`
      );

      const textoCodificado = encodeURIComponent(linhas.join('\n'));
      const digitos = String(orcamento.cliente?.whatsapp || '').replace(/\D/g, '');

      if (digitos.length >= 10) {
        const telefoneComDdi = digitos.startsWith('55') ? digitos : `55${digitos}`;
        return `https://wa.me/${telefoneComDdi}?text=${textoCodificado}`;
      }

      return `https://wa.me/?text=${textoCodificado}`;
    }

    function renderizarHistorico() {
      if (!listaHistoricoEl) return;

      const orcamentos = obterOrcamentosSalvos();

      const totalOrcado = orcamentos.reduce((acc, item) => acc + (Number(item.total) || 0), 0);
      const totalAprovado = orcamentos
        .filter((item) => item.status === 'Aprovado')
        .reduce((acc, item) => acc + (Number(item.total) || 0), 0);

      if (totalOrcadoEl) totalOrcadoEl.textContent = formatarMoeda(totalOrcado);
      if (totalAprovadoEl) totalAprovadoEl.textContent = formatarMoeda(totalAprovado);

      if (orcamentos.length === 0) {
        listaHistoricoEl.innerHTML =
          '<p class="historico-vazio">Nenhum orçamento emitido ainda.</p>';
        return;
      }

      // Ordena do mais recente para o mais antigo
      const ordenados = [...orcamentos].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));

      listaHistoricoEl.innerHTML = ordenados
        .map((orc) => {
          const numero = String(orc.numero || '001').padStart(3, '0');
          const dataRel = formatarDataRelativa(orc.data);
          const statusAtual = CICLO_STATUS.includes(orc.status) ? orc.status : 'Pendente';
          const statusClasse = classeStatusBadge(statusAtual);
          const nomeCliente = orc.cliente?.nome || 'Cliente não informado';
          const equipamento = orc.equipamento || 'Equipamento não informado';

          return `
            <article class="card-historico">
              <div class="historico-card-top">
                <span class="historico-meta">#${escaparTexto(numero)} • ${escaparTexto(dataRel)}</span>
                <button
                  type="button"
                  class="badge-status badge-status--${statusClasse}"
                  data-status-id="${escaparTexto(orc.id)}"
                  title="Clique para alterar o status"
                  aria-label="Status ${statusAtual}. Clique para alterar."
                >
                  ${statusAtual}
                </button>
              </div>

              <h3 class="historico-cliente">${escaparTexto(nomeCliente)}</h3>
              <p class="historico-equipamento">${escaparTexto(equipamento)}</p>
              <p class="historico-valor valor-tabular">${formatarMoeda(orc.total)}</p>

              <div class="historico-card-actions">
                <button
                  type="button"
                  class="btn-historico-acao btn-reabrir-pdf"
                  data-pdf-id="${escaparTexto(orc.id)}"
                >
                  Reabrir PDF
                </button>
                <button
                  type="button"
                  class="btn-historico-acao btn-historico-whatsapp"
                  data-whatsapp-id="${escaparTexto(orc.id)}"
                >
                  WhatsApp
                </button>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // Delegação de eventos nos cards do Histórico (status, Reabrir PDF e WhatsApp)
    listaHistoricoEl?.addEventListener('click', (event) => {
      const btnStatus = event.target.closest('[data-status-id]');
      if (btnStatus) {
        const idAlvo = btnStatus.dataset.statusId;
        const orcamentos = obterOrcamentosSalvos();
        const item = orcamentos.find((o) => String(o.id) === String(idAlvo));
        if (!item) return;

        const idxAtual = CICLO_STATUS.indexOf(item.status);
        item.status = CICLO_STATUS[(idxAtual + 1) % CICLO_STATUS.length];

        OrcaStorage.set(STORAGE_KEYS.ORCAMENTOS, orcamentos);
        renderizarHistorico();
        return;
      }

      const btnPdf = event.target.closest('[data-pdf-id]');
      if (btnPdf) {
        const idAlvo = btnPdf.dataset.pdfId;
        sessionStorage.setItem('orcamento_impressao_id', String(idAlvo));
        window.location.href = 'imprimir.html';
        return;
      }

      const btnWhatsapp = event.target.closest('[data-whatsapp-id]');
      if (btnWhatsapp) {
        const idAlvo = btnWhatsapp.dataset.whatsappId;
        const orcamento = obterOrcamentosSalvos().find((o) => String(o.id) === String(idAlvo));
        if (!orcamento) return;

        const url = montarUrlWhatsappHistorico(orcamento);
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });

    // Sincronização imediata ao clicar na aba Histórico
    btnTabHistorico?.addEventListener('click', renderizarHistorico);

    // Inicialização
    definirCategoriaSelecionada('peca');
    renderizarCatalogo();
    renderizarHistorico();
    window.addEventListener('catalogoAtualizado', renderizarCatalogo);
  });
})();
