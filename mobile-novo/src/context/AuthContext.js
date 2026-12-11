import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { api } from '../services/api';

// Chaves utilizadas no armazenamento
const TOKEN_KEY = 'passo_token';
const USER_KEY = '@passo:user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recupera a sessÃ£o ao abrir o aplicativo
  useEffect(() => {
    let mounted = true;

    async function carregarSessao() {
      try {
        const [token, rawUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);

        // SÃ³ restaura a sessÃ£o quando ambos existem
        if (!token || !rawUser) {
          await Promise.all([
            SecureStore.deleteItemAsync(TOKEN_KEY),
            AsyncStorage.removeItem(USER_KEY),
          ]);

          return;
        }

        const savedUser = JSON.parse(rawUser);

        if (
          !savedUser ||
          typeof savedUser !== 'object' ||
          !savedUser.role
        ) {
          throw new Error('Dados de usuÃ¡rio invÃ¡lidos.');
        }

        if (mounted) {
          setUser(savedUser);
        }
      } catch (error) {
        console.error('Erro ao recuperar sessÃ£o:', error);

        // Limpa dados de uma sessÃ£o invÃ¡lida
        await Promise.allSettled([
          SecureStore.deleteItemAsync(TOKEN_KEY),
          AsyncStorage.removeItem(USER_KEY),
        ]);

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    carregarSessao();

    return () => {
      mounted = false;
    };
  }, []);

  // Realiza login
  async function login(email, senha) {
    try {
      const { data } = await api.post('/auth/login', {
        email,
        senha,
      });

      // Verifica se o backend retornou os dados necessÃ¡rios
      if (!data?.token || !data?.user) {
        throw new Error(
          'Resposta invÃ¡lida do servidor de autenticaÃ§Ã£o.'
        );
      }

      // Armazena o JWT de forma segura
      await SecureStore.setItemAsync(
        TOKEN_KEY,
        data.token
      );

      try {
        // Armazena os dados bÃ¡sicos do usuÃ¡rio
        await AsyncStorage.setItem(
          USER_KEY,
          JSON.stringify(data.user)
        );
      } catch (storageError) {
        // Evita manter um token sem os dados da sessÃ£o
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        throw storageError;
      }

      setUser(data.user);

      return data.user;

    } catch (error) {
      console.error('Erro ao realizar login:', error);
      throw error;
    }
  }

  // Realiza logout
  async function logout() {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        AsyncStorage.removeItem(USER_KEY),
      ]);
    } finally {
      // Encerra a sessÃ£o local mesmo se houver falha na limpeza
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para acessar a autenticaÃ§Ã£o
export const useAuth = () => useContext(AuthContext);

