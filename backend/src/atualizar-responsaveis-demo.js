
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/database');
const Student = require('./models/Student');

const dadosResponsaveis = [
  {
    matricula: '2026001',
    responsaveisPrincipais: [
      {
        nome: 'Marcos Oliveira',
        parentesco: 'Pai',
        telefone: '(83) 90000-0001',
      },
      {
        nome: 'Ana Paula Oliveira',
        parentesco: 'Mãe',
        telefone: '(83) 90000-0002',
      },
    ],
  },
  {
    matricula: 'DEMO2026002',
    responsaveisPrincipais: [
      {
        nome: 'Ricardo Costa',
        parentesco: 'Pai',
        telefone: '(83) 90000-0003',
      },
      {
        nome: 'Juliana Costa',
        parentesco: 'Mãe',
        telefone: '(83) 90000-0004',
      },
    ],
  },
  {
    matricula: 'DEMO2026003',
    responsaveisPrincipais: [
      {
        nome: 'André Lima',
        parentesco: 'Pai',
        telefone: '(83) 90000-0005',
      },
      {
        nome: 'Camila Lima',
        parentesco: 'Mãe',
        telefone: '(83) 90000-0006',
      },
    ],
  },
  {
    matricula: 'DEMO2026004',
    responsaveisPrincipais: [
      {
        nome: 'Paulo Almeida',
        parentesco: 'Pai',
        telefone: '(83) 90000-0007',
      },
      {
        nome: 'Renata Almeida',
        parentesco: 'Mãe',
        telefone: '(83) 90000-0008',
      },
    ],
  },
  {
    matricula: 'DEMO2026005',
    responsaveisPrincipais: [
      {
        nome: 'Eduardo Martins',
        parentesco: 'Pai',
        telefone: '(83) 90000-0009',
      },
      {
        nome: 'Daniela Martins',
        parentesco: 'Mãe',
        telefone: '(83) 90000-0010',
      },
    ],
  },
];

async function executar() {
  try {
    await connectDB();

    let atualizados = 0;

    for (const dados of dadosResponsaveis) {
      const resultado = await Student.updateOne(
        { matricula: dados.matricula },
        {
          $set: {
            responsaveisPrincipais: dados.responsaveisPrincipais,
          },
        }
      );

      if (resultado.matchedCount > 0) {
        atualizados++;
        console.log('Responsáveis cadastrados:', dados.matricula);
      } else {
        console.log('Aluno não encontrado:', dados.matricula);
      }
    }

    console.log('\nAtualização concluída!');
    console.log('Alunos encontrados:', atualizados);
    console.log('Total esperado: 5');
  } catch (error) {
    console.error('Erro na atualização:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

executar();
