(function (r) {
  var S = {
    id: "sc-week-end",
    titre: "Raconter son week-end",
    description: "Raconte au passé ce que tu as fait ce week-end, avec qui, et tes projets pour le prochain.",
    niveau: "avance",
    icone: "🎉",
    ia: {
      role: "You are a curious colleague chatting on Monday morning. Ask natural follow-up questions and encourage the learner to use the past tense.",
      objectif: "Get the learner to tell what they did last weekend in the past tense, with whom, what they thought of it, and what they plan for next weekend.",
      premiereReplique: "Hey, good morning! How was your weekend? What did you get up to?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hey, good morning! How was your weekend? What did you get up to?",
          aide: "Raconte au passé : « I went to the beach and I saw some friends. »",
          modele: "I went to the beach and I saw some friends.",
          attentes: [
            { motsCles: ["went", "visited", "saw", "met", "travelled", "traveled", "trip", "hiked", "drove", "hung out", "went out", "beach", "park", "cinema", "restaurant", "party", "concert"], reaction: "Oh nice, you got out of the house!", suite: "e2a" },
            { motsCles: ["stayed", "watched", "played", "relaxed", "cooked", "slept", "rested", "at home", "had a nap", "had a rest", "had a lazy", "had a quiet", "spent time", "took it easy", "chilled", "had lunch", "had dinner", "had breakfast", "had brunch", "had a barbecue", "had a meal"], reaction: "Sounds like a relaxing weekend!", suite: "e2b" }
          ],
          sinon: "Sorry, I didn't catch that. What did you do last weekend? Try: I went ..."
        },
        e2a: {
          tuteur: "That sounds great. Who did you go with?",
          aide: "Dis avec qui : « I went with my friends. »",
          modele: "I went with my friends.",
          attentes: [
            { motsCles: ["with my", "with some", "with a", "friends", "family", "brother", "sister", "girlfriend", "boyfriend", "parents", "colleagues", "alone", "by myself"], reaction: "Lovely!", suite: "e3" }
          ],
          sinon: "Sorry, who was with you? Try: I went with ..."
        },
        e2b: {
          tuteur: "That's nice. Was anyone with you, or did you stay on your own?",
          aide: "Dis avec qui : « I stayed with my family. » ou « I was by myself. »",
          modele: "I stayed with my family.",
          attentes: [
            { motsCles: ["with my", "with some", "with a", "friends", "family", "brother", "sister", "girlfriend", "boyfriend", "parents", "colleagues", "alone", "by myself", "on my own"], reaction: "Lovely!", suite: "e3" }
          ],
          sinon: "Sorry, who was with you? Try: I was with ..."
        },
        e3: {
          tuteur: "So, what did you think of it? Did you enjoy it?",
          aide: "Donne ton avis au passé : « It was great, I really enjoyed it. »",
          modele: "It was great, I really enjoyed it.",
          attentes: [
            { motsCles: ["enjoyed", "loved", "liked", "it was", "was great", "amazing", "fun", "boring", "tiring", "relaxing", "awesome", "wonderful", "had a good time", "had a great time", "had fun", "good time", "great time", "it was nice", "really nice"], reaction: "I'm glad to hear that.", suite: "e3b" }
          ],
          sinon: "Sorry, what did you think? Try: It was ..."
        },
        e3b: {
          tuteur: "What was the best part of the weekend?",
          aide: "Décris le meilleur moment au passé : « The best part was when we ate together. »",
          modele: "The best part was when we ate together.",
          attentes: [
            { motsCles: ["the best part was", "best part", "the best moment", "when we", "i loved the", "i enjoyed the", "my favourite part", "my favorite part", "the best thing", "the highlight", "the food", "the meal", "the dinner", "the lunch", "the view", "the music"], reaction: "That sounds like a lovely moment.", suite: "e3c" }
          ],
          sinon: "Sorry, what was the best part? Try: The best part was ..."
        },
        e3c: {
          tuteur: "And what did you eat? Did you try anything new?",
          aide: "Dis ce que tu as mangé : « We ate pizza and I tried a new dessert. »",
          modele: "We ate pizza and I tried a new dessert.",
          attentes: [
            { motsCles: ["we ate", "i ate", "i had", "we had", "i tried", "we tried", "i cooked", "we cooked", "nothing new"], reaction: "Mmm, that sounds delicious!", suite: "e4" }
          ],
          sinon: "Sorry, what did you eat? Try: We ate ..."
        },
        e4: {
          tuteur: "Now, what are your plans for next weekend?",
          aide: "Parle du futur : « I'm going to visit my grandparents. »",
          modele: "I'm going to visit my grandparents.",
          attentes: [
            { motsCles: ["i'm going to", "i am going to", "i will", "i'll", "i'm planning", "i am planning", "going to", "plan to", "planning to", "hope to", "want to"], reaction: "That sounds like a good plan.", suite: "e5" }
          ],
          sinon: "Sorry, what will you do next weekend? Try: I'm going to ..."
        },
        e5: {
          tuteur: "Would you like to meet up one evening next week, after work?",
          aide: "Accepte ou refuse poliment : « Sure, that sounds good. » ou « Sorry, I'm busy. »",
          modele: "Sure, that sounds good.",
          attentes: [
            { motsCles: ["yes", "sure", "love to", "why not", "sounds good", "that would be", "of course", "i'd love", "i can't", "busy", "maybe next week", "maybe another time", "maybe later", "another time", "i'm busy", "i'm not free", "i have plans", "sorry i can't", "no thanks", "no thank you"], reaction: "Great, let's talk about it later.", suite: "e6" }
          ],
          sinon: "Sorry, would you like to meet up? Try: Sure! Or: Sorry, I'm busy."
        },
        e6: { tuteur: "Thanks for the chat. Have a great week!", fin: true }
      }
    },
    vocabulaire: [
      { en: "I went to", fr: "je suis allé à" },
      { en: "I stayed at home", fr: "je suis resté à la maison" },
      { en: "I met some friends", fr: "j'ai retrouvé des amis" },
      { en: "I really enjoyed it", fr: "ça m'a vraiment plu" },
      { en: "it was tiring", fr: "c'était fatigant" },
      { en: "I'm going to", fr: "je vais (futur proche)" },
      { en: "next weekend", fr: "le week-end prochain" }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
