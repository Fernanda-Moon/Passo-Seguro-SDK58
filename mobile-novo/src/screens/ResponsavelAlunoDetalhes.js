
import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme/colors';

function dataFormatada(data) {
  if (!data) return 'Não informado';

  const valor = new Date(data);

  if (Number.isNaN(valor.getTime())) return 'Não informado';

  return valor.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function calcularIdade(data) {
  if (!data) return 'Não informada';

  const nascimento = new Date(data);

  if (Number.isNaN(nascimento.getTime())) return 'Não informada';

  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getUTCFullYear();

  const mesAtual = hoje.getMonth();
  const mesNascimento = nascimento.getUTCMonth();

  if (
    mesAtual < mesNascimento ||
    (mesAtual === mesNascimento &&
      hoje.getDate() < nascimento.getUTCDate())
  ) {
    idade--;
  }

  return idade >= 0 ? `${idade} anos` : 'Não informada';
}

function obterStatus(status) {
  const dados = {
    em_casa: {
      titulo: 'Em casa',
      icone: 'home-outline',
      cor: '#2A9D8F',
      fundo: '#E8F6F2',
    },
    em_transito: {
      titulo: 'Em trânsito',
      icone: 'bus-outline',
      cor: '#D98A22',
      fundo: '#FFF3E5',
    },
    na_escola: {
      titulo: 'Na escola',
      icone: 'school-outline',
      cor: '#1B5E9B',
      fundo: '#EAF2FA',
    },
    presente_sala: {
      titulo: 'Presente na sala',
      icone: 'checkmark-circle-outline',
      cor: '#2A9D8F',
      fundo: '#E8F6F2',
    },
    ausente: {
      titulo: 'Ausente',
      icone: 'alert-circle-outline',
      cor: '#E63946',
      fundo: '#FDEBEC',
    },
  };

  return dados[status] || {
    titulo: 'Sem informação',
    icone: 'help-circle-outline',
    cor: colors.muted,
    fundo: colors.bg,
  };
}

function InfoItem({ titulo, valor, icone }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIcone}>
        <Ionicons name={icone} size={19} color={colors.primary} />
      </View>

      <View style={styles.infoTexto}>
        <Text style={styles.infoTitulo}>{titulo}</Text>
        <Text style={styles.infoValor}>
          {valor || 'Não informado'}
        </Text>
      </View>
    </View>
  );
}

function Secao({ titulo, icone, children, descricao }) {
  return (
    <View style={styles.secao}>
      <View style={styles.secaoCabecalho}>
        <View style={styles.secaoIcone}>
          <Ionicons name={icone} size={21} color={colors.primary} />
        </View>

        <View style={styles.secaoIdentificacao}>
          <Text style={styles.secaoTitulo}>{titulo}</Text>
          {descricao ? (
            <Text style={styles.secaoDescricao}>{descricao}</Text>
          ) : null}
        </View>
      </View>

      {children}
    </View>
  );
}

function Permissao({ titulo, permitido }) {
  return (
    <View style={styles.permissao}>
      <Ionicons
        name={permitido ? 'checkmark-circle' : 'close-circle'}
        size={21}
        color={permitido ? colors.success : colors.danger}
      />

      <Text style={styles.permissaoTexto}>{titulo}</Text>

      <View
        style={[
          styles.permissaoTag,
          {
            backgroundColor: permitido ? '#E8F6F2' : '#FDEBEC',
          },
        ]}
      >
        <Text
          style={[
            styles.permissaoStatus,
            { color: permitido ? colors.success : colors.danger },
          ]}
        >
          {permitido ? 'Permitido' : 'Não permitido'}
        </Text>
      </View>
    </View>
  );
}

function ResponsavelCard({ responsavel }) {
  const ehPai = responsavel.parentesco === 'Pai';

  return (
    <View style={styles.responsavelCard}>
      <View style={styles.responsavelCabecalho}>
        <View style={styles.responsavelAvatar}>
          <Ionicons
            name={ehPai ? 'man-outline' : 'woman-outline'}
            size={25}
            color={colors.primary}
          />
        </View>

        <View style={styles.responsavelIdentificacao}>
          <Text style={styles.responsavelParentesco}>
            {responsavel.parentesco || 'Responsável'}
          </Text>

          <Text style={styles.responsavelNome}>
            {responsavel.nome || 'Nome não informado'}
          </Text>
        </View>
      </View>

      <View style={styles.telefoneLinha}>
        <Ionicons name="call-outline" size={17} color={colors.primary} />
        <Text style={styles.telefoneTexto}>
          {responsavel.telefone || 'Telefone não informado'}
        </Text>
      </View>
    </View>
  );
}

export default function ResponsavelAlunoDetalhes({ route, navigation }) {
  const aluno = route.params?.aluno;

  const idade = useMemo(
    () => calcularIdade(aluno?.dataNascimento),
    [aluno?.dataNascimento]
  );

  if (!aluno) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity
          style={styles.voltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={23} color={colors.primary} />
          <Text style={styles.voltarTexto}>Voltar</Text>
        </TouchableOpacity>

        <View style={styles.vazio}>
          <Ionicons name="alert-circle-outline" size={38} color={colors.muted} />
          <Text style={styles.vazioTexto}>
            Não foi possível carregar os dados do aluno.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const contatoEmergencia = aluno.contatoEmergencia || {};
  const permissoes = aluno.permissoes || {};
  const contatos = aluno.contatosAutorizados || [];
  const responsaveisPrincipais = aluno.responsaveisPrincipais || [];

  const status = obterStatus(aluno.statusAtual);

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

          <Text style={styles.tituloCabecalho}>Perfil do aluno</Text>
          <Text style={styles.subtituloCabecalho}>
            Informações pessoais e de segurança.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={19} color={colors.primary} />
          <Text style={styles.voltarTexto}>Voltar para meus alunos</Text>
        </TouchableOpacity>

        <View style={styles.perfilCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>
              {aluno.nome?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>

          <Text style={styles.nome}>{aluno.nome || 'Aluno'}</Text>

          <Text style={styles.matricula}>
            Matrícula: {aluno.matricula || 'Não informada'}
          </Text>

          <View style={[styles.status, { backgroundColor: status.fundo }]}>
            <Ionicons name={status.icone} size={17} color={status.cor} />
            <Text style={[styles.statusTexto, { color: status.cor }]}>
              {status.titulo}
            </Text>
          </View>

          <View style={styles.idadeTag}>
            <Ionicons name="calendar-outline" size={15} color={colors.primary} />
            <Text style={styles.idadeTexto}>{idade}</Text>
          </View>
        </View>

        <Secao
          titulo="Dados pessoais"
          icone="person-outline"
          descricao="Identificação e informações escolares"
        >
          <InfoItem
            titulo="Nome completo"
            valor={aluno.nome}
            icone="person"
          />

          <InfoItem
            titulo="Data de nascimento"
            valor={dataFormatada(aluno.dataNascimento)}
            icone="calendar-outline"
          />

          <InfoItem
            titulo="Idade"
            valor={idade}
            icone="hourglass-outline"
          />

          <InfoItem
            titulo="Matrícula"
            valor={aluno.matricula}
            icone="card-outline"
          />

          <InfoItem
            titulo="Escola"
            valor={aluno.escola}
            icone="school-outline"
          />

          <InfoItem
            titulo="Turma"
            valor={aluno.turma?.nome}
            icone="people-outline"
          />
        </Secao>

        <Secao
          titulo="Pais e responsáveis principais"
          icone="people-outline"
          descricao="Responsáveis cadastrados pela família"
        >
          {responsaveisPrincipais.length > 0 ? (
            responsaveisPrincipais.map((responsavel, index) => (
              <ResponsavelCard
                key={responsavel._id || index}
                responsavel={responsavel}
              />
            ))
          ) : (
            <Text style={styles.semDados}>
              Nenhum responsável principal cadastrado.
            </Text>
          )}
        </Secao>

        <Secao
          titulo="Contatos autorizados"
          icone="call-outline"
          descricao="Pessoas autorizadas pela família"
        >
          {contatos.length > 0 ? (
            contatos.map((contato, index) => (
              <View key={contato._id || index} style={styles.contatoCard}>
                <View style={styles.contatoCabecalho}>
                  <View style={styles.contatoAvatar}>
                    <Ionicons
                      name="person-outline"
                      size={21}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.contatoIdentificacao}>
                    <Text style={styles.contatoNome}>
                      {contato.nome || 'Nome não informado'}
                    </Text>
                    <Text style={styles.contatoParentesco}>
                      {contato.parentesco || 'Parentesco não informado'}
                    </Text>
                  </View>
                </View>

                <InfoItem
                  titulo="Telefone"
                  valor={contato.telefone}
                  icone="call-outline"
                />

                <View style={styles.subtituloPermissoes}>
                  <Text style={styles.subtituloPermissoesTexto}>
                    Autorizações
                  </Text>
                </View>

                <Permissao
                  titulo="Retirada da criança"
                  permitido={contato.autorizadoRetirada === true}
                />

                <Permissao
                  titulo="Transporte"
                  permitido={contato.autorizadoTransporte === true}
                />
              </View>
            ))
          ) : (
            <Text style={styles.semDados}>
              Nenhum contato adicional cadastrado.
            </Text>
          )}
        </Secao>

        <Secao
          titulo="Contato de emergência"
          icone="alert-circle-outline"
          descricao="Pessoa para contato em situações de emergência"
        >
          <View style={styles.emergenciaCard}>
            <View style={styles.emergenciaIcone}>
              <Ionicons
                name="call"
                size={23}
                color={colors.danger}
              />
            </View>

            <View style={styles.emergenciaIdentificacao}>
              <Text style={styles.emergenciaNome}>
                {contatoEmergencia.nome || 'Nome não informado'}
              </Text>
              <Text style={styles.emergenciaParentesco}>
                {contatoEmergencia.parentesco || 'Parentesco não informado'}
              </Text>
            </View>
          </View>

          <InfoItem
            titulo="Telefone de emergência"
            valor={contatoEmergencia.telefone}
            icone="call-outline"
          />
        </Secao>

        <Secao
          titulo="Permissões do aluno"
          icone="shield-checkmark-outline"
          descricao="Autorizações registradas no cadastro"
        >
          <Permissao
            titulo="Autorizado para transporte"
            permitido={permissoes.autorizadoTransporte === true}
          />

          <Permissao
            titulo="Autorizado para retirada"
            permitido={permissoes.autorizadoRetirada === true}
          />

          <Permissao
            titulo="Pode sair sozinho"
            permitido={permissoes.autorizadoSaidaSozinho === true}
          />
        </Secao>

        <Secao
          titulo="Transporte e segurança"
          icone="bus-outline"
          descricao="Informações de rota e dispositivo"
        >
          <InfoItem
            titulo="Rota vinculada"
            valor={aluno.rota?.nome}
            icone="bus-outline"
          />

          <InfoItem
            titulo="Situação da rota"
            valor={
              aluno.rota
                ? aluno.rota.ativa
                  ? 'Ativa'
                  : 'Inativa'
                : 'Não vinculada'
            }
            icone="checkmark-circle-outline"
          />

          <InfoItem
            titulo="Beacon"
            valor={
              aluno.beacon
                ? 'Beacon vinculado'
                : 'Nenhum beacon vinculado'
            }
            icone="bluetooth-outline"
          />
        </Secao>

        <View style={styles.rodapeCard}>
          <Ionicons
            name="heart"
            size={19}
            color={colors.accent}
          />
          <Text style={styles.rodape}>
            PassoSeguro · Cuidando de cada passo.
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
  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginHorizontal: 21,
    marginTop: 19,
    marginBottom: 15,
    gap: 8,
  },
  voltarTexto: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  perfilCard: {
    backgroundColor: colors.white,
    borderRadius: 21,
    padding: 22,
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 19,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 27,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D5E5F5',
  },
  avatarTexto: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.navy,
  },
  nome: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
    marginTop: 13,
  },
  matricula: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 13,
    marginTop: 13,
    gap: 7,
  },
  statusTexto: {
    fontWeight: '800',
    fontSize: 12,
  },
  idadeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.softBlue,
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginTop: 10,
    gap: 6,
  },
  idadeTexto: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 11,
  },
  secao: {
    backgroundColor: colors.white,
    borderRadius: 19,
    padding: 17,
    marginHorizontal: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secaoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },
  secaoIcone: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secaoIdentificacao: {
    flex: 1,
    marginLeft: 11,
  },
  secaoTitulo: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
  },
  secaoDescricao: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoIcone: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  infoTexto: {
    flex: 1,
  },
  infoTitulo: {
    color: colors.muted,
    fontSize: 11,
    marginBottom: 3,
  },
  infoValor: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  responsavelCard: {
    backgroundColor: '#F2F7FC',
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
  },
  responsavelCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  responsavelAvatar: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#DCEBFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  responsavelIdentificacao: {
    flex: 1,
  },
  responsavelParentesco: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 3,
  },
  responsavelNome: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  telefoneLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 10,
    gap: 9,
  },
  telefoneTexto: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  contatoCard: {
    backgroundColor: '#F7F9FC',
    borderRadius: 14,
    padding: 13,
    marginBottom: 12,
  },
  contatoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  contatoAvatar: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contatoIdentificacao: {
    flex: 1,
    marginLeft: 11,
  },
  contatoNome: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  contatoParentesco: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },
  subtituloPermissoes: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 11,
    marginTop: 1,
    marginBottom: 3,
  },
  subtituloPermissoesTexto: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  permissao: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#EDF0F4',
  },
  permissaoTexto: {
    flex: 1,
    fontSize: 11,
    color: colors.text,
    marginLeft: 8,
  },
  permissaoTag: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  permissaoStatus: {
    fontSize: 9,
    fontWeight: '800',
  },
  emergenciaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F1',
    borderRadius: 14,
    padding: 13,
    marginBottom: 15,
  },
  emergenciaIcone: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergenciaIdentificacao: {
    flex: 1,
    marginLeft: 11,
  },
  emergenciaNome: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 14,
  },
  emergenciaParentesco: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  semDados: {
    color: colors.muted,
    fontSize: 12,
    paddingVertical: 8,
    lineHeight: 18,
  },
  vazio: {
    alignItems: 'center',
    padding: 25,
  },
  vazioTexto: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },
  rodapeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginHorizontal: 20,
    gap: 7,
  },
  rodape: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 10,
  },
});
