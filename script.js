(() => {
  const data = window.DAKOR_DATA || {};
  const $ = (selector) => document.querySelector(selector);

  const prizeGrid = $('#prizeGrid');
  (data.prizes || []).forEach((prize, index) => {
    const card = document.createElement('article');
    card.className = `prize-card ${prize.className || ''}`;
    card.innerHTML = `<span class="prize-number">0${index + 1}</span><span class="prize-note"></span><h3></h3><strong class="prize-amount"></strong>`;
    card.querySelector('.prize-note').textContent = prize.note;
    card.querySelector('h3').textContent = prize.place;
    card.querySelector('.prize-amount').textContent = prize.award;
    prizeGrid.appendChild(card);
  });

  const stageList = $('#stageList');
  (data.stages || []).forEach((stage) => {
    const item = document.createElement('article');
    item.className = 'stage-item';
    item.innerHTML = `<span class="stage-number"></span><div class="stage-main"><h3></h3><p></p></div><span class="stage-matches"></span>`;
    item.querySelector('.stage-number').textContent = stage.number;
    item.querySelector('h3').textContent = stage.name;
    item.querySelector('.stage-main p').textContent = stage.description;
    item.querySelector('.stage-matches').textContent = stage.matches;
    stageList.appendChild(item);
  });

  const leaderboardBody = $('#leaderboardBody');
  if (Array.isArray(data.leaderboard) && data.leaderboard.length) {
    leaderboardBody.replaceChildren();
    [...data.leaderboard].sort((a, b) => a.rank - b.rank).forEach((team) => {
      const row = document.createElement('tr');
      [String(team.rank).padStart(2, '0'), team.squad, team.played, team.points].forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = value ?? '—';
        row.appendChild(cell);
      });
      leaderboardBody.appendChild(row);
    });
  }

  document.querySelectorAll('[data-registration]').forEach((link) => {
    if (data.registrationUrl) {
      link.href = data.registrationUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'REGISTER YOUR SQUAD ↗';
    } else {
      link.href = '#register';
      link.addEventListener('click', (event) => {
        event.preventDefault();
        alert('Registration link will be announced by DAKOR.');
      });
    }
  });

  $('#year').textContent = new Date().getFullYear();
  const toggle = $('#menuToggle');
  const nav = $('#mainNav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
})();
