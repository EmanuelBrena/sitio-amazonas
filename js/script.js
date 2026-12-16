
// ============================================================
// CONFIGURAÇÕES
// ============================================================

const WHATSAPP_NUMBER = "555499548261";

const GOOGLE_CALENDAR_API =
  "https://script.google.com/macros/s/AKfycby7OCujxqK3ZuE0UOI3KXgBu7puA6J-w8WLGbmmuB-sTVDzgzDGB4rt940WarKLKNxikg/exec";

const mensagemPadrao =
  "Olá! Encontrei o site do Sítio Amazonas e gostaria de consultar informações sobre a locação.";

const whatsappUrl =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagemPadrao)}`;

document.querySelectorAll(".whatsapp-link").forEach(link => {
  link.href = whatsappUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

// ============================================================
// ANO DO RODAPÉ
// ============================================================

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

// ============================================================
// MENU RESPONSIVO
// ============================================================

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menuButton.textContent = open ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menu");
      menuButton.textContent = "☰";
    });
  });

  document.addEventListener("click", event => {
    if (
      !nav.contains(event.target) &&
      !menuButton.contains(event.target) &&
      nav.classList.contains("open")
    ) {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "☰";
    }
  });
}

// ============================================================
// EFEITO DE ENTRADA AO ROLAR A PÁGINA
// ============================================================

const revealItems = document.querySelectorAll(
  ".intro > .container, .heading, .feature, .gallery-grid a, .occasion-photo, .occasions .two-col > div, .booking-box"
);

revealItems.forEach(item => item.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}

// ============================================================
// CALENDÁRIO DE DISPONIBILIDADE - GOOGLE CALENDAR
// ============================================================

(function () {
  const grid = document.getElementById("cal-grid");
  const title = document.getElementById("cal-title");
  const statusBox = document.getElementById("cal-status");
  const prevButton = document.getElementById("cal-prev");
  const nextButton = document.getElementById("cal-next");

  if (!grid || !title || !statusBox || !prevButton || !nextButton) {
    return;
  }

  const MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril",
    "Maio", "Junho", "Julho", "Agosto",
    "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  let availableDates = new Set();
  let bookedDates = new Set();
  let estado = "carregando";

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const primeiroMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const ultimoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 12, 1);

  let mesVisivel = new Date(primeiroMes);

  function formatarData(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function formatarDataBrasileira(chave) {
    const [ano, mes, dia] = chave.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function mostrarStatus() {
    statusBox.textContent = "";
    statusBox.className = "calendar-status";

    if (estado === "carregando") {
      statusBox.textContent = "Atualizando disponibilidade...";
      return;
    }

    if (estado === "erro") {
      statusBox.classList.add("error");
      statusBox.textContent =
        "Não foi possível consultar as datas. Tente novamente ou fale pelo WhatsApp.";

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "calendar-retry";
      retry.textContent = "Tentar novamente";
      retry.addEventListener("click", carregarReservas);

      statusBox.appendChild(retry);
    }
  }

  function selecionarData(chave) {
    const data = formatarDataBrasileira(chave);

    const mensagem =
      `Olá! Encontrei o site do Sítio Amazonas e gostaria de solicitar um orçamento para alugar o espaço no dia ${data}. Essa data está disponível?`;

    const url =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function renderCalendar() {
    const ano = mesVisivel.getFullYear();
    const mes = mesVisivel.getMonth();

    title.textContent = `${MESES[mes]} de ${ano}`;

    prevButton.disabled = mesVisivel <= primeiroMes;
    nextButton.disabled = mesVisivel >= ultimoMes;

    grid.innerHTML = "";

    DIAS.forEach(dia => {
      const cabecalho = document.createElement("span");
      cabecalho.className = "cal-weekday";
      cabecalho.textContent = dia;
      grid.appendChild(cabecalho);
    });

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDias = new Date(ano, mes + 1, 0).getDate();

    for (let i = 0; i < primeiroDiaSemana; i++) {
      const vazio = document.createElement("span");
      vazio.className = "cal-day empty";
      vazio.setAttribute("aria-hidden", "true");
      grid.appendChild(vazio);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const data = new Date(ano, mes, dia);
      const chave = formatarData(data);

      const celula = document.createElement("button");
      celula.type = "button";
      celula.className = "cal-day";
      celula.textContent = dia;

      if (data < hoje) {
        celula.classList.add("past");
        celula.disabled = true;
        celula.setAttribute("aria-label", `${dia} de ${MESES[mes]}: data passada`);
      } else if (estado === "ok") {
        if (bookedDates.has(chave)) {
          celula.classList.add("booked");
          celula.disabled = true;
          celula.setAttribute("aria-label", `${dia} de ${MESES[mes]}: reservado`);
        } else if (availableDates.has(chave)) {
          celula.classList.add("free");
          celula.disabled = false;
          celula.setAttribute("aria-label", `${dia} de ${MESES[mes]}: disponível para locação`);

          celula.addEventListener("click", () => {
            selecionarData(chave);
          });
        } else {
          celula.classList.add("unknown");
          celula.disabled = true;
          celula.setAttribute("aria-label", `${dia} de ${MESES[mes]}: sem disponibilidade cadastrada`);
        }
      } else {
        celula.classList.add("unknown");
        celula.disabled = true;
      }

      if (data.getTime() === hoje.getTime()) {
        celula.classList.add("today");
      }

      grid.appendChild(celula);
    }

    mostrarStatus();
  }

  prevButton.addEventListener("click", () => {
    if (mesVisivel > primeiroMes) {
      mesVisivel = new Date(
        mesVisivel.getFullYear(),
        mesVisivel.getMonth() - 1,
        1
      );

      renderCalendar();
    }
  });

  nextButton.addEventListener("click", () => {
    if (mesVisivel < ultimoMes) {
      mesVisivel = new Date(
        mesVisivel.getFullYear(),
        mesVisivel.getMonth() + 1,
        1
      );

      renderCalendar();
    }
  });

  function carregarReservas() {
    estado = "carregando";
    availableDates = new Set();
    bookedDates = new Set();

    renderCalendar();

    const inicio = primeiroMes;
    const fim = new Date(
      ultimoMes.getFullYear(),
      ultimoMes.getMonth() + 1,
      1
    );

    const callbackName =
      "receberReservasGoogle_" + Date.now();

    let finalizado = false;
    let timeout;

    const script = document.createElement("script");

    function encerrar() {
      finalizado = true;
      clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    function falhar(erro) {
      if (finalizado) return;

      console.error(erro);
      encerrar();

      estado = "erro";
      availableDates = new Set();
      bookedDates = new Set();

      renderCalendar();
    }

    window[callbackName] = function (resposta) {
      if (finalizado) return;

      if (
        resposta &&
        resposta.success === true &&
        Array.isArray(resposta.availableDates) &&
        Array.isArray(resposta.bookedDates)
      ) {
        availableDates = new Set(resposta.availableDates);
        bookedDates = new Set(resposta.bookedDates);

        encerrar();
        estado = "ok";

        renderCalendar();
      } else {
        falhar("Resposta inválida do Google Calendar.");
      }
    };

    script.src =
      `${GOOGLE_CALENDAR_API}?callback=${callbackName}` +
      `&start=${formatarData(inicio)}` +
      `&end=${formatarData(fim)}`;

    script.onerror = () => {
      falhar("Erro ao conectar com o Google Calendar.");
    };

    timeout = setTimeout(() => {
      falhar("Tempo esgotado ao consultar o Google Calendar.");
    }, 12000);

    document.body.appendChild(script);
  }

  renderCalendar();
  carregarReservas();
})();
