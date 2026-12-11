
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

// Telas de autenticação e responsável
import LoginScreen from '../screens/LoginScreen';
import ResponsavelHome from '../screens/ResponsavelHome';
import ResponsavelLocalizacao from '../screens/ResponsavelLocalizacao';
import ResponsavelHistorico from '../screens/ResponsavelHistorico';
import ResponsavelPerfil from '../screens/ResponsavelPerfil';
import ResponsavelAlunoDetalhes from '../screens/ResponsavelAlunoDetalhes';

// Telas dos demais perfis
import MotoristaRota from '../screens/MotoristaRota';
import ProfessorChamada from '../screens/ProfessorChamada';
import AdminBeacon from '../screens/AdminBeacon';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Aparência padrão da navegação inferior
const estiloAbas = {
  headerShown: false,

  tabBarActiveTintColor: colors.navy,
  tabBarInactiveTintColor: colors.muted,

  tabBarStyle: {
    height: 68,
    paddingBottom: 9,
    paddingTop: 8,
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    elevation: 10,
    shadowColor: colors.navy,
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  tabBarLabelStyle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },

  tabBarIconStyle: {
    marginTop: 1,
  },
};

// Navegação do responsável
function ResponsavelTabs() {
  return (
    <Tab.Navigator screenOptions={estiloAbas}>
      <Tab.Screen
        name="Início"
        component={ResponsavelHome}
        options={{
          tabBarLabel: 'Início',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              color={color}
              size={size || 23}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Localização"
        component={ResponsavelLocalizacao}
        options={{
          tabBarLabel: 'Localização',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'location' : 'location-outline'}
              color={color}
              size={size || 23}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Histórico"
        component={ResponsavelHistorico}
        options={{
          tabBarLabel: 'Histórico',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'time' : 'time-outline'}
              color={color}
              size={size || 23}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Perfil"
        component={ResponsavelPerfil}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              color={color}
              size={size || 23}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// Navegação principal
export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  // Usuário não autenticado
  if (!user) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />
      </Stack.Navigator>
    );
  }

  // Perfil responsável
  if (user.role === 'responsavel') {
    return <ResponsavelStack />;
  }

  // Navegação dos demais perfis
  return (
    <Tab.Navigator screenOptions={estiloAbas}>
      {user.role === 'motorista' && (
        <Tab.Screen
          name="Rota"
          component={MotoristaRota}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="bus-outline"
                color={color}
                size={size || 23}
              />
            ),
          }}
        />
      )}

      {user.role === 'professor' && (
        <Tab.Screen
          name="Chamada"
          component={ProfessorChamada}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="clipboard-outline"
                color={color}
                size={size || 23}
              />
            ),
          }}
        />
      )}

      {user.role === 'admin' && (
        <Tab.Screen
          name="Beacons"
          component={AdminBeacon}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="bluetooth-outline"
                color={color}
                size={size || 23}
              />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
}

// Pilha de navegação do responsável
function ResponsavelStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="AbasResponsavel"
        component={ResponsavelTabs}
      />

      <Stack.Screen
        name="PerfilAluno"
        component={ResponsavelAlunoDetalhes}
      />
    </Stack.Navigator>
  );
}
