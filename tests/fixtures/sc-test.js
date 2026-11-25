// Scénario de test (jamais listé dans app/scenarios/index.js). 4 étapes, dont un embranchement.
(function (r) {
  var S = {
    id: "sc-test",
    titre: "Scénario de test",
    description: "Petit dialogue pour tester le moteur.",
    niveau: "debutant",
    icone: "🧪",
    ia: {
      role: "You are a friendly tester.",
      objectif: "Ask the learner whether they like coffee or tea.",
      premiereReplique: "Hello! Do you prefer coffee or tea?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hello! Do you prefer coffee or tea?",
          aide: "Dis si tu préfères le café ou le thé : « I like … »",
          modele: "I like coffee.",
          attentes: [
            { motsCles: ["coffee"], reaction: "Coffee, nice!", suite: "e2" },
            { motsCles: ["tea"], reaction: "Tea, lovely!", suite: "e3" }
          ],
          sinon: "Sorry, coffee or tea?"
        },
        e2: {
          tuteur: "How many coffees do you drink a day?",
          aide: "Donne un nombre : « I drink two. »",
          modele: "I drink two.",
          attentes: [
            { motsCles: ["i drink", "i have", "i'd have"], reaction: "That's a lot!", suite: "e4" }
          ],
          sinon: "Sorry, how many a day?"
        },
        e3: {
          tuteur: "Do you add milk to your tea?",
          aide: "Réponds par oui ou non : « Yes, I do. »",
          modele: "Yes, I do.",
          attentes: [
            { motsCles: ["yes", "no"], reaction: "Okay!", suite: "e4" }
          ],
          sinon: "Sorry, milk or no milk?"
        },
        e4: { tuteur: "Thanks for chatting. Bye!", fin: true }
      }
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
