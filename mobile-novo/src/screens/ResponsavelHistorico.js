
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { api } from '../services/api';
import { colors } from '../theme/colors';

function formatarTipo(tipo) {
  const tipos = {
    embarque: 'Embarque no transporte',
    desembarque: 'Desembarque do transporte',
    chegada_escola: 'Chegada à escola',
    presenca_sala: 'Presença registrada na sala',
    ajuste_manual: 'Registro ajustado manualmente',
  };

  return tipos[tipo] || 'Movimentação registrada';
}

function obterIcone(tipo) {
  const icones = {
    embarque: 'bus-outline',
    desembarque: 'log-out-outline',
    chegada_escola: 'school-outline',
    presenca_sala: 'checkmark-circle-outline',
    ajuste_manual: 'create-outline',
  };

  return icones[tipo] || 'time-outline';
}

function obterCor(tipo) {
  if (tipo === 'embarque') return colors.primary;
  if (tipo === 'desembarque') return colors.accent;
  if (tipo === 'chegada_escola') return colors.success;
  if (tipo === 'presenca_sala') return colors.success;
  if (tipo === 'ajuste_manual') return colors.warning;

  return colors.muted;
}

function formatarHora(data) {
  return new Date(data).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatarData(data) {
  return new Date(data).toLocaleDateString('pt-BR');
}

export default function ResponsavelHistorico() {
  const [alunos, setAlunos] = useState([]);
  const [eventos, setEventos] = useState({});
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
      const resposta = await api.get('/responsavel/alunos');
      const listaAlunos = resposta.data;

      setAlunos(listaAlunos);

      const resultados = await Promise.all(
        listaAlunos.map(async (aluno) => {
          try {
            const respostaEventos = await api.get(
              `/responsavel/alunos/${aluno._id}/timeline`
            );

            return [aluno._id, respostaEventos.data];
          } catch (error) {
            console.error(
              `Erro no histórico do aluno ${aluno._id}:`,
              error
            );

            return [aluno._id, []];
          }
        })
      );

      setEventos(Object.fromEntries(resultados));
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      setErro('Não foi possível carregar o histórico.');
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
        <StatusBar barStyle="light-content" backgroundColor={colors.navy} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.auxiliar}>Carregando histórico...</Text>
      </SafeAreaView>
    );
  }

  const totalEventos = Object.values(eventos).reduce(
    (total, lista) => total + lista.length,
    0
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navy} />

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
        <View style={styles.cabecalho}>
          <View style={styles.marcaLinha}>
            <View style={styles.logo}>
              <Ionicons name="shield-checkmark" size={25} color={colors.navy} />
            </View>

            <View>
              <Text style={styles.marca}>PassoSeguro</Text>
              <Text style={styles.slogan}>Cuidado em cada passo</Text>
            </View>
          </View>

          <View style={styles.acento} />

          <Text style={styles.tituloCabecalho}>Histórico</Text>
          <Text style={styles.subtituloCabecalho}>
            Acompanhe as movimentações dos seus filhos.
          </Text>
        </View>

        <View style={styles.resumo}>
          <View style={styles.resumoItem}>
            <View style={styles.resumoIcone}>
              <Ionicons name="people-outline" size={23} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.resumoNumero}>{alunos.length}</Text>
              <Text style={styles.resumoLegenda}>Alunos vinculados</Text>
            </View>
          </View>

          <View style={styles.resumoDivisor} />

          <View style={styles.resumoItem}>
            <View style={[styles.resumoIcone, styles.resumoIconeLaranja]}>
              <Ionicons name="time-outline" size={23} color="#C9792B" />
            </View>
            <View>
              <Text style={styles.resumoNumero}>{totalEventos}</Text>
              <Text style={styles.resumoLegenda}>Movimentações</Text>
            </View>
          </View>
        </View>

        <View style={styles.tituloSecao}>
          <View>
            <Text style={styles.secaoTitulo}>Movimentações recentes</Text>
            <Text style={styles.secaoSubtitulo}>
              Registros dos últimos 30 dias
            </Text>
          </View>

          <View style={styles.calendarioIcone}>
            <Ionicons name="calendar-outline" size={21} color={colors.primary} />
          </View>
        </View>

        <View style={styles.aviso}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={colors.primary}
          />
          <Text style={styles.avisoTexto}>
            O histórico apresenta os registros armazenados no sistema. Atualize
            a tela para consultar as informações mais recentes.
          </Text>
        </View>

        {!!erro && (
          <View style={styles.erroCard}>
            <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
            <Text style={styles.erro}>{erro}</Text>
            <TouchableOpacity onPress={() => carregar()}>
              <Text style={styles.tentarNovamente}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        {alunos.map((aluno) => {
          const lista = eventos[aluno._id] || [];

          return (
            <View key={aluno._id} style={styles.card}>
              <View style={styles.alunoTopo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLetra}>
                    {(aluno.nome || '?').charAt(0).toUpperCase()}
                  </Text>
                </View>

                <View style={styles.alunoInfo}>
                  <Text style={styles.nome}>{aluno.nome}</Text>
                  <Text style={styles.turma}>
                    {aluno.turma?.nome || 'Turma não informada'}
                  </Text>
                </View>

                <View style={styles.contador}>
                  <Text style={styles.contadorNumero}>{lista.length}</Text>
                  <Text style={styles.contadorLegenda}>registros</Text>
                </View>
              </View>

              <View style={styles.divisor} />

              {lista.length > 0 ? (
                <View style={styles.linhaDoTempo}>
                  {lista.map((evento, index) => {
                    const cor = obterCor(evento.tipo);

                    return (
                      <View key={evento._id || `${aluno._id}-${index}`} style={styles.evento}>
                        <View style={styles.linhaColuna}>
                          <View style={[styles.eventoIcone, { backgroundColor: `${cor}18` }]}>
                            <Ionicons
                              name={obterIcone(evento.tipo)}
                              size={19}
                              color={cor}
                            />
                          </View>

                          {index !== lista.length - 1 && (
                            <View style={styles.linhaVertical} />
                          )}
                        </View>

                        <View style={styles.eventoInfo}>
                          <Text style={styles.eventoTitulo}>
                            {formatarTipo(evento.tipo)}
                          </Text>

                          <Text style={styles.eventoData}>
                            {formatarData(evento.createdAt)} às {formatarHora(evento.createdAt)}
                          </Text>

                          <View style={styles.localLinha}>
                            <Ionicons
                              name="location-outline"
                              size={14}
                              color={colors.muted}
                            />
                            <Text style={styles.eventoLocal}>
                              {evento.local || 'Local não informado'}
                            </Text>
                          </View>

                          {evento.origem === 'manual' && (
                            <View style={styles.manualTag}>
                              <Ionicons name="create-outline" size={12} color="#A96819" />
                              <Text style={styles.manual}>Registro manual</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.semEventos}>
                  <View style={styles.semEventosIcone}>
                    <Ionicons name="calendar-clear-outline" size={27} color={colors.muted} />
                  </View>
                  <Text style={styles.semEventosTitulo}>Nenhuma movimentação</Text>
                  <Text style={styles.semEventosTexto}>
                    Não há registros para este aluno nos últimos 30 dias.
                  </Text>
                </View>
              )}
            </View>
          );
        })}

        {alunos.length === 0 && !erro && (
          <View style={styles.vazio}>
            <Ionicons name="people-outline" size={38} color={colors.muted} />
            <Text style={styles.vazioTitulo}>Nenhum aluno vinculado</Text>
            <Text style={styles.vazioTexto}>
              Quando houver alunos vinculados à sua conta, as movimentações aparecerão aqui.
            </Text>
          </View>
        )}

        <Text style={styles.rodape}>
          PassoSeguro · Segurança e tranquilidade para sua família.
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
    paddingBottom: 35,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  auxiliar: {
    marginTop: 12,
    color: colors.muted,
    fontSize: 14,
  },
  cabecalho: {
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 27,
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
  resumo: {
    backgroundColor: colors.white,
    marginHorizontal: 20,
    marginTop: -1,
    borderRadius: 17,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resumoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  resumoIcone: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  resumoIconeLaranja: {
    backgroundColor: '#FFF2E5',
  },
  resumoNumero: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '800',
  },
  resumoLegenda: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 2,
  },
  resumoDivisor: {
    width: 1,
    height: 37,
    backgroundColor: colors.border,
    marginHorizontal: 7,
  },
  tituloSecao: {
    marginHorizontal: 21,
    marginTop: 25,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  secaoTitulo: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
  },
  secaoSubtitulo: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  calendarioIcone: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.softBlue,
    borderRadius: 13,
    padding: 13,
    marginHorizontal: 20,
    marginBottom: 17,
    gap: 9,
  },
  avisoTexto: {
    color: '#315879',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
  erroCard: {
    backgroundColor: '#FFF0F0',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 15,
    borderRadius: 13,
  },
  erro: {
    color: colors.danger,
    marginTop: 7,
    fontSize: 13,
  },
  tentarNovamente: {
    color: colors.primary,
    fontWeight: '800',
    marginTop: 10,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 19,
    padding: 17,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  alunoTopo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetra: {
    fontSize: 19,
    color: colors.navy,
    fontWeight: '800',
  },
  alunoInfo: {
    flex: 1,
    marginLeft: 11,
  },
  nome: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  turma: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
  },
  contador: {
    backgroundColor: '#FFF2E5',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  contadorNumero: {
    color: '#A96819',
    fontSize: 15,
    fontWeight: '800',
  },
  contadorLegenda: {
    color: '#A96819',
    fontSize: 9,
  },
  divisor: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  linhaDoTempo: {
    paddingTop: 2,
  },
  evento: {
    flexDirection: 'row',
    minHeight: 82,
  },
  linhaColuna: {
    width: 38,
    alignItems: 'center',
    marginRight: 9,
  },
  eventoIcone: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linhaVertical: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  eventoInfo: {
    flex: 1,
    paddingBottom: 19,
  },
  eventoTitulo: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  eventoData: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 5,
  },
  localLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  eventoLocal: {
    fontSize: 11,
    color: colors.muted,
    marginLeft: 4,
    flex: 1,
  },
  manualTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFF2E5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    marginTop: 7,
    gap: 4,
  },
  manual: {
    fontSize: 10,
    color: '#A96819',
    fontWeight: '700',
  },
  semEventos: {
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 10,
  },
  semEventosIcone: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  semEventosTitulo: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 13,
    marginTop: 11,
  },
  semEventosTexto: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
    textAlign: 'center',
    lineHeight: 17,
  },
  vazio: {
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 25,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  vazioTitulo: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 12,
  },
  vazioTexto: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
  },
  rodape: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 8,
    marginHorizontal: 25,
  },
});
