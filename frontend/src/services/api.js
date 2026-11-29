import { Platform } from 'react-native';

// Para testar em celular físico com Expo Go, substitua pelo IP da sua máquina na rede local (ex: '192.168.0.15')
const CUSTOM_API_HOST =  '192.168.15.10';

function getBaseUrl() {
  if (CUSTOM_API_HOST) {
    return `http://${CUSTOM_API_HOST}:8080/api/maquinas`;
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8080/api/maquinas';
  }
  return 'http://localhost:8080/api/maquinas';
}

export const API_BASE_URL = getBaseUrl();
export const SERVER_BASE_URL = API_BASE_URL.replace('/api/maquinas', '');

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (networkError) {
    throw new Error(
      'Não foi possível conectar ao servidor. Verifique se o back-end está rodando na porta 8080.'
    );
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(
      data?.mensagem || `Erro na requisição (HTTP ${response.status}).`
    );
    error.status = response.status;
    error.errosCampos = data?.errosCampos || null;
    throw error;
  }

  return data;
}

export async function listarMaquinas({
  busca = '',
  categoria = '',
  apenasPromocao = false,
  apenasDisponiveis = false,
  ordenarPor = 'id',
  direcao = 'asc',
} = {}) {
  const params = new URLSearchParams();
  if (busca && busca.trim()) params.append('busca', busca.trim());
  if (categoria) params.append('categoria', categoria);
  if (apenasPromocao) params.append('apenasPromocao', 'true');
  if (apenasDisponiveis) params.append('apenasDisponiveis', 'true');
  if (ordenarPor) params.append('ordenarPor', ordenarPor);
  if (direcao) params.append('direcao', direcao);

  const queryString = params.toString();
  const url = queryString ? `${API_BASE_URL}?${queryString}` : API_BASE_URL;
  return request(url);
}

export async function buscarMaquinaPorId(id) {
  return request(`${API_BASE_URL}/${id}`);
}

export async function listarCategorias() {
  return request(`${API_BASE_URL}/categorias`);
}

export async function cadastrarMaquina(maquina) {
  return request(API_BASE_URL, {
    method: 'POST',
    body: JSON.stringify(maquina),
  });
}

export async function atualizarMaquina(id, maquina) {
  return request(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(maquina),
  });
}

export async function deletarMaquina(id) {
  return request(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });
}
