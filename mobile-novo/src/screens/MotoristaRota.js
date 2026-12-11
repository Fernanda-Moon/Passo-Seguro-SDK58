
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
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

export default function MotoristaRota() {
  const [rota, setRota] = useState(null);
  const [detectados, setDetectados] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const pararRef = useRef(null);
  const montadoRef = useRef(false);

  // Evitam registros repetidos durante os anúncios do beacon.
  const processandoRef = useRef(new Set());
  const detectadosRef = useRef(new Set());
  const alunosRotaRef = useRef(new Set());

  useEffect(() => {
    montadoRef.current = true;

    async function prepararTela() {
      try {
        const permissaoConcedida = await pedirPermissoesBLE();

        if (!permissaoConcedida) {
          throw new Error(
            'Permissões de Bluetooth ou localização não concedidas.'
          );
        }

        const resposta = await api.get('/motorista/rota');
        const dadosRota = resposta.data;

        if (!montadoRef.current) return;

        const alunos = dadosRota.alunos || [];

        alunosRotaRef.current = new Set(
          alunos.map(aluno => String(aluno._id))
        );

        setRota(dadosRota);
        setCarregando(false);

        pararRef.current = escanearBeacons({
          onBeacon: async beacon => {
            // Não processa sinais sem RSSI válido ou muito fracos.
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

              // Só aceita alunos que pertencem à rota do motorista.
              if (!alunosRotaRef.current.has(studentId)) {
                return;
              }

              // Não registra novamente quem já embarcou.
              if (detectadosRef.current.has(studentId)) {
                return;
              }

              await api.post('/events/auto', {
                studentId,
                beaconId: data.beacon._id,
                tipo: 'embarque',
                local: 'transporte',
                rssi: beacon.rssi,
              });

              detectadosRef.current.add(studentId);

              if (montadoRef.current) {
                setDetectados(anterior => ({
                  ...anterior,
                  [studentId]: true,
                }));
              }
            } catch (erroApi) {
              console.error(
                'Erro ao registrar embarque automaticamente:',
                erroApi.response?.data || erroApi.message
              );

              if (montadoRef.current) {
                setErro(
                  erroApi.response?.data?.erro ||
                  'Não foi possível registrar um embarque.'
                );
              }
            } finally {
              processandoRef.current.delete(chaveBeacon);
            }
          },

          onErro: erroBLE => {
            console.error('Erro na leitura BLE:', erroBLE);

            if (montadoRef.current) {
              setErro('Erro na leitura do Bluetooth. Verifique se ele está ligado.');
            }
          },
        });
      } catch (erroPreparacao) {
        console.error('Erro ao preparar a rota:', erroPreparacao);

        if (montadoRef.current) {
          setErro(
            erroPreparacao.response?.data?.erro ||
            erroPreparacao.message ||
            'Não foi possível carregar a rota.'
          );
          setCarregando(false);
        }
      }
    }

    prepararTela();

    return () => {
      montadoRef.current = false;
      pararRef.current?.();
    };
  }, []);

  if (carregando) {
    return (
      <ActivityIndicator
        style={{ flex: 1 }}
        color={colors.primary}
      />
    );
  }

  if (!rota) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <Text style={s.titulo}>Não foi possível carregar a rota</Text>
        <Text style={s.erro}>{erro}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <Text style={s.titulo}>{rota.nome}</Text>

      {!!erro && (
        <Text style={s.erro}>{erro}</Text>
      )}

      <FlatList
        data={rota.alunos || []}
        keyExtractor={item => item._id}
        renderItem={({ item }) => {
          const embarcou = !!detectados[item._id];

          return (
            <View style={[s.card, embarcou && s.cardDetect]}>
              <Text style={s.nome}>{item.nome}</Text>

              <Text style={s.status}>
                {embarcou ? '✅ Embarcou' : '⏳ Aguardando...'}
              </Text>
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
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  cardDetect: {
    backgroundColor: '#EAF7F4',
  },
  nome: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  status: {
    fontSize: 13,
    color: colors.primary,
    marginTop: 4,
  },
  erro: {
    color: '#C0392B',
    marginBottom: 12,
  },
});
