/**
 * Formata uma quantidade com a unidade no plural ou singular.
 * Ex: formatQuantity(1, 'unidade') -> '1 unidade'
 * Ex: formatQuantity(3, 'litro') -> '3 litros'
 */
export function formatQuantity(quantidade: number, unidade: string): string {
  if (quantidade === 1) {
    return `1 ${unidade}`;
  }
  // Regras básicas de plural em português
  if (unidade.endsWith('al') || unidade.endsWith('el') || unidade.endsWith('il') || unidade.endsWith('ol') || unidade.endsWith('ul')) {
    return `${quantidade} ${unidade}es`; // ex: 3 animais? mas para unidades comuns, vamos simplificar
  }
  if (unidade.endsWith('ão')) {
    return `${quantidade} ${unidade.replace('ão', 'ões')}`; // ex: 3 caminhões (mas não usado)
  }
  if (unidade === 'caixa') {
    return `${quantidade} caixas`;
  }
  // Padrão: adiciona 's'
  return `${quantidade} ${unidade}s`;
}

/**
 * Função auxiliar para normalizar string (remover acentos, lowercase)
 */
export function normalizeString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}