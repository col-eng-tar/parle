(function (r) {
  var S = {
    id: "sc-cafe",
    titre: "Commander au café",
    description: "Commande une boisson et de quoi manger dans un café à Londres, puis paye.",
    niveau: "debutant",
    icone: "☕",
    ia: {
      role: "You are a friendly waiter in a small café in London. Speak simply.",
      objectif: "Get the learner to order a drink, choose a size, say if it is for here or to take away, order food and pay.",
      premiereReplique: "Hi, welcome to the café! What can I get you?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hi, welcome to the café! What can I get you?",
          aide: "Commande une boisson : « I'd like a coffee, please. »",
          modele: "I'd like a coffee, please.",
          attentes: [
            { motsCles: ["coffee", "tea", "latte", "cappuccino", "americano", "hot chocolate", "juice", "water", "flat white", "espresso", "mocha", "chai", "smoothie", "milkshake", "coke", "cola", "soda", "lemonade", "milk", "decaf", "a cup of", "a glass of", "a bottle of"], reaction: "Good choice!", suite: "e2" }
          ],
          sinon: "Sorry, what would you like to drink? Try: I'd like a coffee."
        },
        e2: {
          tuteur: "Small, medium or large?",
          aide: "Choisis une taille : « A medium, please. »",
          modele: "A medium, please.",
          attentes: [
            { motsCles: ["small", "medium", "large", "regular", "big", "little"], reaction: "Okay, got it.", suite: "e3" }
          ],
          sinon: "Sorry, which size? Small, medium or large?"
        },
        e3: {
          tuteur: "Is that for here, or to take away?",
          aide: "Dis si c'est sur place (« For here ») ou à emporter (« To take away »).",
          modele: "For here, please.",
          attentes: [
            { motsCles: ["take away", "takeaway", "to go", "take out", "takeout"], reaction: "Sure, to go it is.", suite: "e4b" },
            { motsCles: ["for here", "eat in", "sit in", "sit down", "stay", "here", "inside", "in here", "eat here", "drink here", "have it here"], reaction: "Perfect, please sit down.", suite: "e4a" }
          ],
          sinon: "Sorry, do you want it here, or to take away?"
        },
        e4a: {
          tuteur: "Take any table you like. Would you like something to eat?",
          aide: "Dis ce que tu veux manger : « A muffin, please. » ou « No, thanks. »",
          modele: "A muffin, please.",
          attentes: [
            { motsCles: ["muffin", "cake", "cookie", "croissant", "sandwich", "brownie", "scone", "yes please", "i'd like a", "i'd like an", "i'd like some", "i would like a", "i would like an", "i would like some", "i'll have a", "i'll have an", "i'll have some", "can i have a", "can i have an", "can i have some", "could i have a", "could i have some", "donut", "doughnut", "bagel", "toast", "biscuit", "pastry", "salad", "soup", "pie"], reaction: "Good idea, they're fresh today.", suite: "e5" },
            { motsCles: ["no thanks", "no thank you", "nothing", "that's all", "that's it", "no", "not hungry", "i'm full", "i'm fine", "i'm good", "i'm ok", "i'm okay", "nothing for me"], reaction: "No problem.", suite: "e5" }
          ],
          sinon: "Sorry, what would you like to eat? Try: A muffin, please. Or: No, thank you."
        },
        e4b: {
          tuteur: "No problem, I'll put a lid on it. Would you like something to eat?",
          aide: "Dis ce que tu veux manger : « A cookie, please. » ou « No, thanks. »",
          modele: "A cookie, please.",
          attentes: [
            { motsCles: ["muffin", "cake", "cookie", "croissant", "sandwich", "brownie", "scone", "yes please", "i'd like a", "i'd like an", "i'd like some", "i would like a", "i would like an", "i would like some", "i'll have a", "i'll have an", "i'll have some", "can i have a", "can i have an", "can i have some", "could i have a", "could i have some", "donut", "doughnut", "bagel", "toast", "biscuit", "pastry", "salad", "soup", "pie"], reaction: "Good idea, they're fresh today.", suite: "e5" },
            { motsCles: ["no thanks", "no thank you", "nothing", "that's all", "that's it", "no", "not hungry", "i'm full", "i'm fine", "i'm good", "i'm ok", "i'm okay", "nothing for me"], reaction: "No problem.", suite: "e5" }
          ],
          sinon: "Sorry, what would you like to eat? Try: A muffin, please. Or: No, thank you."
        },
        e5: {
          tuteur: "That's six pounds fifty. Will you pay by cash or card?",
          aide: "Dis comment tu paies : « By card, please. »",
          modele: "By card, please.",
          attentes: [
            { motsCles: ["card", "cash", "contactless", "phone", "pay by", "i'll pay"], reaction: "Thank you.", suite: "e6" }
          ],
          sinon: "Sorry, cash or card?"
        },
        e6: {
          tuteur: "Here you go. Would you like a receipt?",
          aide: "Réponds par oui ou non : « No, thank you. »",
          modele: "No, thank you.",
          attentes: [
            { motsCles: ["yes please", "yes thank you", "yes thanks", "yes i would", "sure", "receipt please", "i'd like one", "i would like one", "no thanks", "no thank you", "no need", "i don't need", "i'm fine", "i'm good", "no receipt", "don't need", "don't want", "not needed", "i'd like a receipt", "i would like a receipt", "can i have a receipt", "can i have one"], reaction: "Okay, here you are.", suite: "e7" }
          ],
          sinon: "Sorry, do you want a receipt? Try: Yes, please. Or: No, thank you."
        },
        e7: { tuteur: "Enjoy your order, and have a lovely day!", fin: true }
      }
    },
    vocabulaire: [
      { en: "I'd like a coffee", fr: "je voudrais un café" },
      { en: "small, medium, large", fr: "petit, moyen, grand" },
      { en: "for here", fr: "sur place" },
      { en: "to take away", fr: "à emporter" },
      { en: "something to eat", fr: "quelque chose à manger" },
      { en: "by card", fr: "par carte" },
      { en: "a receipt", fr: "un reçu" }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
