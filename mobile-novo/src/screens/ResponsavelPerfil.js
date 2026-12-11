
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function ResponsavelPerfil() {
  const { user, logout } = useAuth();

  function sair() {
    Alert.alert(
      'Sair da conta',
      'Deseja realmente encerrar sua sessão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  }

  const nome = user?.nome || 'Usuário';
  const inicial = nome.charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navy} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudo}
      >
        <View style={styles.cabecalho}>
          <View style={styles.marcaLinha}>
            <View style={styles.logo}>
              <Ionicons
                name="shield-checkmark"
                size={25}
                color={colors.navy}
              />
            </View>

            <View>
              <Text style={styles.marca}>PassoSeguro</Text>
              <Text style={styles.slogan}>Cuidado em cada passo</Text>
            </View>
          </View>

          <View style={styles.acento} />

          <Text style={styles.tituloCabecalho}>Meu perfil</Text>
          <Text style={styles.subtituloCabecalho}>
            Gerencie e consulte as informações da sua conta.
          </Text>
        </View>

        <View style={styles.perfilCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetra}>{inicial}</Text>
          </View>

          <Text style={styles.nome}>{nome}</Text>

          <View style={styles.tipoTag}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={colors.primary}
            />
            <Text style={styles.tipo}>Responsável</Text>
          </View>

          <Text style={styles.mensagemPerfil}>
            Sua família protegida em cada trajeto.
          </Text>
        </View>

        <View style={styles.tituloSecao}>
          <Text style={styles.secaoTitulo}>Informações da conta</Text>
          <View style={styles.secaoIcone}>
            <Ionicons
              name="person-circle-outline"
              size={21}
              color={colors.primary}
            />
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoLinha}>
            <View style={styles.infoIcone}>
              <Ionicons
                name="person-outline"
                size={21}
                color={colors.primary}
              />
            </View>

            <View style={styles.infoTexto}>
              <Text style={styles.rotulo}>Nome completo</Text>
              <Text style={styles.valor}>{nome}</Text>
            </View>
          </View>

          <View style={styles.divisor} />

          <View style={styles.infoLinha}>
            <View style={styles.infoIcone}>
              <Ionicons
                name="mail-outline"
                size={21}
                color={colors.primary}
              />
            </View>

            <View style={styles.infoTexto}>
              <Text style={styles.rotulo}>E-mail</Text>
              <Text style={styles.valor}>
                {user?.email || 'Não informado'}
              </Text>
            </View>
          </View>

          <View style={styles.divisor} />

          <View style={styles.infoLinha}>
            <View style={styles.infoIcone}>
              <Ionicons
                name="shield-checkmark-outline"
                size={21}
                color={colors.primary}
              />
            </View>

            <View style={styles.infoTexto}>
              <Text style={styles.rotulo}>Tipo de conta</Text>
              <Text style={styles.valor}>Responsável</Text>
            </View>
          </View>
        </View>

        <View style={styles.segurancaCard}>
          <View style={styles.segurancaIcone}>
            <Ionicons
              name="lock-closed-outline"
              size={22}
              color={colors.success}
            />
          </View>

          <View style={styles.segurancaTexto}>
            <Text style={styles.segurancaTitulo}>Conta protegida</Text>
            <Text style={styles.segurancaDescricao}>
              Suas informações são utilizadas para acompanhar a segurança dos alunos vinculados à sua conta.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.botaoSair}
          onPress={sair}
          activeOpacity={0.85}
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color={colors.white}
          />
          <Text style={styles.textoBotao}>Sair da conta</Text>
        </TouchableOpacity>

        <Text style={styles.rodape}>
          PassoSeguro · Segurança em cada passo.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  conteudo: {
    paddingBottom: 30,
  },
  cabecalho: {
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  marcaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  marca: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
  },
  slogan: {
    color: '#D5E4F2',
    fontSize: 11,
    marginTop: 2,
  },
  acento: {
    width: 43,
    height: 4,
    borderRadius: 5,
    backgroundColor: colors.accent,
    marginTop: 24,
    marginBottom: 15,
  },
  tituloCabecalho: {
    color: colors.white,
    fontSize: 27,
    fontWeight: '800',
  },
  subtituloCabecalho: {
    color: '#D5E4F2',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  perfilCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D5E5F5',
  },
  avatarLetra: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.navy,
  },
  nome: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 13,
  },
  tipoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.softBlue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 9,
    gap: 6,
  },
  tipo: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  mensagemPerfil: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 13,
  },
  tituloSecao: {
    marginHorizontal: 21,
    marginTop: 25,
    marginBottom: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secaoTitulo: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
  },
  secaoIcone: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
  },
  infoIcone: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTexto: {
    marginLeft: 13,
    flex: 1,
  },
  rotulo: {
    fontSize: 11,
    color: colors.muted,
  },
  valor: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 5,
  },
  divisor: {
    height: 1,
    backgroundColor: colors.border,
  },
  segurancaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF6F2',
    borderRadius: 15,
    padding: 15,
    marginHorizontal: 20,
    marginTop: 18,
  },
  segurancaIcone: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segurancaTexto: {
    flex: 1,
    marginLeft: 11,
  },
  segurancaTitulo: {
    color: '#247D70',
    fontSize: 13,
    fontWeight: '800',
  },
  segurancaDescricao: {
    color: '#52766F',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  botaoSair: {
    backgroundColor: colors.danger,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 23,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },
  textoBotao: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  rodape: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 10,
    marginTop: 23,
    marginHorizontal: 20,
  },
});
