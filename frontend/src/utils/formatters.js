import { SERVER_BASE_URL } from '../services/api';

export const CATEGORIAS_MAP = {
  ESCAVADEIRA: 'Escavadeira',
  PA_CARREGADEIRA: 'Pá Carregadeira',
  RETROESCAVADEIRA: 'Retroescavadeira',
  GUINDASTE: 'Guindaste',
  ROLO_COMPACTADOR: 'Rolo Compactador',
};

export const CATEGORIAS_LISTA = Object.keys(CATEGORIAS_MAP);

export function formatarCategoria(categoria) {
  return CATEGORIAS_MAP[categoria] || categoria || '-';
}

export function formatarMoeda(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'R$ 0,00';
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function resolverImagemUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const limpa = url.trim();
  if (limpa.startsWith('http://') || limpa.startsWith('https://')) {
    return limpa;
  }
  if (limpa.startsWith('/')) {
    return `${SERVER_BASE_URL}${limpa}`;
  }
  return null;
}
