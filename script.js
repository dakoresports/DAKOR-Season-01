
(() => {
  "use strict";

  const data = window.DAKOR_DATA || {};
  const config = window.DAKOR_CONFIG || {};
  const endpoint = config.REGISTRATION_API_URL || "";

  /* ---------------------------------
     HELPER FUNCTIONS
  --------------------------------- */

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function setMessage(element, message, state) {
    if (!element) return;

    element.textContent = message;
    element.dataset.state = state || "info";
  }

  function isValidEndpoint() {
    return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(endpoint);
  }

  /* ---------------------------------
     PRIZE DISTRIBUTION
  --------------------------------- */

  const prizeGrid = document.getElementById("prizeGrid");

  if (prizeGrid) {
    prizeGrid.innerHTML = (data.prizes || []).map(prize => `
      <article class="prize-card ${escapeHtml(prize.className || "")}">
        <span>${escapeHtml(prize.note)}</span>
        <h3>${escapeHtml(prize.place)}</h3>
        <strong>${escapeHtml(prize.award)}</strong>
      </article>
    `).join("");
  }

  /* ---------------------------------
     TOURNAMENT STAGES
  --------------------------------- */

  const stageList = document.getElementById("stageList");

  if (stageList) {
    stageList.innerHTML = (data.stages || []).map(stage => `
      <article class="stage">
        <span class="stage-number">${escapeHtml(stage.number)}</span>
        <div>
          <h3>${escapeHtml(stage.name)}</h3>
          <b>${escapeHtml(stage.matches)}</b>
          <p>${escapeHtml(stage.description)}</p>
        </div>
      </article>
    `).join("");
  }

  /* ---------------------------------
     LEADERBOARD
  --------------------------------- */

  const leaderboardBody = document.getElementById("leaderboardBody");

  if (leaderboardBody && data.leaderboard) {
    if (data.leaderboard.length) {
      leaderboardBody.innerHTML = data.leaderboard.map(item => `
        <tr>
          <td>${escapeHtml(item.rank)}</td>
          <td>${escapeHtml(item.squad)}</td>
          <td>${escapeHtml(item.played)}</td>
          <td>${escapeHtml(item.points)}</td>
        </tr>
      `).join("");
    }
  }

  /* ---------------------------------
     CURRENT YEAR
  --------------------------------- */

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* ---------------------------------
     MOBILE NAVIGATION
  --------------------------------- */

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------------------------
     POSTER POPUP
     Automatically closes after 2 seconds.
  --------------------------------- */

  const modal = document.getElementById("posterModal");
  let posterTimer = null;

  function closePoster() {
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    if (posterTimer) {
      clearTimeout(posterTimer);
      posterTimer = null;
    }
  }

  if (modal && !sessionStorage.getItem("dakorPosterSeen")) {
    window.setTimeout(() => {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");

      sessionStorage.setItem("dakorPosterSeen", "1");

      posterTimer = window.setTimeout(closePoster, 2000);
    }, 500);
  }

  if (modal) {
    modal.querySelectorAll("[data-close-poster]").forEach(element => {
      element.addEventListener("click", closePoster);
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePoster();
  });

  /* ---------------------------------
     REGISTRATION SUBMISSION
  --------------------------------- */

  const form = document.getElementById("registrationForm");
  const registrationMessage = document.getElementById("registrationMessage");
  const submitButton = document.getElementById("registrationSubmit");

  let registrationWaiting = false;
  let registrationTimeout = null;

  function setRegistrationButton(disabled, label) {
    if (!submitButton) return;

    submitButton.disabled = disabled;
    submitButton.textContent = label;
  }

  window.addEventListener("message", event => {
    const result = event.data;

    if (
      !registrationWaiting ||
      !result ||
      result.type !== "DAKOR_REGISTRATION_RESULT"
    ) {
      return;
    }

    registrationWaiting = false;

    if (registrationTimeout) {
      clearTimeout(registrationTimeout);
      registrationTimeout = null;
    }

    setRegistrationButton(false, "SUBMIT REGISTRATION ↗");

    if (result.success) {
      setMessage(
        registrationMessage,
        "Registration submitted successfully. Registration ID: " +
          result.registrationId +
          ". Your current status is PAYMENT PENDING. Save your Registration ID.",
        "success"
      );

      form.reset();
    } else {
      setMessage(
        registrationMessage,
        result.message || "Registration could not be completed. Please try again.",
        "error"
      );
    }
  });

  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();

      if (!form.reportValidity() || registrationWaiting) return;

      if (!isValidEndpoint()) {
        setMessage(
          registrationMessage,
          "Registration service is not configured. Please contact the DAKOR team.",
          "error"
        );
        return;
      }

      const formData = new FormData(form);

      const payload = {
        squadName: String(formData.get("squadName") || "").trim(),
        captainName: String(formData.get("captainName") || "").trim(),
        phone: String(formData.get("phone") || "").replace(/\D/g, ""),
        email: String(formData.get("email") || "").trim(),
        consent: formData.get("consent") === "on",

        players: [1, 2, 3, 4].map(index => ({
          ign: String(formData.get(`player${index}Name`) || "").trim(),
          uid: String(formData.get(`player${index}Uid`) || "").trim()
        }))
      };

      let hidden = form.querySelector('input[name="payload"]');

      if (!hidden) {
        hidden = document.createElement("input");
        hidden.type = "hidden";
        hidden.name = "payload";
        form.appendChild(hidden);
      }

      hidden.value = JSON.stringify(payload);

      form.method = "POST";
      form.action = endpoint;
      form.target = "registrationTarget";

      registrationWaiting = true;

      setRegistrationButton(true, "SUBMITTING...");

      setMessage(
        registrationMessage,
        "Submitting your squad details. Please wait...",
        "info"
      );

      HTMLFormElement.prototype.submit.call(form);

      registrationTimeout = window.setTimeout(() => {
        if (!registrationWaiting) return;

        registrationWaiting = false;

        setRegistrationButton(false, "SUBMIT REGISTRATION ↗");

        setMessage(
          registrationMessage,
          "No confirmation received. Please check with the DAKOR team before submitting again to avoid duplicate registration.",
          "error"
        );
      }, 30000);
    });
  }

  /* ---------------------------------
     REGISTRATION STATUS CHECKER
     Google Sheets is the source of truth.
     Uses JSONP to avoid cross-origin fetch issues.
  --------------------------------- */

  const statusForm = document.getElementById("statusCheckForm");
  const statusMessage = document.getElementById("statusMessage");
  const statusButton = statusForm
    ? statusForm.querySelector('button[type="submit"]')
    : null;

  let statusRequestNumber = 0;
  let activeStatusScript = null;
  let statusTimeout = null;

  function checkStatus(registrationId, phone) {
    return new Promise((resolve, reject) => {
      if (!isValidEndpoint()) {
        reject(new Error("Status service is not configured."));
        return;
      }

      if (activeStatusScript) {
        activeStatusScript.remove();
        activeStatusScript = null;
      }

      if (statusTimeout) {
        clearTimeout(statusTimeout);
        statusTimeout = null;
      }

      const callbackName =
        "__dakorStatusCallback" + Date.now() + (++statusRequestNumber);

      const script = document.createElement("script");
      activeStatusScript = script;

      const params = new URLSearchParams({
        action: "check",
        registrationId: registrationId,
        phone: phone,
        callback: callbackName
      });

      let completed = false;

      function cleanup() {
        if (completed) return;

        completed = true;
        script.remove();

        if (window[callbackName]) {
          delete window[callbackName];
        }

        if (statusTimeout) {
          clearTimeout(statusTimeout);
          statusTimeout = null;
        }

        if (activeStatusScript === script) {
          activeStatusScript = null;
        }
      }

      window[callbackName] = result => {
        cleanup();

        if (result && result.success) {
          resolve(result);
        } else {
          reject(new Error(
            result && result.message
              ? result.message
              : "Registration status could not be found."
          ));
        }
      };

      script.onerror = () => {
        cleanup();
        reject(new Error("Unable to connect to the registration service."));
      };

      script.src = endpoint + "?" + params.toString();

      statusTimeout = window.setTimeout(() => {
        cleanup();
        reject(new Error("Status request timed out. Please try again."));
      }, 15000);

      document.body.appendChild(script);
    });
  }

  function getStatusPresentation(status) {
    const value = String(status || "").trim().toUpperCase();

    const presentations = {
      "PAYMENT PENDING": {
        title: "PAYMENT PENDING",
        message: "Your squad details have been received. Payment verification is still pending.",
        state: "pending"
      },

      "REGISTERED": {
        title: "OFFICIALLY REGISTERED",
        message: "Your payment has been verified. Your squad is officially registered for DAKOR Season 01.",
        state: "success"
      },

      "REJECTED": {
        title: "REGISTRATION REJECTED",
        message: "Please contact the DAKOR team for further information.",
        state: "error"
      },

      "CANCELLED": {
        title: "REGISTRATION CANCELLED",
        message: "This registration has been cancelled. Please contact the DAKOR team if you need assistance.",
        state: "error"
      }
    };

    return presentations[value] || {
      title: value || "STATUS NOT UPDATED",
      message: "Please contact the DAKOR team for clarification.",
      state: "info"
    };
  }

  if (statusForm) {
    statusForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!statusForm.reportValidity()) return;

      const registrationId = String(
        statusForm.elements.statusRegistrationId?.value || ""
      ).trim();

      const phone = String(
        statusForm.elements.statusPhone?.value || ""
      ).replace(/\D/g, "");

      if (!registrationId || !/^[0-9]{10}$/.test(phone)) {
        setMessage(
          statusMessage,
          "Enter a valid Registration ID and 10-digit Captain Phone.",
          "error"
        );
        return;
      }

      if (statusButton) {
        statusButton.disabled = true;
        statusButton.textContent = "CHECKING...";
      }

      setMessage(
        statusMessage,
        "Checking the latest registration status...",
        "info"
      );

      try {
        const result = await checkStatus(registrationId, phone);
        const presentation = getStatusPresentation(result.status);

        setMessage(
          statusMessage,
          presentation.title + "\n" +
          "Squad: " + result.squadName + "\n" +
          presentation.message,
          presentation.state
        );

      } catch (error) {
        setMessage(
          statusMessage,
          error.message || "Unable to check registration status.",
          "error"
        );

      } finally {
        if (statusButton) {
          statusButton.disabled = false;
          statusButton.textContent = "CHECK STATUS ↗";
        }
      }
    });
  }

})();
