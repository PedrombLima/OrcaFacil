// Lógica de Impressão / Geração de PDF A4 — OrçaFácil

function formatarDataBR(dataObj) {
  const dia = String(dataObj.getDate()).padStart(2, '0');
  const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
  const ano = dataObj.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

function calcularDataValidade(dataEmissaoStr, validadeDias) {
  const dias = Math.max(1, Number(validadeDias) || 7);
  let dataBase = new Date();

  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(dataEmissaoStr || '').trim());
  if (match) {
    const dia = Number(match[1]);
    const mes = Number(match[2]);
    const ano = Number(match[3]);
    const parsed = new Date(ano, mes - 1, dia);
    if (
      parsed.getFullYear() === ano &&
      parsed.getMonth() === mes - 1 &&
      parsed.getDate() === dia
    ) {
      dataBase = parsed;
    }
  }

  const dataLimite = new Date(dataBase.getTime());
  dataLimite.setDate(dataLimite.getDate() + dias);
  return {
    dias,
    dataEmissaoFormatada: formatarDataBR(dataBase),
    dataLimiteFormatada: formatarDataBR(dataLimite)
  };
}

function textoOuNaoInformado(valor) {
  const limpo = String(valor ?? '').trim();
  return limpo || 'Não informado';
}

function definirTexto(id, texto) {
  const el = document.getElementById(id);
  if (el) el.textContent = texto;
}

document.addEventListener('DOMContentLoaded', () => {
  const usuario = OrcaStorage.get(STORAGE_KEYS.USUARIO);
  const orcamentos = OrcaStorage.get(STORAGE_KEYS.ORCAMENTOS) || [];

  const params = new URLSearchParams(window.location.search);
  const idUrl = params.get('id');
  const idSession = sessionStorage.getItem('orcamento_impressao_id');
  const idSelecionado = idUrl || idSession;

  let orcamento = null;

  if (idSelecionado && Array.isArray(orcamentos)) {
    orcamento = orcamentos.find((item) => String(item.id) === String(idSelecionado)) || null;
  }

  if (!orcamento && Array.isArray(orcamentos) && orcamentos.length > 0) {
    orcamento = orcamentos[orcamentos.length - 1];
  }

  if (!orcamento) {
    orcamento = OrcaStorage.get(STORAGE_KEYS.IMPRESSAO);
  }

  if (!usuario || !orcamento) {
    window.location.replace('app.html');
    return;
  }

  const ramo = usuario.ramo && NICHOS_CONFIG[usuario.ramo] ? usuario.ramo : 'assistencia';
  const nichoConfig = NICHOS_CONFIG[ramo];

  const nomeEmpresa = textoOuNaoInformado(usuario.empresa?.nome || usuario.nome);
  const documentoEmpresa = textoOuNaoInformado(usuario.empresa?.documento);
  const telefoneEmpresa = textoOuNaoInformado(usuario.empresa?.whatsapp);
  const numeroOrcamento = String(orcamento.numero || '001').padStart(3, '0');

  const { dias, dataEmissaoFormatada, dataLimiteFormatada } = calcularDataValidade(
    orcamento.data,
    orcamento.validadeDias
  );

  // Atualiza <title> da página para nome amigável ao salvar PDF
  document.title = `Orçamento #${numeroOrcamento} - ${nomeEmpresa}`;

  // Cabeçalho do documento
  definirTexto('doc-empresa-nome', nomeEmpresa);
  definirTexto('doc-empresa-documento', documentoEmpresa);
  definirTexto('doc-empresa-telefone', telefoneEmpresa);
  definirTexto('doc-numero', numeroOrcamento);
  definirTexto('doc-emissao', dataEmissaoFormatada);
  definirTexto(
    'doc-validade',
    `${dias} ${dias === 1 ? 'dia' : 'dias'} · até ${dataLimiteFormatada}`
  );

  // Dados do cliente e equipamento
  definirTexto('doc-cliente-nome', textoOuNaoInformado(orcamento.cliente?.nome));
  definirTexto('doc-cliente-whatsapp', textoOuNaoInformado(orcamento.cliente?.whatsapp));
  definirTexto('doc-label-equipamento', nichoConfig.labelEquipamento);
  definirTexto('doc-equipamento', textoOuNaoInformado(orcamento.equipamento));
  definirTexto('doc-defeito', textoOuNaoInformado(orcamento.defeito));

  // Itens do orçamento
  const tbody = document.getElementById('doc-itens-body');
  const itens = Array.isArray(orcamento.itens) ? orcamento.itens : [];
  let subtotalBruto = 0;

  if (tbody) {
    tbody.textContent = '';

    itens.forEach((item) => {
      const preco = Number(item.preco) || 0;
      const qtd = Number(item.qtd) || 1;
      const subtotalItem = preco * qtd;
      subtotalBruto += subtotalItem;

      const tr = document.createElement('tr');

      const tdDesc = document.createElement('td');
      tdDesc.className = 'col-desc';
      tdDesc.textContent = textoOuNaoInformado(item.nome);

      const tdTipo = document.createElement('td');
      tdTipo.className = 'col-tipo';
      tdTipo.textContent = textoOuNaoInformado(item.tipo || 'Serviço');

      const tdQtd = document.createElement('td');
      tdQtd.className = 'col-qtd valor-tabular';
      tdQtd.textContent = String(qtd);

      const tdUnit = document.createElement('td');
      tdUnit.className = 'col-unit valor-tabular';
      tdUnit.textContent = formatarMoeda(preco);

      const tdSub = document.createElement('td');
      tdSub.className = 'col-sub valor-tabular';
      tdSub.textContent = formatarMoeda(subtotalItem);

      tr.append(tdDesc, tdTipo, tdQtd, tdUnit, tdSub);
      tbody.appendChild(tr);
    });
  }

  // Totais
  const desconto = Math.max(0, Number(orcamento.desconto) || 0);
  const totalFinal =
    orcamento.total !== undefined && Number.isFinite(Number(orcamento.total))
      ? Math.max(0, Number(orcamento.total))
      : Math.max(0, subtotalBruto - desconto);

  definirTexto('doc-subtotal', formatarMoeda(subtotalBruto));
  definirTexto('doc-desconto', formatarMoeda(desconto));
  definirTexto('doc-total', formatarMoeda(totalFinal));

  // Termos de Garantia
  const garantiaTexto =
    String(usuario.empresa?.garantia || '').trim() || nichoConfig.garantiaPadrao;
  definirTexto('doc-garantia', garantiaTexto);

  // Botão Imprimir / Salvar PDF
  const btnImprimir = document.getElementById('btn-imprimir');
  btnImprimir?.addEventListener('click', () => {
    window.print();
  });

  if (window.lucide) {
    lucide.createIcons();
  }
});
