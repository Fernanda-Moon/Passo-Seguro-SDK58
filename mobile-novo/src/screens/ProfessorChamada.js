
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '../services/api';
import {
  escanearBeacons,
  pedirPermissoesBLE,
  rssiParaProximidade,
} from '../services/ble';
import { colors } from '../theme/colors';

export default function ProfessorChamada() {
  const [alunos, setAlunos] = useState([]);
  const [presentes, setPresentes] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const pararRef = useRef(null);
  const montadoRef = useRef(false);

  const processandoRef = useRef(new Set());
  const presentesRef = useRef(new Set());
  const alunosTurmaRef = useRef(new Set());

  useEffect(() => {
    montadoRef.current = true;

    async function prepararChamada() {
      try {
        const permissaoConcedida = await pedirPermissoesBLE();

        if (!permissaoConcedida) {
          throw new Error(
            'Permissões de Bluetooth ou localização não concedidas.'
          );
        }

        const resposta = await api.get('/professor/turma');
        const listaAlunos = resposta.data.alunos || [];

        if (!montadoRef.current) return;

        alunosTurmaRef.current = new Set(
          listaAlunos.map(aluno => String(aluno._id))
        );

        setAlunos(listaAlunos);
        setCarregando(false);

        pararRef.current = escanearBeacons({
          onBeacon: async beacon => {
            if (
              typeof beacon.rssi !== 'number' ||
              rssiParaProximidade(beacon.rssi) === 'longe'
            ) {
              return;
            }

            const chaveBeacon =
              `${beacon.uuid}-${beacon.major}-${beacon.minor}`;

            if (processandoRef.current.has(chaveBeacon)) {
              return;
            }

            processandoRef.current.add(chaveBeacon);

            try {
              const { data } = await api.get('/beacons/resolver', {
                params: {
                  uuid: beacon.uuid,
                  major: beacon.major,
                  minor: beacon.minor,
                },
              });

              const studentId = String(data.student._id);

              // Confere se o aluno pertence à turma do professor.
              if (!alunosTurmaRef.current.has(studentId)) {
                return;
              }

              if (presentesRef.current.has(studentId)) {
                return;
              }

              await api.post('/events/auto', {
                studentId,
                beaconId: data.beacon._id,
                tipo: 'presenca_sala',
                local: 'sala',
                rssi: beacon.rssi,
              });

              presentesRef.current.add(studentId);

              if (montadoRef.current) {
                setPresentes(anterior => ({
                  ...anterior,
                  [studentId]: true,
                }));
              }
            } catch (erroApi) {
              console.error(
                'Erro ao registrar presença automaticamente:',
                erroApi.response?.data || erroApi.message
              );

              if (montadoRef.current) {
                setErro(
                  erroApi.response?.data?.erro ||
                  'Não foi possível registrar a presença.'
                );
              }
            } finally {
              processandoRef.current.delete(chaveBeacon);
            }
          },

          onErro: erroBLE => {
            console.error('Erro na leitura BLE:', erroBLE);

            if (montadoRef.current) {
              setErro(
                'Erro na leitura do Bluetooth. Verifique se ele está ligado.'
              );
            }
          },
        });
      } catch (erroPreparacao) {
        console.error('Erro ao preparar chamada:', erroPreparacao);

        if (montadoRef.current) {
          setErro(
            erroPreparacao.response?.data?.erro ||
            erroPreparacao.message ||
            'Não foi possível carregar a turma.'
          );
          setCarregando(false);
        }
      }
    }

    prepararChamada();

    return () => {
      montadoRef.current = false;
      pararRef.current?.();
    };
  }, []);

  async function ajustarManual(aluno) {
    const studentId = String(aluno._id);

    if (presentesRef.current.has(studentId)) {
      return;
    }

    if (processandoRef.current.has(studentId)) {
      return;
    }

    processandoRef.current.add(studentId);

    try {
      await api.post('/events/manual', {
        studentId,
        observacao: 'Confirmado pelo professor',
      });

      presentesRef.current.add(studentId);

      if (montadoRef.current) {
        setPresentes(anterior => ({
          ...anterior,
          [studentId]: true,
        }));
        setErro('');
      }
    } catch (erroApi) {
      console.error(
        'Erro ao registrar presença manual:',
        erroApi.response?.data || erroApi.message
      );

      setErro(
        erroApi.response?.data?.erro ||
        'Não foi possível confirmar a presença manualmente.'
      );
    } finally {
      processandoRef.current.delete(studentId);
    }
  }

  if (carregando) {
    return (
      <ActivityIndicator
        style={{ flex: 1 }}
        color={colors.primary}
      />
    );
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <Text style={s.titulo}>Chamada Automática</Text>

      {!!erro && (
        <Text style={s.erro}>{erro}</Text>
      )}

      <FlatList
        data={alunos}
        keyExtractor={item => item._id}
        ListEmptyComponent={
          <Text style={s.vazio}>Nenhum aluno encontrado na turma.</Text>
        }
        renderItem={({ item }) => {
          const presente = !!presentes[item._id];

          return (
            <View style={[s.card, presente && s.cardPresente]}>
              <Text style={s.nome}>{item.nome}</Text>

              <TouchableOpacity
                disabled={presente}
                onPress={() => ajustarManual(item)}
              >
                <Text
                  style={{
                    color: presente ? colors.success : colors.accent,
                  }}
                >
                  {presente ? 'Presente' : 'Ajustar Manual'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 16,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  cardPresente: {
    borderColor: colors.success,
    borderWidth: 1,
  },
  nome: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  erro: {
    color: '#C0392B',
    marginBottom: 12,
  },
  vazio: {
    color: colors.text,
    textAlign: 'center',
    marginTop: 24,
  },
});
