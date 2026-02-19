// ELEMENTOS
const form = document.getElementById("formAgendamento");
const dataInput = document.getElementById("data");
const horarioSelect = document.getElementById("horario");
const mensagem = document.getElementById("mensagem");

// HORÁRIOS DA BARBEARIA
const horariosBase = [
  "08:00", "09:00", "10:00", "11:00",
  "14:00", "15:00", "16:00", "17:00", "18:00"
];

// BLOQUEAR DATAS PASSADAS
const hoje = new Date().toISOString().split("T")[0];
dataInput.setAttribute("min", hoje);

// CARREGAR HORÁRIOS DO FIRESTORE
dataInput.addEventListener("change", async () => {
  const data = dataInput.value;
  horarioSelect.innerHTML = "<option>Carregando...</option>";

  try {
    const snapshot = await db
      .collection("agendamentos")
      .where("data", "==", data)
      .get();

    const ocupados = snapshot.docs.map(doc => doc.data().horario);

    horarioSelect.innerHTML = "<option value=''>Escolha um horário</option>";

    horariosBase.forEach(horario => {
      const option = document.createElement("option");
      option.value = horario;

      if (ocupados.includes(horario)) {
        option.textContent = `${horario} ❌ Indisponível`;
        option.disabled = true;
      } else {
        option.textContent = `${horario} ✅ Disponível`;
      }

      horarioSelect.appendChild(option);
    });
  } catch (error) {
    mensagem.textContent = "Erro ao carregar horários!";
    console.error(error);
  }
});

// SALVAR AGENDAMENTO NO FIRESTORE
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = form.nome.value.trim();
  const telefone = form.telefone.value.trim();
  const servico = form.servico.value;
  const data = form.data.value;
  const horario = form.horario.value;

  if (!nome || !telefone || !servico || !data || !horario) {
    mensagem.textContent = "⚠️ Preencha todos os campos.";
    mensagem.style.color = "orange";
    return;
  }

  try {
    // Verifica novamente se o horário não foi ocupado
    const snapshot = await db
      .collection("agendamentos")
      .where("data", "==", data)
      .where("horario", "==", horario)
      .get();

    if (!snapshot.empty) {
      mensagem.textContent = "❌ Esse horário já foi reservado!";
      mensagem.style.color = "red";
      return;
    }

    // Salvar no Firebase
    await db.collection("agendamentos").add({
      nome,
      telefone,
      servico,
      data,
      horario,
      criadoEm: firebase.firestore.FieldValue.serverTimestamp()
    });

    mensagem.innerHTML = `✅ Agendamento confirmado!<br>
      👤 ${nome}<br>
      ✂️ ${servico}<br>
      📅 ${data}<br>
      ⏰ ${horario}`;
    mensagem.style.color = "#00ff88";

    // Atualiza horários
    dataInput.dispatchEvent(new Event("change"));

    // Limpa formulário
    form.reset();
  } catch (error) {
    mensagem.textContent = "Erro ao salvar agendamento!";
    console.error(error);
  }
});
