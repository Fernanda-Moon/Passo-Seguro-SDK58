
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { api } from '../services/api';
import { colors } from '../theme/colors';

function obterStatus(status) {
  const statuses = {
    em_casa: {
      titulo: 'Em casa',
      cor: colors.success,
      fundo: '#E8F5F0',
      icone: 'home',
    },
    em_transito: {
      titulo: 'Em trânsito',
      cor: '#D98A22',
      fundo: '#FFF3E2',
      icone: 'bus',
    },
    na_escola: {
      titulo: 'Na escola',
      cor: colors.primary,
      fundo: '#EAF2FA',
      icone: 'school',
    },
    presente_sala: {
      titulo: 'Na sala de aula',
      cor: colors.success,
      fundo: '#E8F5F0',
      icone: 'book',
    },
    ausente: {
      titulo: 'Ausente',
      cor: colors.danger,
      fundo: '#FCEEEE',
      icone: 'alert-circle',
    },
  };

  return statuses[status] || {
    titulo: 'Sem informação',
    cor: colors.muted,
    fundo: '#F0F3F7',
    icone: 'help-circle',
  };
}

export default function ResponsavelLocalizacao() {
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async (atualizar = false) => {
    if (atualizar) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setErro('');

    try {
      const { data } = await api.get('/responsavel/alunos');
      setAlunos(data);
    } catch (error) {
      console.error('Erro ao carregar localização:', error);
      setErro('Não foi possível carregar os alunos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.bg}
        />

        <View style={styles.loadingIcone}>
          <Ionicons
            name="location"
            size={32}
            color={colors.white}
          />
        </View>

        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.textoAuxiliar}>
          Carregando informações...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.navy}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudo}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => carregar(true)}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.marcaContainer}>
            <View style={styles.logo}>
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={colors.navy}
              />
            </View>

            <View>
              <Text style={styles.marca}>
                PassoSeguro
              </Text>

              <Text style={styles.submarca}>
                Segurança em cada passo.
              </Text>
            </View>
          </View>

          <View style={styles.headerTitulo}>
            <View style={styles.detalheLaranja} />

            <Text style={styles.titulo}>
              Localização
            </Text>

            <Text style={styles.subtitulo}>
              Acompanhe o último status registrado dos seus alunos.
            </Text>
          </View>
        </View>

        {/* Aviso sobre localização */}
        <View style={styles.aviso}>
          <View style={styles.avisoIcone}>
            <Ionicons
              name="information-circle"
              size={23}
              color={colors.primary}
            />
          </View>

          <View style={styles.avisoInfo}>
            <Text style={styles.avisoTitulo}>
              Informação importante
            </Text>

            <Text style={styles.avisoTexto}>
              A localização em tempo real ainda não está disponível.
              As informações abaixo representam o último status
              registrado pelo sistema.
            </Text>
          </View>
        </View>

        {/* Título da seção */}
        <View style={styles.secaoCabecalho}>
          <View>
            <Text style={styles.secaoTitulo}>
              Meus alunos
            </Text>

            <Text style={styles.secaoDescricao}>
              Situação registrada de cada criança.
            </Text>
          </View>

          <View style={styles.contador}>
            <Text style={styles.contadorTexto}>
              {alunos.length}
            </Text>
          </View>
        </View>

        {/* Erro */}
        {!!erro && (
          <TouchableOpacity
            style={styles.erroCard}
            onPress={() => carregar()}
            activeOpacity={0.8}
          >
            <Ionicons
              name="alert-circle-outline"
              size={23}
              color={colors.danger}
            />

            <View style={styles.erroInfo}>
              <Text style={styles.erroTexto}>
                {erro}
              </Text>

              <Text style={styles.erroAcao}>
                Toque para tentar novamente.
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Lista vazia */}
        {alunos.length === 0 && !erro && (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Ionicons
                name="location-outline"
                size={38}
                color={colors.primary}
              />
            </View>

            <Text style={styles.vazioTitulo}>
              Nenhum aluno encontrado
            </Text>

            <Text style={styles.vazioTexto}>
              Quando houver um aluno vinculado à sua conta,
              as informações aparecerão aqui.
            </Text>
          </View>
        )}

        {/* Cartões dos alunos */}
        {alunos.map((aluno) => {
          const status = obterStatus(aluno.statusAtual);

          return (
            <View
              key={aluno._id}
              style={styles.card}
            >
              {/* Identificação */}
              <View style={styles.alunoTopo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarTexto}>
                    {aluno.nome?.charAt(0)?.toUpperCase() || '?'}
                  </Text>
                </View>

                <View style={styles.alunoInfo}>
                  <Text style={styles.nome}>
                    {aluno.nome}
                  </Text>

                  <View style={styles.turmaLinha}>
                    <Ionicons
                      name="people-outline"
                      size={13}
                      color={colors.muted}
                    />

                    <Text style={styles.turma}>
                      {aluno.turma?.nome || 'Turma não informada'}
                    </Text>
                  </View>
                </View>

                <View style={styles.iconeAluno}>
                  <Ionicons
                    name="location-outline"
                    size={22}
                    color={colors.primary}
                  />
                </View>
              </View>

              <View style={styles.divisor} />

              {/* Último status */}
              <Text style={styles.blocoTitulo}>
                Último status registrado
              </Text>

              <View
                style={[
                  styles.statusCard,
                  { backgroundColor: status.fundo },
                ]}
              >
                <View style={styles.statusIcone}>
                  <Ionicons
                    name={status.icone}
                    size={23}
                    color={status.cor}
                  />
                </View>

                <View style={styles.statusInfo}>
                  <Text
                    style={[
                      styles.status,
                      { color: status.cor },
                    ]}
                  >
                    {status.titulo}
                  </Text>

                  <Text style={styles.statusDescricao}>
                    Informação registrada pelo sistema.
                  </Text>
                </View>
              </View>

              {/* Beacon */}
              <View style={styles.beaconLinha}>
                <View style={styles.beaconIcone}>
                  <Ionicons
                    name="bluetooth"
                    size={21}
                    color={
                      aluno.beacon
                        ? colors.success
                        : colors.muted
                    }
                  />
                </View>

                <View style={styles.beaconInfo}>
                  <Text style={styles.beaconTitulo}>
                    Beacon
                  </Text>

                  <Text style={styles.beaconDescricao}>
                    {aluno.beacon
                      ? 'Dispositivo vinculado'
                      : 'Nenhum dispositivo vinculado'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.beaconIndicador,
                    {
                      backgroundColor: aluno.beacon
                        ? '#E8F5F0'
                        : '#F0F3F7',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.beaconPonto,
                      {
                        backgroundColor: aluno.beacon
                          ? colors.success
                          : colors.muted,
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.beaconStatus,
                      {
                        color: aluno.beacon
                          ? colors.success
                          : colors.muted,
                      },
                    ]}
                  >
                    {aluno.beacon ? 'Vinculado' : 'Não vinculado'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* Rodapé */}
        <View style={styles.rodape}>
          <Ionicons
            name="shield-checkmark-outline"
            size={15}
            color={colors.muted}
          />

          <Text style={styles.rodapeTexto}>
            PassoSeguro · Cuidando de cada passo
          </Text>
        </View>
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

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },

  loadingIcone: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: colors.navy,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  textoAuxiliar: {
    marginTop: 14,
    color: colors.muted,
    fontSize: 14,
  },

  // Cabeçalho
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  marcaContainer: {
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
    fontSize: 21,
    fontWeight: '800',
    color: colors.white,
  },

  submarca: {
    fontSize: 11,
    color: '#D8E7F5',
    marginTop: 3,
  },

  headerTitulo: {
    marginTop: 29,
  },

  detalheLaranja: {
    width: 34,
    height: 4,
    backgroundColor: colors.accent,
    borderRadius: 5,
    marginBottom: 13,
  },

  titulo: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
  },

  subtitulo: {
    fontSize: 13,
    color: '#D8E7F5',
    marginTop: 7,
    lineHeight: 20,
  },

  // Aviso
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: 17,
    padding: 15,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    gap: 11,
  },

  avisoIcone: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avisoInfo: {
    flex: 1,
  },

  avisoTitulo: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.navy,
    marginBottom: 5,
  },

  avisoTexto: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 18,
  },

  // Seção
  secaoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 16,
  },

  secaoTitulo: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.navy,
  },

  secaoDescricao: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 5,
  },

  contador: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#FFF0E1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  contadorTexto: {
    fontSize: 14,
    fontWeight: '800',
    color: '#C77932',
  },

  // Cartão
  card: {
    backgroundColor: colors.card,
    borderRadius: 21,
    padding: 17,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
  },

  alunoTopo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#FFF0E1',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F8D9BB',
  },

  avatarTexto: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.navy,
  },

  alunoInfo: {
    flex: 1,
    marginLeft: 13,
  },

  nome: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },

  turmaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 5,
  },

  turma: {
    fontSize: 12,
    color: colors.muted,
  },

  iconeAluno: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  divisor: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 17,
  },

  blocoTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
    marginBottom: 10,
  },

  // Status
  statusCard: {
    borderRadius: 15,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusIcone: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  statusInfo: {
    flex: 1,
  },

  status: {
    fontSize: 15,
    fontWeight: '800',
  },

  statusDescricao: {
    fontSize: 11,
    color: '#526B83',
    marginTop: 4,
  },

  // Beacon
  beaconLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
  },

  beaconIcone: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  beaconInfo: {
    flex: 1,
    marginLeft: 11,
  },

  beaconTitulo: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },

  beaconDescricao: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },

  beaconIndicador: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 5,
  },

  beaconPonto: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  beaconStatus: {
    fontSize: 10,
    fontWeight: '700',
  },

  // Estado vazio
  vazio: {
    backgroundColor: colors.card,
    borderRadius: 19,
    padding: 25,
    marginHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  vazioIcone: {
    width: 72,
    height: 72,
    borderRadius: 23,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  vazioTitulo: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy,
  },

  vazioTexto: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
  },

  // Erro
  erroCard: {
    backgroundColor: '#FCEEEE',
    padding: 15,
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  erroInfo: {
    flex: 1,
  },

  erroTexto: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 12,
  },

  erroAcao: {
    color: colors.danger,
    fontSize: 11,
    marginTop: 5,
  },

  // Rodapé
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 6,
  },

  rodapeTexto: {
    fontSize: 11,
    color: colors.muted,
  },
});
