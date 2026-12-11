
const mongoose = require('mongoose');

const ContatoAutorizadoSchema = new mongoose.Schema({
  nome: { type: String, trim: true },
  parentesco: { type: String, trim: true },
  telefone: { type: String, trim: true },
  autorizadoRetirada: { type: Boolean, default: false },
  autorizadoTransporte: { type: Boolean, default: false },
}, { _id: true });

const ResponsavelPrincipalSchema = new mongoose.Schema({
  nome: { type: String, trim: true, required: true },
  parentesco: {
    type: String,
    enum: ['Pai', 'Mãe'],
    required: true,
  },
  telefone: { type: String, trim: true, default: '' },
}, { _id: true });

const StudentSchema = new mongoose.Schema({
  // Dados pessoais
  nome: { type: String, required: true, trim: true },
  matricula: { type: String, required: true, unique: true },
  dataNascimento: { type: Date, default: null },
  escola: { type: String, trim: true, default: '' },

  // Vínculos existentes
  responsavel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  turma: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
  },
  rota: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
  },
  beacon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Beacon',
    default: null,
  },

  // Pais e responsáveis principais
  responsaveisPrincipais: {
    type: [ResponsavelPrincipalSchema],
    default: [],
  },

  // Contatos adicionais autorizados
  contatosAutorizados: {
    type: [ContatoAutorizadoSchema],
    default: [],
  },

  // Contato para emergências
  contatoEmergencia: {
    nome: { type: String, trim: true, default: '' },
    telefone: { type: String, trim: true, default: '' },
    parentesco: { type: String, trim: true, default: '' },
  },

  // Permissões
  permissoes: {
    autorizadoTransporte: { type: Boolean, default: true },
    autorizadoRetirada: { type: Boolean, default: true },
    autorizadoSaidaSozinho: { type: Boolean, default: false },
  },

  // Situação atual
  statusAtual: {
    type: String,
    enum: [
      'em_casa',
      'em_transito',
      'na_escola',
      'presente_sala',
      'ausente',
    ],
    default: 'em_casa',
  },

}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
