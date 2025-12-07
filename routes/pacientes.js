const express = require("express");
const router = express.Router();
const db = require("../db");

// Listar todos
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM pacientes");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao buscar pacientes" });
  }
});

// Buscar por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM pacientes WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ erro: "Paciente não encontrado" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao buscar paciente" });
  }
});

// Criar paciente
router.post("/", async (req, res) => {
  try {
    const { nome, cpf, dataNascimento } = req.body;

    const [result] = await db.query(
      "INSERT INTO pacientes (nome, cpf, dataNascimento) VALUES (?, ?, ?)",
      [nome, cpf, dataNascimento]
    );

    res.status(201).json({
      id: result.insertId,
      nome,
      cpf,
      dataNascimento,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ erro: "CPF já cadastrado" });
    }

    res.status(500).json({ erro: "Erro ao cadastrar paciente" });
  }
});

// Atualizar paciente
router.put("/:id", async (req, res) => {
  try {
    const { nome, cpf, dataNascimento } = req.body;
    const { id } = req.params;

    const [result] = await db.query(
      "UPDATE pacientes SET nome = ?, cpf = ?, dataNascimento = ? WHERE id = ?",
      [nome, cpf, dataNascimento, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: "Paciente não encontrado" });
    }

    res.json({ mensagem: "Paciente atualizado com sucesso!" });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao atualizar paciente" });
  }
});

// Deletar paciente
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM pacientes WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: "Paciente não encontrado" });
    }

    res.json({ mensagem: "Paciente removido com sucesso!" });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao remover paciente" });
  }
});

module.exports = router;
