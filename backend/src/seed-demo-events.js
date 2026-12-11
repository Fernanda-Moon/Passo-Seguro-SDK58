
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/database');
const Student = require('./models/Student');
const Event = require('./models/Event');

const matriculas = [
  '2026001',
  'DEMO2026002',
  'DEMO2026003',
  'DEMO2026004',
  'DEMO2026005',
];

function obterDiasLetivos(quantidade) {
  const dias = [];
  const data = new Date();

  data.setHours(0, 0, 0, 0);

  while (dias.length < quantidade) {
    const diaSemana = data.getDay();

    if (diaSemana !== 0 && diaSemana !== 6) {
      dias.push(new Date(data));
    }

    data.setDate(data.getDate() - 1);
  }

  return dias.reverse();
}

function formatarDataLocal(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

async function executar() {
  try {
    await connectDB();

    const alunos = await Student.find({
      matricula: { $in: matriculas },
    });

    if (alunos.length !== matriculas.length) {
      console.log('Atenção: nem todos os cinco alunos foram encontrados.');
      console.log('Alunos encontrados:', alunos.length);
      return;
    }

    const dias = obterDiasLetivos(5);

    const movimentacoes = [
      {
        tipo: 'embarque',
        local: 'transporte',
        hora: 6,
        minuto: 50,
      },
      {
        tipo: 'chegada_escola',
        local: 'escola',
        hora: 7,
        minuto: 25,
      },
      {
        tipo: 'presenca_sala',
        local: 'sala',
        hora: 7,
        minuto: 40,
      },
    ];

    let criados = 0;
    let existentes = 0;

    for (const aluno of alunos) {
      console.log('\nAluno:', aluno.nome);

      for (const dia of dias) {
        for (const movimento of movimentacoes) {
          const horario = new Date(dia);

          horario.setHours(
            movimento.hora,
            movimento.minuto,
            0,
            0
          );

          const marcador =
            `DEMO_PASSOSEG_${aluno.matricula}_` +
            `${formatarDataLocal(dia)}_${movimento.tipo}`;

          const jaExiste = await Event.findOne({
            student: aluno._id,
            observacao: marcador,
          });

          if (jaExiste) {
            existentes++;
            continue;
          }

          await Event.create({
            student: aluno._id,
            tipo: movimento.tipo,
            local: movimento.local,
            origem: 'manual',
            observacao:
              `Movimentação fictícia para demonstração. ${marcador}`,
            createdAt: horario,
            updatedAt: horario,
          });

          criados++;
          console.log(
            'Registrado:',
            movimento.tipo,
            horario.toLocaleString('pt-BR')
          );
        }
      }
    }

    console.log('\n================================');
    console.log('CADASTRO DE DEMONSTRAÇÃO CONCLUÍDO');
    console.log('Novos eventos:', criados);
    console.log('Eventos já existentes:', existentes);
    console.log('Alunos processados:', alunos.length);
    console.log('================================');
  } catch (error) {
    console.error('Erro ao cadastrar movimentações:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

executar();
