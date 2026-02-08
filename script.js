// ===================================
// ⚙️ CONFIGURAÇÕES DO PROJETO
// ===================================

const CONFIG = {
    EMAILJS_PUBLIC_KEY: "-SuxekgL7NMVOreKe",
    EMAILJS_SERVICE_ID: "NetoSilva18",
    EMAILJS_TEMPLATE_ID: "agendamento_nanda",
    ADMIN_EMAIL: "netopa2008@hotmail.com",
    ADMIN_USER: "admin",
    ADMIN_PASSWORD: "1234"
};

if (CONFIG.EMAILJS_PUBLIC_KEY !== "-SuxekgL7NMVOreKe") {
    emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
}

// ================= DADOS =================
let agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || [];

// Novo sistema: horários por dia
let configPorDia = JSON.parse(localStorage.getItem("configPorDia")) || {
    0: [], // domingo
    1: [{inicio: "09:00", fim: "12:00"}, {inicio: "14:00", fim: "18:00"}], // segunda
    2: [{inicio: "09:00", fim: "12:00"}, {inicio: "14:00", fim: "18:00"}], // terça
    3: [{inicio: "09:00", fim: "12:00"}, {inicio: "14:00", fim: "18:00"}], // quarta
    4: [{inicio: "09:00", fim: "12:00"}, {inicio: "14:00", fim: "18:00"}], // quinta
    5: [{inicio: "09:00", fim: "12:00"}, {inicio: "14:00", fim: "18:00"}], // sexta
    6: [] // sábado
};

const diasSemana = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// ================= LOGIN =================
function login() {
    const u = document.getElementById("usuario").value.trim();
    const s = document.getElementById("senha").value.trim();

    if (!u || !s) {
        alert("⚠️ Preencha usuário e senha!");
        return;
    }

    if (u === CONFIG.ADMIN_USER && s === CONFIG.ADMIN_PASSWORD) {
        location.href = "admin.html";
    } else {
        alert("❌ Usuário ou senha incorretos!\n\nDica: admin / 1234");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const senhaInput = document.getElementById("senha");
    if (senhaInput) {
        senhaInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") login();
        });
    }
    
    // Carregar configuração do admin
    if (document.getElementById("diasConfig")) {
        carregarConfigAdmin();
    }
});

// ================= ADMIN - CONFIGURAÇÃO =================
function carregarConfigAdmin() {
    const container = document.getElementById("diasConfig");
    container.innerHTML = "";

    diasSemana.forEach((dia, index) => {
        const periodos = configPorDia[index] || [];
        
        let html = `
            <div class="dia-config">
                <div class="checkbox-dia">
                    <input type="checkbox" id="dia${index}" onchange="toggleDia(${index})">
                    <label for="dia${index}">${dia}</label>
                </div>
                <div id="periodos${index}" style="display: none; margin-top: 10px;">
        `;

        periodos.forEach((periodo, periodoIndex) => {
            html += `
                <div class="periodo">
                    <input type="time" class="inicio" value="${periodo.inicio}">
                    <span>até</span>
                    <input type="time" class="fim" value="${periodo.fim}">
                    <button onclick="removerPeriodo(${index}, ${periodoIndex})">❌ Remover</button>
                </div>
            `;
        });

        html += `
                    <button class="add-periodo" onclick="adicionarPeriodo(${index})">➕ Adicionar Período</button>
                </div>
            </div>
        `;

        container.innerHTML += html;

        // Marcar checkbox se tiver períodos
        if (periodos.length > 0) {
            document.getElementById(`dia${index}`).checked = true;
            document.getElementById(`periodos${index}`).style.display = "block";
        }
    });
}

function toggleDia(dia) {
    const container = document.getElementById(`periodos${dia}`);
    const checkbox = document.getElementById(`dia${dia}`);

    if (checkbox.checked) {
        container.style.display = "block";
        // Se não tiver períodos, adicionar um padrão
        if (!configPorDia[dia] || configPorDia[dia].length === 0) {
            configPorDia[dia] = [{inicio: "09:00", fim: "18:00"}];
            carregarConfigAdmin();
        }
    } else {
        container.style.display = "none";
        configPorDia[dia] = [];
    }
}

function adicionarPeriodo(dia) {
    if (!configPorDia[dia]) {
        configPorDia[dia] = [];
    }
    configPorDia[dia].push({inicio: "09:00", fim: "18:00"});
    carregarConfigAdmin();
}

function removerPeriodo(dia, index) {
    configPorDia[dia].splice(index, 1);
    if (configPorDia[dia].length === 0) {
        document.getElementById(`dia${dia}`).checked = false;
    }
    carregarConfigAdmin();
}

function salvarConfig() {
    // Validar períodos
    for (let dia = 0; dia < 7; dia++) {
        if (configPorDia[dia]) {
            for (let periodo of configPorDia[dia]) {
                if (!periodo.inicio || !periodo.fim) {
                    alert("⚠️ Preencha todos os horários!");
                    return;
                }
                if (periodo.inicio >= periodo.fim) {
                    alert(`⚠️ No ${diasSemana[dia]}: Horário de início deve ser menor que o de fim!`);
                    return;
                }
            }
        }
    }

    localStorage.setItem("configPorDia", JSON.stringify(configPorDia));
    alert("✅ Configuração salva com sucesso!");
}

// ================= CLIENTE - HORÁRIOS =================
function mostrarHorariosDoDia() {
    const data = document.getElementById("data").value;
    const select = document.getElementById("hora");
    select.innerHTML = "";

    if (!data) {
        select.innerHTML = '<option>Selecione um dia</option>';
        return;
    }

    const dataSelecionada = new Date(data + "T00:00:00");
    const diaSemana = dataSelecionada.getDay();
    const periodosDisponveis = configPorDia[diaSemana];

    if (!periodosDisponveis || periodosDisponveis.length === 0) {
        const option = document.createElement("option");
        option.textContent = "❌ Dia indisponível";
        option.disabled = true;
        select.appendChild(option);
        return;
    }

    let temHorario = false;

    // Gerar horários para cada período
    periodosDisponveis.forEach(periodo => {
        const horaInicio = parseInt(periodo.inicio.split(":")[0]);
        const minInicio = parseInt(periodo.inicio.split(":")[1]);
        const horaFim = parseInt(periodo.fim.split(":")[0]);

        for (let h = horaInicio; h < horaFim; h++) {
            for (let min = (h === horaInicio ? minInicio : 0); min < 60; min += 60) {
                const hora = `${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;

                // Verificar se já está agendado
                const ocupado = agendamentos.some(a =>
                    a.data === data && a.hora === hora
                );

                if (!ocupado) {
                    const option = document.createElement("option");
                    option.value = hora;
                    option.textContent = hora;
                    select.appendChild(option);
                    temHorario = true;
                }
            }
        }
    });

    if (!temHorario) {
        const option = document.createElement("option");
        option.textContent = "❌ Sem horários disponíveis";
        option.disabled = true;
        select.appendChild(option);
    }
}

// ================= AGENDAR COM EMAIL =================
async function agendar() {
    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const data = document.getElementById("data").value;
    const hora = document.getElementById("hora").value;
    const servico = document.getElementById("servico").value.trim();

    if (!nome || !email || !telefone || !data || !hora || !servico) {
        alert("⚠️ Preencha TODOS os campos!");
        return;
    }

    if (!email.includes("@")) {
        alert("⚠️ Email inválido! Exemplo: seu@email.com");
        return;
    }

    if (telefone.length < 10) {
        alert("⚠️ Telefone inválido! Use o formato: 11 9 XXXX-XXXX");
        return;
    }

    const dataBrasil = new Date(data + "T00:00:00").toLocaleDateString("pt-BR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    try {
        const botao = event.target;
        botao.disabled = true;
        botao.textContent = "⏳ Processando...";

        if (CONFIG.EMAILJS_PUBLIC_KEY === "COLE_SUA_PUBLIC_KEY_AQUI") {
            throw new Error("EmailJS não configurado. Verifique suas chaves!");
        }

        await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, {
            cliente_nome: nome,
            to_email: email,
            email: email,
            telefone: telefone,
            data: dataBrasil,
            hora: hora,
            servico: servico
        });

        await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, {
            cliente_nome: nome,
            to_email: CONFIG.ADMIN_EMAIL,
            email: email,
            telefone: telefone,
            data: dataBrasil,
            hora: hora,
            servico: servico
        });

        const agendamento = {
            nome: nome,
            email: email,
            telefone: telefone,
            data: data,
            dataBrasil: dataBrasil,
            hora: hora,
            servico: servico,
            dataAgendamento: new Date().toLocaleString("pt-BR")
        };

        agendamentos.push(agendamento);
        localStorage.setItem("agendamentos", JSON.stringify(agendamentos));

        const mensagemDiv = document.getElementById("mensagem");
        mensagemDiv.innerHTML = `
            <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
                <h3 style="margin: 0 0 10px 0;">✅ Sucesso!</h3>
                <p style="margin: 8px 0;"><strong>Agendamento confirmado!</strong></p>
                <p style="margin: 8px 0;">📧 Email enviado para <strong>${email}</strong></p>
                <p style="margin: 8px 0;">💖 Nanda recebeu em <strong>${CONFIG.ADMIN_EMAIL}</strong></p>
                <hr style="border: none; border-top: 1px solid rgba(255,255,255,0.3); margin: 15px 0;">
                <p style="margin: 8px 0;"><strong>Data:</strong> ${dataBrasil} às ${hora}</p>
                <p style="margin: 8px 0;"><strong>Serviço:</strong> ${servico}</p>
            </div>
        `;
        mensagemDiv.style.display = "block";

        document.getElementById("nome").value = "";
        document.getElementById("email").value = "";
        document.getElementById("telefone").value = "";
        document.getElementById("data").value = "";
        document.getElementById("servico").value = "";
        document.getElementById("hora").innerHTML = '<option>Selecione um horário</option>';

        setTimeout(() => {
            mensagemDiv.style.display = "none";
        }, 6000);

    } catch (error) {
        console.error("Erro ao enviar email:", error);
        alert("❌ Erro ao enviar agendamento!\n\n" + error.message);
    } finally {
        const botao = event.target;
        botao.disabled = false;
        botao.textContent = "✨ Confirmar Agendamento";
    }
}

// ================= ADMIN - LISTA DE AGENDAMENTOS =================
function carregarAdmin() {
    const lista = document.getElementById("lista");
    const total = document.getElementById("total");
    
    if (!lista) return;

    lista.innerHTML = "";

    if (agendamentos.length === 0) {
        lista.innerHTML = "<li style='text-align: center; color: #999; background: #f9f9f9;'>📭 Nenhum agendamento ainda</li>";
        if (total) total.textContent = "0";
        return;
    }

    if (total) total.textContent = agendamentos.length;

    agendamentos.forEach((a, i) => {
        lista.innerHTML += `
        <li>
            <div>
                <strong>📅 ${a.dataBrasil}</strong> às <strong>⏰ ${a.hora}</strong><br>
                <strong>👤 ${a.nome}</strong><br>
                📞 ${a.telefone}<br>
                📧 ${a.email}<br>
                💅 <em>${a.servico}</em><br>
                <small style="color: #999;">Agendado em: ${a.dataAgendamento}</small>
            </div>
            <button onclick="excluir(${i})" style="width: auto; padding: 8px 12px; background: #ff6b6b;">❌ Deletar</button>
        </li>`;
    });
}

function excluir(i) {
    if (confirm("⚠️ Deseja realmente deletar este agendamento?")) {
        agendamentos.splice(i, 1);
        localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
        carregarAdmin();
        alert("✅ Agendamento removido!");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("lista")) {
        carregarAdmin();
    }
});