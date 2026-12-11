
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/database');

const User = require('./models/User');
const Student = require('./models/Student');
const Classroom = require('./models/Classroom');
const Route = require('./models/Route');

const alunosDemo = [
  {
    nome: 'Mariana Costa',
    matricula: 'DEMO2026002',
    dataNascimento: new Date('2017-08-15'),
    escola: 'Escola PassoSeguro',
    contatosAutorizados: [
      {
        nome: 'Roberto Costa',
        parentesco: 'Avô',
        telefone: '(83) 90000-0002',
        autorizadoRetirada: true,
        autorizadoTransporte: false,
      },
    ],
    contatoEmergencia: {
      nome: 'Roberto Costa',
      telefone: '(83) 90000-0002',
      parentesco: 'Avô',
    },
    permissoes: {
      autorizadoTransporte: true,
      autorizadoRetirada: true,
      autorizadoSaidaSozinho: false,
    },
  },
  {
    nome: 'Pedro Henrique Lima',
    matricula: 'DEMO2026003',
    dataNascimento: new Date('2017-11-22'),
    escola: 'Escola PassoSeguro',
    contatosAutorizados: [
      {
        nome: 'Ana Lima',
        parentesco: 'Tia',
        telefone: '(83) 90000-0003',
        autorizadoRetirada: true,
        autorizadoTransporte: false,
      },
    ],
    contatoEmergencia: {
      nome: 'Ana Lima',
      telefone: '(83) 90000-0003',
      parentesco: 'Tia',
    },
    permissoes: {
      autorizadoTransporte: true,
      autorizadoRetirada: true,
      autorizadoSaidaSozinho: false,
    },
  },
  {
    nome: 'Sofia Almeida',
    matricula: 'DEMO2026004',
    dataNascimento: new Date('2018-03-10'),
    escola: 'Escola PassoSeguro',
    contatosAutorizados: [
      {
        nome: 'Carlos Almeida',
        parentesco: 'Avô',
        telefone: '(83) 90000-0004',
        autorizadoRetirada: false,
        autorizadoTransporte: false,
      },
    ],
    contatoEmergencia: {
      nome: 'Carlos Almeida',
      telefone: '(83) 90000-0004',
      parentesco: 'Avô',
    },
    permissoes: {
      autorizadoTransporte: true,
      autorizadoRetirada: true,
      autorizadoSaidaSozinho: false,
    },
  },
  {
    nome: 'Lucas Martins',
    matricula: 'DEMO2026005',
    dataNascimento: new Date('2017-06-05'),
    escola: 'Escola PassoSeguro',
    contatosAutorizados: [
      {
        nome: 'Patricia Martins',
        parentesco: 'Tia',
        telefone: '(83) 90000-0005',
        autorizadoRetirada: true,
        autorizadoTransporte: false,
      },
    ],
    contatoEmergencia: {
      nome: 'Patricia Martins',
      telefone: '(83) 90000-0005',
      parentesco: 'Tia',
    },
    permissoes: {
      autorizadoTransporte: true,
      autorizadoRetirada: true,
      autorizadoSaidaSozinho: false,
    },
  },
];

async function executar() {
  try {
    await connectDB();

    const responsavel = await User.findOne({
      email: 'resp@passo.com',
    });

    if (!responsavel) {
      throw new Error('Conta de responsável não encontrada.');
    }

    const turma = await Classroom.findOne({ nome: '3B' });
    const rota = await Route.findOne({ nome: 'Rota Centro' });

    if (!turma || !rota) {
      throw new Error('Turma 3B ou Rota Centro não encontrada.');
    }

    let criados = 0;
    let existentes = 0;

    for (const dados of alunosDemo) {
      let aluno = await Student.findOne({
        matricula: dados.matricula,
      });

      if (aluno) {
        existentes++;
        console.log('Já cadastrado:', aluno.nome);
        continue;
      }

      aluno = await Student.create({
        ...dados,
        responsavel: responsavel._id,
        turma: turma._id,
        rota: rota._id,
        beacon: null,
        statusAtual: 'em_casa',
      });

      await Classroom.updateOne(
        { _id: turma._id },
        { $addToSet: { alunos: aluno._id } }
      );

      await Route.updateOne(
        { _id: rota._id },
        { $addToSet: { alunos: aluno._id } }
      );

      await User.updateOne(
        { _id: responsavel._id },
        { $addToSet: { alunos: aluno._id } }
      );

      criados++;
      console.log('Aluno criado:', aluno.nome);
    }

    console.log('\nCadastro de demonstração concluído!');
    console.log('Novos alunos:', criados);
    console.log('Já existentes:', existentes);
    console.log('Total esperado na conta: 5, incluindo João.');
  } catch (error) {
    console.error('Erro:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

executar();