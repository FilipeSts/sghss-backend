const API_URL = "http://localhost:3000/pacientes";

async function carregarPacientes() {
  try {
    const res = await fetch(API_URL);

    if (!res.ok) throw new Error("Erro ao buscar pacientes");

    const pacientes = await res.json();

    const tbody = document.querySelector("#tabelaPacientes tbody");
    tbody.innerHTML = "";

    pacientes.forEach(p => {
      const tr = document.createElement("tr");

      const dataFormatada = p.dataNascimento
        ? new Date(p.dataNascimento).toLocaleDateString("pt-BR")
        : "—";

      tr.innerHTML = `
        <td>${p.id}</td>
        <td>${p.nome}</td>
        <td>${p.cpf ?? "—"}</td>
        <td>${dataFormatada}</td>
        <td>
          <button class="btn-editar" data-id="${p.id}" 
                  data-nome="${encodeURIComponent(p.nome)}"
                  data-cpf="${encodeURIComponent(p.cpf ?? "")}"
                  data-data="${p.dataNascimento ?? ""}">
            ✏️ Editar
          </button>
          <button class="btn-excluir" data-id="${p.id}">
            ❌ Excluir
          </button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    adicionarEventosAcoes();

  } catch (error) {
    mostrarMensagem("❌ Erro ao carregar pacientes", "erro");
  }
}

function adicionarEventosAcoes() {
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", () => {
      editarPaciente(
        btn.dataset.id,
        decodeURIComponent(btn.dataset.nome),
        decodeURIComponent(btn.dataset.cpf),
        btn.dataset.data
      );
    });
  });

  document.querySelectorAll(".btn-excluir").forEach(btn => {
    btn.addEventListener("click", () => {
      deletarPaciente(btn.dataset.id);
    });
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
    nome: document.getElementById("nome").value.trim(),
    cpf: document.getElementById("cpf").value.trim(),
    dataNascimento: document.getElementById("dataNascimento").value
  };

  try {
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoPaciente)
    });

    if (!res.ok) throw new Error("Erro no servidor");

    mostrarMensagem(id ? "📝 Paciente atualizado!" : "✅ Paciente cadastrado!");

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
  document.getElementById("dataNascimento").value =
    dataNascimento ? dataNascimento.split("T")[0] : "";

  mostrarMensagem("🟡 Modo edição ativado.");
}

async function deletarPaciente(id) {
  if (!confirm("Tem certeza que deseja excluir este paciente?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

    if (!res.ok) throw new Error("Erro ao excluir");

    mostrarMensagem("🗑️ Paciente excluído!");
    carregarPacientes();

  } catch (err) {
    mostrarMensagem("❌ Erro ao excluir paciente.", "erro");
  }
}

carregarPacientes();
