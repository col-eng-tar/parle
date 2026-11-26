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
            { motsCles: ["years old", "year old", "my age is", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty", "i'm 15", "i am 15", "15 years", "i'm 16", "i am 16", "16 years", "i'm 17", "i am 17", "17 years", "i'm 18", "i am 18", "18 years", "i'm 19", "i am 19", "19 years", "i'm 20", "i am 20", "20 years", "i'm 21", "i am 21", "21 years", "i'm 22", "i am 22", "22 years", "i'm 23", "i am 23", "23 years", "i'm 24", "i am 24", "24 years", "i'm 25", "i am 25", "25 years", "i'm 26", "i am 26", "26 years", "i'm 27", "i am 27", "27 years", "i'm 28", "i am 28", "28 years", "i'm 29", "i am 29", "29 years", "i'm 30", "i am 30", "30 years", "i'm 31", "i am 31", "31 years", "i'm 32", "i am 32", "32 years", "i'm 33", "i am 33", "33 years", "i'm 34", "i am 34", "34 years", "i'm 35", "i am 35", "35 years", "i'm 36", "i am 36", "36 years", "i'm 37", "i am 37", "37 years", "i'm 38", "i am 38", "38 years", "i'm 39", "i am 39", "39 years", "i'm 40", "i am 40", "40 years", "i'm 41", "i am 41", "41 years", "i'm 42", "i am 42", "42 years", "i'm 43", "i am 43", "43 years", "i'm 44", "i am 44", "44 years", "i'm 45", "i am 45", "45 years", "i'm 46", "i am 46", "46 years", "i'm 47", "i am 47", "47 years", "i'm 48", "i am 48", "48 years", "i'm 49", "i am 49", "49 years", "i'm 50", "i am 50", "50 years", "i'm 51", "i am 51", "51 years", "i'm 52", "i am 52", "52 years", "i'm 53", "i am 53", "53 years", "i'm 54", "i am 54", "54 years", "i'm 55", "i am 55", "55 years", "i'm 56", "i am 56", "56 years", "i'm 57", "i am 57", "57 years", "i'm 58", "i am 58", "58 years", "i'm 59", "i am 59", "59 years", "i'm 60", "i am 60", "60 years"], reaction: "Oh, that's a good age!", suite: "e3" }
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
            { motsCles: ["engineer", "technician", "employed", "i work", "i'm working", "i am working", "i have a job", "i've got a job", "teacher", "nurse", "doctor", "developer", "manager", "designer", "cashier", "waiter", "waitress", "chef", "cook", "driver", "mechanic", "electrician", "secretary", "accountant", "lawyer", "farmer", "i teach"], reaction: "Interesting, work keeps you busy!", suite: "e5b" }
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
