const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connection = require('./db');

dotenv.config();
const app = express();


app.use(cors());
app.use(express.json());

// ✅ Teste rápido
app.get('/', (req, res) => {
  res.send('Servidor SGHSS rodando 🚀');
});


app.get('/pacientes', async (req, res) => {
  const [rows] = await connection.promise().query('SELECT * FROM pacientes');
  res.json(rows);
});


app.post('/pacientes', async (req, res) => {
  const { nome, cpf, dataNascimento } = req.body;
  try {
    const [result] = await connection.promise().query(
      'INSERT INTO pacientes (nome, cpf, dataNascimento) VALUES (?, ?, ?)',
      [nome, cpf, dataNascimento]
    );
    res.json({ id: result.insertId, nome, cpf, dataNascimento });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao cadastrar paciente' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor rodando na porta ${PORT}`));


app.put('/pacientes/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cpf, dataNascimento } = req.body;

  const sql = 'UPDATE pacientes SET nome = ?, cpf = ?, dataNascimento = ? WHERE id = ?';
  connection.query(sql, [nome, cpf, dataNascimento, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao atualizar paciente' });
    }
    res.json({ message: 'Paciente atualizado com sucesso!' });
  });
});


app.delete('/pacientes/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM pacientes WHERE id = ?';
  connection.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao deletar paciente' });
    }
    res.json({ message: 'Paciente removido com sucesso!' });
  });
});
