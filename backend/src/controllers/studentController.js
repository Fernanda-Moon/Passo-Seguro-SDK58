
const Student = require('../models/Student');
const Event = require('../models/Event');

// Registrar os modelos usados nos relacionamentos
require('../models/Classroom');
require('../models/Route');
require('../models/User');
require('../models/Beacon');

exports.meusAlunos = async (req, res) => {
  try {
    const alunos = await Student.find({
      responsavel: req.user.id,
    })
      .populate('beacon')
      .populate('turma', 'nome')
      .populate('rota', 'nome')
      .populate('responsavel', 'nome email');

    return res.json(alunos);
  } catch (error) {
    console.error('Erro ao buscar alunos:', error);
    return res.status(500).json({
      erro: 'Não foi possível carregar os alunos.',
    });
  }
};


exports.timeline = async (req, res) => {
  try {
    const { id } = req.params;

    // Confirma que o aluno pertence ao responsável autenticado.
    const aluno = await Student.findOne({
      _id: id,
      responsavel: req.user.id,
    });

    if (!aluno) {
      return res.status(404).json({
        erro: 'Aluno não encontrado.',
      });
    }

    // Consulta os últimos 30 dias.
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - 30);
    inicio.setHours(0, 0, 0, 0);

    const eventos = await Event.find({
      student: id,
      createdAt: { $gte: inicio },
    }).sort({ createdAt: -1 });

    return res.json(eventos);
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);

    return res.status(500).json({
      erro: 'Não foi possível carregar o histórico.',
    });
  }
};
