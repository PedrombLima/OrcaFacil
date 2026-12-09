<div align="center">

# OrçaFácil

**Orçamentos técnicos rápidos, profissionais e prontos para envio direto da bancada.**

![Status](https://img.shields.io/badge/Status-Conclu%C3%ADdo_(MVP)-16A34A?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=1C1917)
![Figma](https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white)
![Lucide Icons](https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge)
![Mobile First](https://img.shields.io/badge/Design-Mobile_First-1C1917?style=for-the-badge)

</div>

---

## Sobre o Projeto

O **OrçaFácil** é uma aplicação web mobile-first desenvolvida para MEIs, prestadores de serviços autônomos e pequenas oficinas (como assistências técnicas e oficinas mecânicas) que perdem vendas pela demora em formalizar orçamentos no dia a dia.

Prestadores de serviços de pequeno porte costumam atender clientes pelo WhatsApp enquanto trabalham na bancada. Enviar valores soltos por mensagem passa pouca credibilidade, mas parar o serviço para preencher planilhas ou sistemas complexos atrasa o atendimento e faz o cliente fechar com o concorrente. O **OrçaFácil** reduz a criação de um orçamento formal a menos de um minuto, direto pelo navegador do celular ou computador.

---

## Principais Recursos

- **Fluxo de Acesso e Onboarding MVP:** Login, recuperação de senha, cadastro comercial em 2 etapas com validação de maioridade (+18) e adaptação por ramo de atuação (*Assistência Técnica* funcional no MVP; *Oficina Mecânica* e *Marcenaria* sinalizadas para expansão).
- **Montagem Ágil de Orçamentos:** Busca instantânea no catálogo, inclusão de peças e serviços avulsos, aplicação de descontos e cálculo automático de subtotal, valor total e data limite de validade.
- **Catálogo e Controle de Estoque:** Cadastro de peças (com modelo/descrição e quantidade disponível) e serviços, com baixa automática do estoque ao emitir um orçamento.
- **Geração de PDF Comercial (A4):** Documento padronizado em página única A4 (com tema claro forçado na impressão, dados cadastrais da empresa, termos de garantia e campos de assinatura), pronto para impressão ou envio.
- **Envio Direto via WhatsApp:** Compartilhamento instantâneo do resumo do orçamento estruturado para aprovação rápida do cliente.
- **Histórico e Indicadores Financeiros:** Acompanhamento em tempo real de **Total Orçado** vs. **Total Aprovado**, alternância interativa de status (*Pendente*, *Aprovado* e *Recusado*) e reabertura rápida de PDFs.
- **Tema Claro e Escuro:** Interface com alternância dinâmica de tema persistida no navegador para boa legibilidade tanto em ambientes externos quanto em bancadas internas.

---

## Arquitetura e Tecnologias

- **HTML5 & CSS3:** Arquitetura Multi-Page Application (MPA) com Design Tokens centralizados (`css/variables.css`) e layout responsivo mobile-first.
- **JavaScript (ES6+):** Manipulação de DOM desacoplada, contrato unificado de dados (`js/config.js`) e persistência local sem necessidade de back-end via `localStorage` e `sessionStorage`.
- **Lucide Icons:** Iconografia vetorial adaptável automaticamente aos temas claro e escuro via `currentColor`.

---

## Estrutura do Projeto

```text
OrcaFacil/
├── css/
│   ├── variables.css   # Tokens de cores, tipografia e temas (Claro/Escuro)
│   ├── global.css      # Reset, botões, inputs e componentes base
│   ├── auth.css        # Estilos de Login, Onboarding e Cadastro
│   ├── app.css         # Estilos do painel (Novo Orçamento, Catálogo e Histórico)
│   └── prints.css      # Layout A4 e regras de impressão (@media print)
├── html/
│   ├── index.html            # Tela de Login
│   ├── onboarding.html       # Seletor de nicho (MVP)
│   ├── cadastro.html         # Cadastro em 2 etapas
│   ├── recuperar-senha.html  # Redefinição de senha
│   ├── app.html              # Painel principal (3 abas)
│   └── imprimir.html         # Folha comercial A4 / PDF
├── js/
│   ├── config.js       # Contrato de dados, chaves de storage e configurações de nicho
│   ├── auth.js         # Autenticação, tema e validações
│   ├── orçamento.js    # Montagem de proposta, cálculos e baixa de estoque
│   ├── gestao.js       # CRUD do catálogo, dados da empresa e histórico
│   └── print.js        # Preenchimento dinâmico do documento A4
└── README.md
```

---

## Como rodar localmente

1. Clone o repositório:
   ```bash
   git clone [https://github.com/PedrombLima/OrcaFacil.git](https://github.com/PedrombLima/OrcaFacil.git)
   ```
2. Entre na pasta do projeto e abra o arquivo `html/index.html` no navegador (ou utilize a extensão **Live Server** no VS Code).
