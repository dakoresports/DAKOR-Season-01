
(() => {
  // Registration deadline: 14 January 2027, 11:59 PM IST
  const deadline = new Date("2027-01-15T00:00:00+05:30").getTime();

  const fields = ["days", "hours", "minutes", "seconds"];

  function tick() {
    const remaining = Math.max(0, deadline - Date.now());

    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining % 86400000) / 3600000),
      Math.floor((remaining % 3600000) / 60000),
      Math.floor((remaining % 60000) / 1000)
    ];

    fields.forEach((id, index) => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = String(values[index]).padStart(2, "0");
      }
    });

    if (remaining === 0) {
      document.querySelectorAll('a[href*="forms.gle"]').forEach(link => {
        link.classList.add("closed");
        link.setAttribute("aria-disabled", "true");

        link.addEventListener("click", event => {
          event.preventDefault();
          alert("Registration is closed.");
        });
      });
    }
  }

  tick();
  setInterval(tick, 1000);

  // Mobile navigation
  const menu = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");

  menu?.addEventListener("click", () => {
    nav?.classList.toggle("open");
  });

  nav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
    });
  });

  // Poster popup: show for 2 seconds
  const popup = document.getElementById("posterPop");
  const closeButton = document.getElementById("closePoster");

  function hidePoster() {
    popup?.classList.remove("show");
    popup?.setAttribute("aria-hidden", "true");
  }

  if (popup) {
    setTimeout(() => {
      popup.classList.add("show");
      popup.setAttribute("aria-hidden", "false");

      setTimeout(hidePoster, 2000);
    }, 700);
  }

  closeButton?.addEventListener("click", hidePoster);
})();
