(function (r) {
  var S = {
    id: "sc-support-technique",
    titre: "Appeler le support informatique",
    description: "Décris une panne de Wi-Fi à un technicien, donne ton numéro client et accepte un rendez-vous.",
    niveau: "intermediaire",
    icone: "📡",
    ia: {
      role: "You are Sam, a polite support technician at Northbridge Broadband, an internet provider. Speak clearly.",
      objectif: "Get the learner to describe a Wi-Fi outage: since when, the lights on the box, whether they restarted it. Then ask for the customer number and offer an appointment.",
      premiereReplique: "Hello, Northbridge Broadband support, this is Sam. How can I help you today?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hello, Northbridge Broadband support, this is Sam. How can I help you today?",
          aide: "Décris la panne : « My Wi-Fi is not working. »",
          modele: "My Wi-Fi is not working.",
          attentes: [
            { motsCles: ["wifi", "wi-fi", "wi fi", "not working", "is down", "can't connect", "cannot connect", "no signal", "no internet", "internet is down", "internet doesn't work", "internet isn't working", "internet is not working", "internet problem", "problem with my internet", "connection is down", "no connection", "lost my connection", "lost the connection", "connection problem", "problem with my connection", "problem with the connection"], reaction: "I'm sorry to hear that.", suite: "e2" }
          ],
          sinon: "Sorry, could you tell me what the problem is? Try: My internet is not working."
        },
        e2: {
          tuteur: "Let me help you. How long has the connection been down?",
          aide: "Dis depuis quand : « It's been down since … »",
          modele: "It's been down since yesterday morning.",
          attentes: [
            { motsCles: ["since", "for hours", "for days", "for two", "yesterday", "this morning", "last night", "ago", "it's been", "it has been", "all day"], reaction: "Okay, thank you.", suite: "e3" }
          ],
          sinon: "Sorry, since when? Try: It's been down since ..."
        },
        e3: {
          tuteur: "Could you look at your box? What colour are the lights?",
          aide: "Décris les voyants : « The light is red and blinking. »",
          modele: "The light is red and it's blinking.",
          attentes: [
            { motsCles: ["red", "orange", "green", "blue", "amber", "blinking", "flashing", "no light", "lights are off", "light is off"], reaction: "Thank you, that helps.", suite: "e4" }
          ],
          sinon: "Sorry, what colour is the light on the box?"
        },
        e4: {
          tuteur: "Have you already tried restarting the box?",
          aide: "Dis si tu as déjà redémarré la box : « Yes, I already restarted it. » ou « No, not yet. »",
          modele: "Yes, I already restarted it twice.",
          attentes: [
            { motsCles: ["not yet", "haven't", "have not", "didn't", "did not", "no"], reaction: "No problem, let's do that together.", suite: "e5b" },
            { motsCles: ["yes", "i have", "i did", "already", "i restarted", "i rebooted", "restarted it", "tried"], reaction: "Good, thank you for trying that.", suite: "e5a" }
          ],
          sinon: "Sorry, did you restart the box? Yes or no?"
        },
        e5a: {
          tuteur: "Then I need to check your line. Could I have your customer number, please?",
          aide: "Donne ton numéro client : « My customer number is … »",
          modele: "My customer number is four two seven nine.",
          attentes: [
            { motsCles: ["number is", "my number", "customer number", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "zero"], reaction: "Thank you, I found your account.", suite: "e6" }
          ],
          sinon: "Sorry, what is your customer number? Try: My customer number is ..."
        },
        e5b: {
          tuteur: "Please unplug the box for thirty seconds, then plug it back in. Could I have your customer number meanwhile?",
          aide: "Donne ton numéro client : « My customer number is … »",
          modele: "My customer number is four two seven nine.",
          attentes: [
            { motsCles: ["number is", "my number", "customer number", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "zero"], reaction: "Thank you, I found your account. The box is still down on my side.", suite: "e6" }
          ],
          sinon: "Sorry, what is your customer number? Try: My customer number is ..."
        },
        e6: {
          tuteur: "I'd like to send a technician. Would Thursday morning work for you?",
          aide: "Accepte (« Yes, that works for me. ») ou refuse (« Sorry, I can't on Thursday. »).",
          modele: "Yes, Thursday morning works for me.",
          attentes: [
            { motsCles: ["can't", "cannot", "not work", "doesn't work", "does not work", "another day", "different", "afternoon", "no"], reaction: "That's all right.", suite: "e6b" },
            { motsCles: ["yes", "works for me", "that works", "fine", "perfect", "okay", "ok", "sure", "good", "thursday works", "thursday morning works", "thursday is fine", "thursday is good", "thursday is perfect", "thursday's fine", "thursday's good"], reaction: "Perfect, I'll book it.", suite: "e7" }
          ],
          sinon: "Sorry, would Thursday morning work for you?"
        },
        e6b: {
          tuteur: "Would Friday afternoon be better for you?",
          aide: "Accepte : « Yes, Friday afternoon is fine. »",
          modele: "Yes, Friday afternoon is fine.",
          attentes: [
            { motsCles: ["yes", "friday", "works", "fine", "okay", "ok", "sure", "perfect", "good"], reaction: "Great, Friday afternoon it is.", suite: "e7" }
          ],
          sinon: "Sorry, is Friday afternoon okay for you?"
        },
        e7: {
          tuteur: "You're booked. A technician will call you before arriving. Is there anything else I can help with?",
          aide: "Remercie et dis que c'est tout : « No, that's all. Thank you. »",
          modele: "No, that's all. Thank you.",
          attentes: [
            { motsCles: ["no", "that's all", "that's it", "nothing", "no thanks", "no thank you", "nothing else", "that's everything", "all good", "i'm good", "bye", "goodbye"], reaction: "You're welcome.", suite: "e8" }
          ],
          sinon: "Sorry, do you need anything else? Try: No, that's all, thank you."
        },
        e8: { tuteur: "Thank you for calling Northbridge Broadband. Goodbye!", fin: true }
      }
    },
    vocabulaire: [
      { en: "the connection is down", fr: "la connexion est coupée" },
      { en: "since yesterday", fr: "depuis hier" },
      { en: "blinking light", fr: "voyant clignotant" },
      { en: "restart the box", fr: "redémarrer la box" },
      { en: "customer number", fr: "numéro client" },
      { en: "technician", fr: "technicien" },
      { en: "that works for me", fr: "ça me convient" },
      { en: "appointment", fr: "rendez-vous" }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
