const express = require('express');
const router = express.Router();
const connection = require('../db');

function isEmptyString(v) {
  return !v || String(v).trim().length === 0;
}


router.get('/', (req, res) => {
  const { nome } = req.query;
  let sql = 'SELECT id, nome, cpf, dataNascimento FROM pacientes';
  const params = [];
  if (nome) {
    sql += ' WHERE nome LIKE ?';
    params.push(`%${nome}%`);
  }
  connection.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  connection.query(
    'SELECT id, nome, cpf, dataNascimento FROM pacientes WHERE id = ?',
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      if (!rows || rows.length === 0) return res.status(404).json({ erro: 'Paciente não encontrado' });
      res.json(rows[0]);
    }
  );
});


router.post('/', (req, res) => {
  const { nome, cpf, dataNascimento } = req.body;
  if (isEmptyString(nome) || isEmptyString(cpf)) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome e cpf' });
  }

  connection.query(
    'INSERT INTO pacientes (nome, cpf, dataNascimento) VALUES (?, ?, ?)',
    [nome, cpf, dataNascimento || null],
    (err, result) => {
      if (err) {
        
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'CPF já cadastrado' });
        return res.status(500).json({ erro: err.message });
      }
      const novo = { id: result.insertId, nome, cpf, dataNascimento: dataNascimento || null };
      res.status(201).json(novo);
    }
  );
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cpf, dataNascimento } = req.body;
  if (isEmptyString(nome) || isEmptyString(cpf)) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome e cpf' });
  }

  connection.query(
    'UPDATE pacientes SET nome = ?, cpf = ?, dataNascimento = ? WHERE id = ?',
    [nome, cpf, dataNascimento || null, id],
    (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'CPF já cadastrado' });
        return res.status(500).json({ erro: err.message });
      }
      if (result.affectedRows === 0) return res.status(404).json({ erro: 'Paciente não encontrado' });
      res.json({ id: Number(id), nome, cpf, dataNascimento: dataNascimento || null });
    }
  );
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  connection.query('DELETE FROM pacientes WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Paciente não encontrado' });
    res.json({ msg: 'Paciente removido' });
  });
});

module.exports = router;

router.get('/', async (req, res) => {
  try {
    const [rows] = await connection.query('SELECT * FROM pacientes');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar pacientes' });
  }
});
