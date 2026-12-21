
/*
  DAKOR SEASON 01
  Official tournament content configuration.
  Registration is handled through the DAKOR Apps Script API.
  Add only verified leaderboard results.
*/

window.DAKOR_DATA = {
  registrationUrl: "",

  prizes: [
    {
      place: "CHAMPION",
      award: "₹5,000",
      note: "1ST PLACE",
      className: "gold"
    },
    {
      place: "RUNNER-UP",
      award: "₹3,000",
      note: "2ND PLACE",
      className: "silver"
    },
    {
      place: "SECOND RUNNER-UP",
      award: "₹1,500",
      note: "3RD PLACE",
      className: "bronze"
    },
    {
      place: "MVP",
      award: "₹500",
      note: "MOST VALUABLE PLAYER",
      className: "mvp"
    }
  ],

  stages: [
    {
      number: "01",
      name: "QUALIFIERS",
      matches: "3 MATCHES PER SQUAD",
      description: "All successfully registered and confirmed squads compete. Points from all three matches are added to determine qualification."
    },
    {
      number: "02",
      name: "SEMI-FINALS",
      matches: "3 MATCHES PER SQUAD",
      description: "Qualified squads compete again. The top 12 squads on aggregate points advance to the Grand Final."
    },
    {
      number: "03",
      name: "GRAND FINAL",
      matches: "5 MATCHES · 12 SQUADS",
      description: "The final 12 squads compete across five matches. The squad with the highest combined points becomes the DAKOR Season 01 Champion."
    }
  ],

  leaderboard: [
    // Add verified results only.
    // Example:
    // { rank: 1, squad: "SQUAD NAME", played: 3, points: 57 }
  ]
};
