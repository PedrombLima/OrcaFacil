// Chaves padronizadas do localStorage (NÃO alterar nomes sem avisar o squad)
const STORAGE_KEYS = {
  TEMA: 'orcafacil_tema',               // 'light' | 'dark'
  USUARIO: 'orcafacil_usuario',         // Objeto com dados do prestador e empresa
  CATALOGO: 'orcafacil_catalogo',       // Array de itens { id, nome, tipo, preco }
  ORCAMENTOS: 'orcafacil_orcamentos',   // Array de orçamentos salvos
  IMPRESSAO: 'orcafacil_print_atual'    // Objeto do orçamento enviado para imprimir.html
};

// Configuração dinâmica por Ramo de Atuação
const NICHOS_CONFIG = {
  assistencia: {
    id: 'assistencia',
    titulo: 'Assistência Técnica',
    labelEquipamento: 'Aparelho / Modelo',
    placeholderEquipamento: 'Ex: iPhone 13 - Preto',
    garantiaPadrao: 'Garantia de 90 dias para peças substituídas e serviços executados, conforme Art. 26 do CDC. Não cobre mau uso, quedas ou contato com líquidos.',
    catalogoInicial: [
      { id: 1, nome: 'Tela Frontal OLED', modelo: 'iPhone 13 / 13 Pro - Preto', categoria: 'peca', estoque: 5, preco: 380.00 },
      { id: 2, nome: 'Mão de Obra Técnica', modelo: 'Diagnóstico e instalação especializada', categoria: 'servico', estoque: null, preco: 120.00 },
      { id: 3, nome: 'Bateria Interna Original', modelo: 'Samsung Galaxy S21 / S22 (4000mAh)', categoria: 'peca', estoque: 8, preco: 150.00 },
      { id: 4, nome: 'Reparo Conector de Carga', modelo: 'Solda e substituição USB-C / Lightning', categoria: 'servico', estoque: null, preco: 110.00 }
    ]
  },
  mecanica: {
    id: 'mecanica',
    titulo: 'Oficina Mecânica',
    labelEquipamento: 'Veículo / Placa',
    placeholderEquipamento: 'Ex: Onix 1.0 - ABC-1D23',
    garantiaPadrao: 'Garantia de 90 dias ou 5.000 km (o que ocorrer primeiro) sobre os serviços executados e peças fornecidas pela oficina.',
    catalogoInicial: [
      { id: 1, nome: 'Troca de Óleo + Filtro', tipo: 'Peça', preco: 220.00 },
      { id: 2, nome: 'Mão de Obra Mecânica (Hora)', tipo: 'Serviço', preco: 140.00 },
      { id: 3, nome: 'Jogo Pastilhas de Freio', tipo: 'Peça', preco: 180.00 },
      { id: 4, nome: 'Alinhamento e Balanceamento', tipo: 'Serviço', preco: 100.00 }
    ]
  }
};

// Helpers compartilhados por todas as páginas
const OrcaStorage = {
  get(key, fallback = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

// Formatação padrão de moeda (R$ 1.250,00)
function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

// Controle global do Tema Claro / Escuro (carrega automático em todas as páginas)
function aplicarTemaSalvo() {
  const tema = localStorage.getItem(STORAGE_KEYS.TEMA) || 'light';
  document.body.classList.toggle('dark-mode', tema === 'dark');
}

function alternarTema() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem(STORAGE_KEYS.TEMA, isDark ? 'dark' : 'light');
  return isDark;
}

document.addEventListener('DOMContentLoaded', aplicarTemaSalvo);