
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors } from '../theme/colors';

function obterStatus(status) {
  const statusMap = {
    em_casa: {
      titulo: 'Em casa',
      descricao: 'O aluno está em casa.',
      icone: 'home',
      cor: colors.success,
      fundo: '#E8F5F0',
    },
    em_transito: {
      titulo: 'Em trânsito',
      descricao: 'O aluno está em deslocamento.',
      icone: 'bus',
      cor: '#D98A22',
      fundo: '#FFF3E2',
    },
    na_escola: {
      titulo: 'Na escola',
      descricao: 'O aluno chegou à escola.',
      icone: 'school',
      cor: colors.primary,
      fundo: '#EAF2FA',
    },
    presente_sala: {
      titulo: 'Na sala de aula',
      descricao: 'Presença registrada na sala.',
      icone: 'book',
      cor: colors.success,
      fundo: '#E8F5F0',
    },
    ausente: {
      titulo: 'Ausente',
      descricao: 'Atenção: ausência registrada.',
      icone: 'alert-circle',
      cor: colors.danger,
      fundo: '#FCEEEE',
    },
  };

  return statusMap[status] || {
    titulo: 'Sem informação',
    descricao: 'Status ainda não disponível.',
    icone: 'help-circle',
    cor: colors.muted,
    fundo: '#F0F3F7',
  };
}

function formatarTipoEvento(tipo) {
  const tipos = {
    embarque: 'Embarque no transporte',
    desembarque: 'Desembarque do transporte',
    chegada_escola: 'Chegada à escola',
    presenca_sala: 'Presença registrada na sala',
    ajuste_manual: 'Registro atualizado pelo professor',
  };

  return tipos[tipo] || 'Movimentação registrada';
}

export default function ResponsavelHome({ navigation }) {
  const { user, logout } = useAuth();

  const [alunos, setAlunos] = useState([]);
  const [timeline, setTimeline] = useState({});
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

      const resultados = await Promise.all(
        data.map(async (aluno) => {
          try {
            const resposta = await api.get(
              `/responsavel/alunos/${aluno._id}/timeline`
            );

            return [aluno._id, resposta.data];
          } catch {
            return [aluno._id, []];
          }
        })
      );

      setTimeline(Object.fromEntries(resultados));
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);

      setErro(
        'Não foi possível carregar os dados. Verifique sua conexão.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const saudacao = user?.nome
    ? `Olá, ${user.nome.split(' ')[0]}!`
    : 'Olá!';

  const abrirPerfilAluno = (aluno) => {
    navigation.navigate('PerfilAluno', {
      aluno,
    });
  };

  const renderAluno = ({ item }) => {
    const status = obterStatus(item.statusAtual);
    const eventos = (timeline[item._id] || []).slice(0, 3);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.alunoCard}
        onPress={() => abrirPerfilAluno(item)}
      >
        {/* Identificação da criança */}
        <View style={styles.alunoTopo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>
              {item.nome?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>

          <View style={styles.alunoInfo}>
            <Text style={styles.alunoNome}>
              {item.nome}
            </Text>

            <View style={styles.turmaLinha}>
              <Ionicons
                name="people-outline"
                size={13}
                color={colors.muted}
              />

              <Text style={styles.turma}>
                {item.turma?.nome || 'Turma não informada'}
              </Text>
            </View>
          </View>

          <View style={styles.iconeAluno}>
            <Ionicons
              name="school-outline"
              size={23}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Situação atual */}
        <View
          style={[
            styles.statusCard,
            { backgroundColor: status.fundo },
          ]}
        >
          <View style={styles.statusIcone}>
            <Ionicons
              name={status.icone}
              size={22}
              color={status.cor}
            />
          </View>

          <View style={styles.statusInfo}>
            <Text
              style={[
                styles.statusTitulo,
                { color: status.cor },
              ]}
            >
              {status.titulo}
            </Text>

            <Text style={styles.statusDescricao}>
              {status.descricao}
            </Text>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={19}
            color={status.cor}
          />
        </View>

        {/* Últimas movimentações */}
        <View style={styles.divisor} />

        <View style={styles.historicoTitulo}>
          <View style={styles.historicoIcone}>
            <Ionicons
              name="time-outline"
              size={17}
              color={colors.navy}
            />
          </View>

          <Text style={styles.historicoTexto}>
            Últimas movimentações
          </Text>
        </View>

        {eventos.length > 0 ? (
          eventos.map((evento, index) => (
            <View key={evento._id} style={styles.evento}>
              <View style={styles.eventoIndicador}>
                <View style={styles.ponto} />

                {index !== eventos.length - 1 && (
                  <View style={styles.linhaEvento} />
                )}
              </View>

              <View style={styles.eventoInfo}>
                <Text style={styles.eventoNome}>
                  {formatarTipoEvento(evento.tipo)}
                </Text>

                <Text style={styles.eventoHora}>
                  {new Date(evento.createdAt).toLocaleTimeString(
                    'pt-BR',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  )}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.semEventosContainer}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color={colors.muted}
            />

            <Text style={styles.semEventos}>
              Nenhuma movimentação recente.
            </Text>
          </View>
        )}

        {/* Acesso ao perfil */}
        <View style={styles.detalhesLink}>
          <Text style={styles.detalhesTexto}>
            Ver perfil completo
          </Text>

          <Ionicons
            name="arrow-forward-circle"
            size={21}
            color={colors.primary}
          />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.carregando}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.bg}
        />

        <View style={styles.carregandoIcone}>
          <Ionicons
            name="shield-checkmark"
            size={34}
            color={colors.white}
          />
        </View>

        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.carregandoTexto}>
          Preparando seu acompanhamento...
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

      <FlatList
        data={alunos}
        keyExtractor={(item) => item._id}
        renderItem={renderAluno}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => carregar(true)}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Cabeçalho principal */}
            <View style={styles.header}>
              <View style={styles.headerTopo}>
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

                <TouchableOpacity
                  style={styles.botaoSair}
                  onPress={logout}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="log-out-outline"
                    size={19}
                    color={colors.white}
                  />

                  <Text style={styles.textoSair}>
                    Sair
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.boasVindas}>
                <View style={styles.detalheLaranja} />

                <Text style={styles.saudacao}>
                  {saudacao}
                </Text>

                <Text style={styles.boasVindasTexto}>
                  Acompanhe a segurança dos seus pequenos.
                </Text>
              </View>
            </View>

            {/* Resumo dos alunos */}
            <View style={styles.resumo}>
              <View style={styles.resumoIcone}>
                <Ionicons
                  name="people"
                  size={25}
                  color={colors.primary}
                />
              </View>

              <View style={styles.resumoInfo}>
                <Text style={styles.resumoNumero}>
                  {alunos.length}
                </Text>

                <Text style={styles.resumoLegenda}>
                  {alunos.length === 1
                    ? 'Aluno vinculado à sua conta'
                    : 'Alunos vinculados à sua conta'}
                </Text>
              </View>

              <View style={styles.resumoDecoracao}>
                <Ionicons
                  name="heart"
                  size={23}
                  color={colors.accent}
                />
              </View>
            </View>

            {/* Título da lista */}
            <View style={styles.secaoCabecalho}>
              <View>
                <Text style={styles.secaoTitulo}>
                  Meus alunos
                </Text>

                <Text style={styles.secaoDescricao}>
                  Acompanhe cada criança de perto.
                </Text>
              </View>

              <View style={styles.secaoContador}>
                <Text style={styles.secaoContadorTexto}>
                  {alunos.length}
                </Text>
              </View>
            </View>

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

                  <Text style={styles.tentarNovamente}>
                    Toque aqui para tentar novamente.
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        }
        ListEmptyComponent={
          !erro ? (
            <View style={styles.vazio}>
              <View style={styles.vazioIcone}>
                <Ionicons
                  name="people-outline"
                  size={38}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.vazioTitulo}>
                Nenhum aluno encontrado
              </Text>

              <Text style={styles.vazioTexto}>
                Quando houver um aluno vinculado à sua conta,
                ele aparecerá aqui.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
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
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  lista: {
    paddingBottom: 30,
  },

  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },

  carregandoIcone: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },

  carregandoTexto: {
    marginTop: 14,
    color: colors.muted,
    fontSize: 14,
  },

  // Cabeçalho
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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

  botaoSair: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 13,
    gap: 5,
  },

  textoSair: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },

  boasVindas: {
    marginTop: 30,
  },

  detalheLaranja: {
    width: 34,
    height: 4,
    backgroundColor: colors.accent,
    borderRadius: 5,
    marginBottom: 13,
  },

  saudacao: {
    fontSize: 29,
    fontWeight: '800',
    color: colors.white,
  },

  boasVindasTexto: {
    fontSize: 13,
    color: '#D8E7F5',
    marginTop: 7,
  },

  // Resumo
  resumo: {
    backgroundColor: colors.card,
    borderRadius: 19,
    padding: 17,
    marginHorizontal: 20,
    marginTop: -18,
    marginBottom: 29,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 3,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },

  resumoIcone: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  resumoInfo: {
    marginLeft: 13,
    flex: 1,
  },

  resumoNumero: {
    fontSize: 23,
    fontWeight: '800',
    color: colors.navy,
  },

  resumoLegenda: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },

  resumoDecoracao: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#FFF3E7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Seção dos alunos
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

  secaoContador: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#FFF0E1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  secaoContadorTexto: {
    fontSize: 14,
    fontWeight: '800',
    color: '#C77932',
  },

  // Cartão da criança
  alunoCard: {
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
    marginBottom: 17,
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

  alunoNome: {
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

  // Status
  statusCard: {
    borderRadius: 15,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusIcone: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  statusInfo: {
    flex: 1,
  },

  statusTitulo: {
    fontSize: 15,
    fontWeight: '800',
  },

  statusDescricao: {
    fontSize: 11,
    color: '#526B83',
    marginTop: 3,
  },

  divisor: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 17,
  },

  // Histórico resumido
  historicoTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  historicoIcone: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },

  historicoTexto: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },

  evento: {
    flexDirection: 'row',
    minHeight: 35,
  },

  eventoIndicador: {
    width: 19,
    alignItems: 'center',
  },

  ponto: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accent,
    marginTop: 4,
  },

  linhaEvento: {
    width: 1,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: 3,
  },

  eventoInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 11,
  },

  eventoNome: {
    fontSize: 12,
    color: colors.text,
    flex: 1,
    paddingRight: 8,
  },

  eventoHora: {
    fontSize: 11,
    color: colors.muted,
  },

  semEventosContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 4,
  },

  semEventos: {
    fontSize: 12,
    color: colors.muted,
  },

  // Link do perfil
  detalhesLink: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 13,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 7,
  },

  detalhesTexto: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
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

  // Erros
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
    color: '#A52E35',
    fontWeight: '600',
    fontSize: 12,
  },

  tentarNovamente: {
    color: '#A52E35',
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
