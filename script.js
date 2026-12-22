
(() => {
  "use strict";

  /* REGISTRATION CONFIGURATION */

  const REGISTRATION_URL =
    "https://forms.gle/vL8HYtRvsW2AZsU27";

  // Registration closes at midnight after 14 January 2027.
  const REGISTRATION_DEADLINE =
    new Date("2027-01-15T00:00:00+05:30").getTime();

  /* COUNTDOWN */

  const timerFields = [
    "days",
    "hours",
    "minutes",
    "seconds"
  ];

  const registerLinks = document.querySelectorAll(
    'a[href*="forms.gle"]'
  );

  function closeRegistration() {
    registerLinks.forEach(link => {
      link.classList.add("closed");
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("title", "Registration is closed");

      link.addEventListener("click", event => {
        event.preventDefault();
        alert("Registration for DAKOR Season 01 is closed.");
      });
    });

    const timerLabel = document.querySelector(
      ".timer-wrap > p"
    );

    if (timerLabel) {
      timerLabel.textContent = "REGISTRATIONS CLOSED";
    }

    const timer = document.querySelector(".timer");

    if (timer) {
      timerFields.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = "00";
      });
    }
  }

  function updateCountdown() {
    const remaining = REGISTRATION_DEADLINE - Date.now();

    if (remaining <= 0) {
      closeRegistration();
      return;
    }

    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining % 86400000) / 3600000),
      Math.floor((remaining % 3600000) / 60000),
      Math.floor((remaining % 60000) / 1000)
    ];

    timerFields.forEach((id, index) => {
      const element = document.getElementById(id);

      if (element) {
        element.textContent =
          String(values[index]).padStart(2, "0");
      }
    });
  }

  updateCountdown();

  const countdownInterval = setInterval(() => {
    if (Date.now() >= REGISTRATION_DEADLINE) {
      clearInterval(countdownInterval);
    }

    updateCountdown();
  }, 1000);

  /* MOBILE NAVIGATION */

  const menuButton = document.getElementById("menuBtn");
  const navigation = document.getElementById("nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");

      menuButton.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", event => {
      if (
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* POSTER POPUP */

  const posterPopup = document.getElementById("posterPop");
  const closePoster = document.getElementById("closePoster");

  function hidePoster() {
    if (!posterPopup) return;

    posterPopup.classList.remove("show");
    posterPopup.setAttribute("aria-hidden", "true");
  }

  if (posterPopup) {
    window.setTimeout(() => {
      posterPopup.classList.add("show");
      posterPopup.setAttribute("aria-hidden", "false");

      // Automatically close after 2 seconds.
      window.setTimeout(hidePoster, 2000);
    }, 700);
  }

  if (closePoster) {
    closePoster.addEventListener("click", hidePoster);
  }

  /* ESCAPE KEY */

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      hidePoster();
    }
  });

})();
