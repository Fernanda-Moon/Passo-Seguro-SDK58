import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Chave do token armazenado no SecureStore
const TOKEN_KEY = 'passo_token';

// InstÃ¢ncia principal da API
export const api = axios.create({
  baseURL: 'http://192.168.0.4:3333/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar o JWT automaticamente
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync(
        TOKEN_KEY
      );

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error(
        'Erro ao recuperar token seguro:',
        error
      );

      throw error;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


