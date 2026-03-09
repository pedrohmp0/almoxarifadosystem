# Ideias de Design - Almoxarifado Pro

## Abordagem Escolhida: Enterprise Dark Minimal

### Design Movement
**Modernismo Industrial com Minimalismo Corporativo** - Inspirado em dashboards de engenharia, sistemas de controle industrial e interfaces de gestão de recursos críticos. Combina a precisão técnica de um painel de controle industrial com a elegância de um software corporativo moderno.

### Core Principles
1. **Clareza Hierárquica**: Informações críticas (alertas de estoque, reposições urgentes) destacam-se imediatamente através de cor e posicionamento
2. **Densidade Inteligente**: Uso eficiente de espaço sem parecer apertado - cada elemento tem propósito e respira
3. **Confiabilidade Visual**: Tema escuro profundo com acentos de cores quentes (âmbar, laranja) para alertas, transmitindo confiança e precisão
4. **Funcionalidade Sem Ornamentação**: Design limpo, sem decoração desnecessária - cada pixel serve à usabilidade

### Color Philosophy
- **Fundo Principal**: `#0f1419` (quase preto, com leve tom azulado) - transmite profundidade e foco
- **Superfícies Secundárias**: `#1a1f26` (cinza-azulado escuro) - para cards e painéis
- **Acentos Primários**: `#3b82f6` (azul corporativo) - ações principais, navegação
- **Alertas/Reposição**: `#f59e0b` (âmbar) - estoque baixo, itens para compra (não é agressivo como vermelho)
- **Status Positivo**: `#10b981` (verde esmeralda) - estoque adequado
- **Texto Principal**: `#f1f5f9` (branco frio) - legibilidade máxima
- **Texto Secundário**: `#94a3b8` (cinza-azulado) - hierarquia visual

### Layout Paradigm
- **Sidebar Fixa Esquerda**: Navegação persistente, colapsável em mobile
- **Grid Assimétrico no Dashboard**: Widgets de diferentes tamanhos (cards de 1x1, 2x1, 2x2) criando composição dinâmica
- **Painéis Fluidos**: Seções principais (Produtos, Movimentações, Lista de Compras) com layouts responsivos
- **Cabeçalho Sticky**: Barra superior com logo, busca e controles rápidos

### Signature Elements
1. **Indicadores de Status Visuais**: Pequenos círculos/badges coloridos (verde/âmbar/vermelho) ao lado de produtos para status de estoque
2. **Gráficos Minimalistas**: Linhas simples sem preenchimento excessivo, usando cores do sistema
3. **Cards com Bordas Sutis**: Bordas de 1px em `rgba(255,255,255,0.1)` para separação sem peso visual

### Interaction Philosophy
- **Feedback Imediato**: Hover states claros (fundo levemente mais claro, cursor muda)
- **Transições Suaves**: 200-300ms para mudanças de estado
- **Modais Elegantes**: Backdrop com blur, animação de entrada suave
- **Tooltips Informativos**: Aparecem ao hover, desaparecem ao sair

### Animation
- **Entrada de Página**: Fade-in suave (300ms) dos elementos principais
- **Hover em Cards**: Elevação sutil (box-shadow aumenta), fundo fica 5% mais claro
- **Transições de Abas**: Slide suave entre seções (250ms)
- **Carregamento**: Spinner minimalista com cores do sistema
- **Alertas de Reposição**: Pulse suave em âmbar para chamar atenção sem ser intrusivo

### Typography System
- **Títulos (H1-H2)**: `Poppins Bold` (700) - 28px/32px - presença forte
- **Subtítulos (H3-H4)**: `Poppins SemiBold` (600) - 18px/20px
- **Corpo (Body)**: `Inter Regular` (400) - 14px/16px - legibilidade
- **Labels/Pequeno**: `Inter Medium` (500) - 12px/14px - dados tabulares
- **Monospace (Códigos/IDs)**: `JetBrains Mono` - 12px - para códigos de produtos

---

## Estrutura de Dados do Sistema

### Categorias Padrão (Almoxarifado Industrial)
- EPIs (Equipamentos de Proteção Individual)
- EPCs (Equipamentos de Proteção Coletiva)
- Consumíveis
- Ferramentas
- Matérias-Primas
- Peças de Reposição

### Campos de Produto
- Código (único)
- Nome
- Categoria
- Unidade (kg, litro, unidade, metro, etc)
- Estoque Mínimo
- Estoque Atual
- Estoque Máximo
- Localização (prateleira/setor)
- Data da Última Movimentação
- Status (OK, Baixo, Crítico)

### Movimentações
- Tipo (Entrada, Saída, Ajuste)
- Produto
- Quantidade
- Data/Hora
- Responsável
- Motivo (Compra, Uso, Dano, Perda, etc)
- Observações

### Lista de Compras (Automática)
- Produtos com estoque ≤ (Mínimo + 10%)
- Quantidade Sugerida = Máximo - Atual
- Data de Criação
- Status (Pendente, Solicitado, Recebido)

---

## Componentes Principais

1. **Dashboard**: Visão geral com KPIs, gráficos de tendência, alertas
2. **Produtos**: Tabela com filtros, busca, edição inline
3. **Movimentações**: Histórico com filtros temporais
4. **Lista de Compras**: Gerada automaticamente, com status
5. **Configurações**: Gerenciar categorias, estoque mínimo/máximo
6. **Relatórios**: Gráficos de consumo, tendências

---

## Paleta de Cores Final

```
Primário: #3b82f6 (Azul)
Secundário: #1e293b (Cinza escuro)
Sucesso: #10b981 (Verde)
Aviso: #f59e0b (Âmbar)
Crítico: #ef4444 (Vermelho)
Fundo: #0f1419
Superfície: #1a1f26
Borda: rgba(255,255,255,0.1)
Texto Principal: #f1f5f9
Texto Secundário: #94a3b8
```

---

## Próximos Passos

1. Implementar layout base com sidebar e navegação
2. Criar componentes reutilizáveis (cards, tabelas, modais)
3. Desenvolver Dashboard com gráficos
4. Implementar seções de Produtos e Movimentações
5. Criar lógica de Lista de Compras automática
6. Adicionar Configurações de Categorias
7. Testes e refinamentos finais
