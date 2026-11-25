(function (r) {
  var S = {
    id: "sc-se-presenter",
    titre: "Se présenter",
    description: "Dis qui tu es à un voisin : prénom, âge, ville, études ou travail, loisir.",
    niveau: "debutant",
    icone: "👋",
    ia: {
      role: "You are a friendly neighbour meeting the learner for the first time. Speak simply and slowly.",
      objectif: "Get the learner to say their name, age, city, studies or job, and one hobby.",
      premiereReplique: "Hi there! I don't think we've met. What's your name?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hi there! I'm your new neighbour. What's your name?",
          aide: "Donne ton prénom : « My name is … »",
          modele: "My name is Colin.",
          attentes: [
            { motsCles: ["my name is", "call me", "name's", "my name's", "name is", "i'm called", "i am called", "people call me"], reaction: "Nice to meet you!", suite: "e2" }
          ],
          sinon: "Sorry, what is your name? Try: My name is ..."
        },
        e2: {
          tuteur: "How old are you?",
          aide: "Dis ton âge : « I'm twenty years old. »",
          modele: "I'm twenty years old.",
          attentes: [
            { motsCles: ["years old", "year old", "my age is", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60"], reaction: "Oh, that's a good age!", suite: "e3" }
          ],
          sinon: "Sorry, how old are you? Try: I'm ... years old."
        },
        e3: {
          tuteur: "Where do you live?",
          aide: "Dis dans quelle ville tu habites : « I live in … »",
          modele: "I live in Lyon.",
          attentes: [
            { motsCles: ["i live in", "i'm from", "i am from", "live in", "i come from", "i live near", "i live close to", "i'm living in", "i am living in"], reaction: "Lovely place!", suite: "e4" }
          ],
          sinon: "Sorry, which city? Try: I live in ..."
        },
        e4: {
          tuteur: "Are you a student, or do you have a job?",
          aide: "Dis si tu es étudiant ou si tu travailles : « I'm a student. » ou « I work as … »",
          modele: "I'm a student.",
          attentes: [
            { motsCles: ["student", "study", "studying", "university", "college", "school"], reaction: "Great, studying is exciting!", suite: "e5a" },
            { motsCles: ["engineer", "technician", "employed", "i work", "i'm working", "i am working", "i have a job", "i've got a job"], reaction: "Interesting, work keeps you busy!", suite: "e5b" }
          ],
          sinon: "Sorry, are you a student, or do you work?"
        },
        e5a: {
          tuteur: "What do you study?",
          aide: "Dis ce que tu étudies : « I study computer networks. »",
          modele: "I study computer networks.",
          attentes: [
            { motsCles: ["i study", "i'm studying", "i am studying", "networks", "networking", "computer", "engineering", "science"], reaction: "That sounds useful!", suite: "e6" }
          ],
          sinon: "Sorry, what is your subject? Try: I study ..."
        },
        e5b: {
          tuteur: "What do you do exactly?",
          aide: "Dis ton métier : « I work as a technician. »",
          modele: "I work as a technician.",
          attentes: [
            { motsCles: ["i work as", "i work in", "i'm a", "i am a", "engineer", "technician", "developer"], reaction: "That sounds useful!", suite: "e6" }
          ],
          sinon: "Sorry, what is your job? Try: I work as ..."
        },
        e6: {
          tuteur: "What do you like to do in your free time?",
          aide: "Parle d'un loisir : « I like playing video games. »",
          modele: "I like playing video games.",
          attentes: [
            { motsCles: ["i like", "i love", "i enjoy", "i play", "i watch", "i read", "hobby", "music", "football", "games"], reaction: "Cool, that sounds fun!", suite: "e7" }
          ],
          sinon: "Sorry, what is your hobby? Try: I like ..."
        },
        e7: {
          tuteur: "Do you do that often?",
          aide: "Dis à quelle fréquence : « I do it every weekend. »",
          modele: "I do it every weekend.",
          attentes: [
            { motsCles: ["every", "often", "sometimes", "usually", "once", "twice", "weekend", "all the time", "a lot"], reaction: "Nice, I'd like to try it too!", suite: "e8" }
          ],
          sinon: "Sorry, how often? Try: I do it every ..."
        },
        e8: { tuteur: "It was great to meet you. See you around, bye!", fin: true }
      }
    },
    vocabulaire: [
      { en: "my name is", fr: "je m'appelle" },
      { en: "years old", fr: "ans" },
      { en: "I live in", fr: "j'habite à" },
      { en: "I'm a student", fr: "je suis étudiant" },
      { en: "I work as", fr: "je travaille comme" },
      { en: "free time", fr: "temps libre" },
      { en: "nice to meet you", fr: "enchanté" }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
