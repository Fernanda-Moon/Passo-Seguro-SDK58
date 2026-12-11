
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { registrarPushToken } from '../services/notifications';
import { colors } from '../theme/colors';

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail] = useState('resp@passo.com');
  const [senha, setSenha] = useState('123456');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);

  async function entrar() {
    if (!email.trim() || !senha) {
      Alert.alert('Atenção', 'Preencha seu e-mail e sua senha.');
      return;
    }

    setLoading(true);

    try {
      await login(email.trim(), senha);
    } catch (e) {
      console.error('Falha na autenticação:', e);

      Alert.alert(
        'Não foi possível entrar',
        e.response?.data?.erro ||
          'Verifique seu e-mail, sua senha e sua conexão.'
      );

      setLoading(false);
      return;
    }

    try {
      await registrarPushToken();
    } catch (e) {
      console.warn('Falha no registro de notificações:', e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor="#123F68"
        barStyle="light-content"
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* CABEÇALHO */}
          <View style={styles.cabecalho}>
            <View style={styles.decoracao1} />
            <View style={styles.decoracao2} />

            <View style={styles.logo}>
              <Ionicons
                name="shield-checkmark"
                size={43}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.nomeApp}>PassoSeguro</Text>

            <Text style={styles.slogan}>
              Segurança em cada passo.
            </Text>

            <View style={styles.mensagemProtecao}>
              <Ionicons
                name="heart"
                size={16}
                color="#F4A261"
              />
              <Text style={styles.mensagemProtecaoTexto}>
                Cuidado, proteção e tranquilidade para sua família.
              </Text>
            </View>
          </View>

          {/* FORMULÁRIO */}
          <View style={styles.areaFormulario}>
            <View style={styles.formulario}>
              <Text style={styles.titulo}>
                Bem-vindo!
              </Text>

              <Text style={styles.subtitulo}>
                Entre na sua conta para acompanhar seus pequenos.
              </Text>

              {/* E-MAIL */}
              <Text style={styles.label}>E-mail</Text>

              <View style={styles.campo}>
                <Ionicons
                  name="mail-outline"
                  size={21}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Digite seu e-mail"
                  placeholderTextColor="#9AA9B8"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* SENHA */}
              <Text style={styles.label}>Senha</Text>

              <View style={styles.campo}>
                <Ionicons
                  name="lock-closed-outline"
                  size={21}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Digite sua senha"
                  placeholderTextColor="#9AA9B8"
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry={!mostrarSenha}
                />

                <TouchableOpacity
                  onPress={() => setMostrarSenha(!mostrarSenha)}
                  style={styles.botaoOlho}
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>

              {/* BOTÃO */}
              <TouchableOpacity
                style={[
                  styles.botaoEntrar,
                  loading && styles.botaoDesabilitado,
                ]}
                onPress={entrar}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.textoBotao}>
                      Entrar na minha conta
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color="#FFFFFF"
                    />
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.acessoSeguro}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color={colors.success}
                />

                <Text style={styles.acessoSeguroTexto}>
                  Seu acesso é protegido.
                </Text>
              </View>
            </View>

            {/* RODAPÉ */}
            <View style={styles.rodape}>
              <Text style={styles.rodapeTexto}>
                Feito para cuidar de quem mais importa.
              </Text>

              <Text style={styles.rodapeMarca}>
                PassoSeguro © 2026
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },

  scroll: {
    flexGrow: 1,
  },

  cabecalho: {
    backgroundColor: '#123F68',
    minHeight: 330,
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
    overflow: 'hidden',
  },

  decoracao1: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    opacity: 0.045,
    top: -65,
    right: -45,
  },

  decoracao2: {
    position: 'absolute',
    width: 145,
    height: 145,
    borderRadius: 100,
    backgroundColor: '#F4A261',
    opacity: 0.10,
    bottom: -65,
    left: -35,
  },

  logo: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: '#245B85',
    borderWidth: 1,
    borderColor: '#5B86A7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  nomeApp: {
    fontSize: 33,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },

  slogan: {
    fontSize: 14,
    color: '#D7E7F4',
    marginTop: 6,
    letterSpacing: 0.5,
  },

  mensagemProtecao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 23,
    gap: 8,
  },

  mensagemProtecaoTexto: {
    color: '#FFFFFF',
    fontSize: 11,
    textAlign: 'center',
  },

  areaFormulario: {
    flex: 1,
    paddingHorizontal: 22,
    marginTop: -38,
  },

  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 23,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    elevation: 5,
    shadowColor: '#123F68',
    shadowOpacity: 0.10,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },

  titulo: {
    fontSize: 25,
    fontWeight: '900',
    color: '#164B7A',
  },

  subtitulo: {
    fontSize: 13,
    color: '#778DA9',
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 24,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#294C6B',
    marginBottom: 8,
  },

  campo: {
    height: 54,
    borderWidth: 1,
    borderColor: '#DCE5EE',
    borderRadius: 13,
    backgroundColor: '#F8FAFD',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 19,
  },

  input: {
    flex: 1,
    height: '100%',
    marginLeft: 11,
    color: '#1B263B',
    fontSize: 14,
  },

  botaoOlho: {
    padding: 5,
  },

  botaoEntrar: {
    height: 56,
    backgroundColor: '#1B5E9B',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 9,
    elevation: 3,
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  acessoSeguro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 7,
  },

  acessoSeguroTexto: {
    color: '#778DA9',
    fontSize: 11,
  },

  rodape: {
    alignItems: 'center',
    paddingTop: 27,
    paddingBottom: 24,
  },

  rodapeTexto: {
    color: '#526B83',
    fontSize: 12,
    fontWeight: '600',
  },

  rodapeMarca: {
    color: '#9AA9B8',
    fontSize: 10,
    marginTop: 7,
  },
});

