const dataFiltro = document.getElementById("dataFiltro");
const lista = document.getElementById("listaAgendamentos");

// DATA DE HOJE AUTOMÁTICA
const hoje = new Date().toISOString().split("T")[0];
dataFiltro.value = hoje;

// CARREGAR AGENDA
dataFiltro.addEventListener("change", carregarAgenda);
carregarAgenda();

async function carregarAgenda() {
  const data = dataFiltro.value;
  lista.innerHTML = "<li>Carregando...</li>";

  try {
    const snapshot = await db
      .collection("agendamentos")
      .where("data", "==", data)
      .orderBy("horario")
      .get();

    lista.innerHTML = "";

    if (snapshot.empty) {
      lista.innerHTML = "<li>Nenhum agendamento para esta data.</li>";
      return;
    }

    snapshot.forEach(doc => {
      const ag = doc.data();

      const item = document.createElement("li");
      item.innerHTML = `
        ⏰ <strong>${ag.horario}</strong><br>
        👤 ${ag.nome}<br>
        ✂️ ${ag.servico}<br>
        📞 ${ag.telefone}
      `;
      item.style.marginBottom = "15px";

      lista.appendChild(item);
    });

  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error);
    lista.innerHTML = "<li>Erro ao carregar a agenda.</li>";
  }
}
