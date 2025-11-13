const API_URL = "http://localhost:3000/pacientes";

async function carregarPacientes() {
  const res = await fetch(API_URL);
  const pacientes = await res.json();

  const tbody = document.querySelector("#tabelaPacientes tbody");
  tbody.innerHTML = "";

  pacientes.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.nome}</td>
      <td>${p.cpf}</td>
      <td>${new Date(p.dataNascimento).toLocaleDateString()}</td>
      <td>
        <button onclick="editarPaciente(${p.id}, '${p.nome}', '${p.cpf}', '${p.dataNascimento}')">✏️ Editar</button>
        <button onclick="deletarPaciente(${p.id})">❌ Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}


function mostrarMensagem(texto, tipo = "sucesso") {
  const msg = document.getElementById("mensagem");
  msg.textContent = texto;
  msg.className = `mensagem mostrar ${tipo}`;
  setTimeout(() => {
    msg.className = "mensagem";
  }, 3000);
}

document.getElementById("formPaciente").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("id").value;
  const novoPaciente = {
    nome: document.getElementById("nome").value,
    cpf: document.getElementById("cpf").value,
    dataNascimento: document.getElementById("dataNascimento").value
  };

  try {
    if (id) {

      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoPaciente)
      });
      mostrarMensagem("📝 Paciente atualizado com sucesso!", "sucesso");
    } else {

      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoPaciente)
      });
      mostrarMensagem("✅ Paciente cadastrado com sucesso!", "sucesso");
    }

    e.target.reset();
    document.getElementById("id").value = "";
    carregarPacientes();
  } catch (err) {
    mostrarMensagem("❌ Erro ao salvar paciente.", "erro");
  }
});


function editarPaciente(id, nome, cpf, dataNascimento) {
  document.getElementById("id").value = id;
  document.getElementById("nome").value = nome;
  document.getElementById("cpf").value = cpf;
  document.getElementById("dataNascimento").value = dataNascimento.split("T")[0];
  mostrarMensagem("🟡 Modo edição ativado. Edite e clique em salvar.", "sucesso");
}


async function deletarPaciente(id) {
  if (confirm("Tem certeza que deseja excluir este paciente?")) {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      carregarPacientes();
      mostrarMensagem("🗑️ Paciente excluído com sucesso!", "sucesso");
    } catch (err) {
      mostrarMensagem("❌ Erro ao excluir paciente.", "erro");
    }
  }
}

carregarPacientes();
