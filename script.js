(() => {
  const data = window.DAKOR_DATA || {};
  const prizeGrid = document.getElementById("prizeGrid");
  if (prizeGrid) {
    const cards = (data.prizes || []).map(p =>
      `<article class="prize-card ${p.className || ""}"><span>${p.note}</span><h3>${p.place}</h3><strong>${p.award}</strong></article>`
    );
    prizeGrid.innerHTML = cards.join("");
  }
  const stageList = document.getElementById("stageList");
  if (stageList) stageList.innerHTML = (data.stages || []).map(s =>
    `<article class="stage"><span class="stage-number">${s.number}</span><div><h3>${s.name}</h3><b>${s.matches}</b><p>${s.description}</p></div></article>`
  ).join("");
  const leaderboardBody = document.getElementById("leaderboardBody");
  if (leaderboardBody && data.leaderboard && data.leaderboard.length) {
    leaderboardBody.innerHTML = data.leaderboard.map(x =>
      `<tr><td>${x.rank}</td><td>${escapeHtml(x.squad)}</td><td>${x.played}</td><td>${x.points}</td></tr>`
    ).join("");
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // Poster popup: once per browser session; closes automatically after four seconds.
  const modal = document.getElementById("posterModal");
  if (modal && !sessionStorage.getItem("dakorPosterSeen")) {
    window.setTimeout(() => {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      sessionStorage.setItem("dakorPosterSeen", "1");
      window.setTimeout(closePoster, 4000);
    }, 500);
  }
  function closePoster() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }
  if (modal) modal.querySelectorAll("[data-close-poster]").forEach(el => el.addEventListener("click", closePoster));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePoster(); });

  const form = document.getElementById("registrationForm");
  if (!form) return;
  const message = document.getElementById("registrationMessage");
  const submitButton = document.getElementById("registrationSubmit");
  let waiting = false;
  let timeoutId = null;

  window.addEventListener("message", event => {
    const result = event.data;
    if (!result || result.type !== "DAKOR_REGISTRATION_RESULT" || !waiting) return;
    waiting = false;
    if (timeoutId) clearTimeout(timeoutId);
    submitButton.disabled = false;
    submitButton.textContent = "SUBMIT REGISTRATION ↗";
    message.textContent = result.success
      ? "Registration successful. Your Registration ID is " + result.registrationId + ". Save this ID."
      : (result.message || "Registration could not be completed. Please try again.");
    if (result.success) form.reset();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity() || waiting) return;
    const endpoint = window.DAKOR_CONFIG && window.DAKOR_CONFIG.REGISTRATION_API_URL;
    if (!endpoint || !endpoint.endsWith("/exec")) {
      message.textContent = "Registration service is not configured. Please contact the DAKOR team.";
      return;
    }
    const fd = new FormData(form);
    const payload = {
      squadName: String(fd.get("squadName") || "").trim(),
      captainName: String(fd.get("captainName") || "").trim(),
      phone: String(fd.get("phone") || "").replace(/\D/g, ""),
      email: String(fd.get("email") || "").trim(),
      consent: fd.get("consent") === "on",
      players: [1,2,3,4].map(i => ({
        ign: String(fd.get(`player${i}Name`) || "").trim(),
        uid: String(fd.get(`player${i}Uid`) || "").trim()
      }))
    };
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.name = "payload";
    hidden.value = JSON.stringify(payload);
    const old = form.querySelector('input[name="payload"]');
    if (old) old.remove();
    form.appendChild(hidden);
    form.method = "POST";
    form.action = endpoint;
    form.target = "registrationTarget";
    waiting = true;
    submitButton.disabled = true;
    submitButton.textContent = "SUBMITTING...";
    message.textContent = "Submitting your squad details. Please wait...";
    HTMLFormElement.prototype.submit.call(form);
    timeoutId = window.setTimeout(() => {
      if (!waiting) return;
      waiting = false;
      submitButton.disabled = false;
      submitButton.textContent = "SUBMIT REGISTRATION ↗";
      message.textContent = "No confirmation was received. Check the DAKOR team before submitting again to avoid duplicate entries.";
    }, 30000);
  });
})();
