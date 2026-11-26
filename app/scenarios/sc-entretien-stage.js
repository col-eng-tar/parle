(function (r) {
  var S = {
    id: "sc-entretien-stage",
    titre: "Entretien pour un stage en réseaux",
    description: "Présente-toi, parle de tes études et d'une compétence technique à une recruteuse.",
    niveau: "intermediaire",
    icone: "💼",
    ia: {
      role: "You are Helen, a recruiter at Brightwave IT, a small IT company. You interview the learner for a networking internship. Be polite and professional.",
      objectif: "Get the learner to introduce themselves, talk about their studies, one technical skill (switches or IP addressing), one quality, and ask a question at the end.",
      premiereReplique: "Good morning, I'm Helen from Brightwave IT. Thanks for coming. Could you introduce yourself?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Good morning, I'm Helen from Brightwave IT. Thanks for coming. Could you introduce yourself?",
          aide: "Présente-toi : « My name is … and I'm … years old. »",
          modele: "My name is Colin and I'm twenty years old.",
          attentes: [
            { motsCles: ["my name is", "call me", "nice to meet you", "pleased to meet you", "my name's", "name is", "i'm a student", "i am a student", "i'm studying", "i am studying", "i study", "years old"], reaction: "Nice to meet you.", suite: "e2" }
          ],
          sinon: "Sorry, could you introduce yourself? Try: My name is ..."
        },
        e2: {
          tuteur: "What are you studying at the moment?",
          aide: "Parle de tes études : « I'm studying computer networks at university. »",
          modele: "I'm studying computer networks at university.",
          attentes: [
            { motsCles: ["i study", "i'm studying", "i am studying", "degree", "diploma", "networks", "networking", "computer science", "engineering", "university", "college"], reaction: "That's very relevant for this internship.", suite: "e3" }
          ],
          sinon: "Sorry, what do you study? Try: I'm studying ..."
        },
        e3: {
          tuteur: "Which technical skill are you most comfortable with: switches or IP addressing?",
          aide: "Choisis une compétence : « I can configure switches and VLANs. » ou « I understand IP addressing and subnets. »",
          modele: "I can configure switches and VLANs.",
          attentes: [
            { motsCles: ["switch", "switches", "vlan", "vlans", "configure", "configuring"], reaction: "Switches are important in our work.", suite: "e4a" },
            { motsCles: ["ip addressing", "ip address", "ip addresses", "subnet", "subnets", "subnetting", "dhcp", "addressing"], reaction: "IP addressing is a key skill for us.", suite: "e4b" }
          ],
          sinon: "Sorry, are you better with switches or with IP addressing?"
        },
        e4a: {
          tuteur: "Great. Could you describe a project where you configured a switch?",
          aide: "Raconte un exemple : « At school, I configured a switch with three VLANs. »",
          modele: "At school, I configured a switch with three VLANs in a lab.",
          attentes: [
            { motsCles: ["i configured", "i set up", "i created", "i built", "at school", "in class", "in a lab", "project", "lab", "we configured"], reaction: "That's good practical experience.", suite: "e5" }
          ],
          sinon: "Sorry, could you give me an example? Try: At school, I configured ..."
        },
        e4b: {
          tuteur: "Great. Could you give an example of how you used subnetting?",
          aide: "Raconte un exemple : « In a lab, I split a network into four subnets. »",
          modele: "In a lab, I split a network into four subnets.",
          attentes: [
            { motsCles: ["i split", "i divided", "i used", "i created", "i set up", "i designed", "at school", "in class", "in a lab", "project", "lab", "subnets"], reaction: "That's good practical experience.", suite: "e5" }
          ],
          sinon: "Sorry, could you give me an example? Try: In a lab, I used ..."
        },
        e5: {
          tuteur: "Thank you. What would you say is your best quality?",
          aide: "Dis une qualité : « I'm curious and I learn quickly. »",
          modele: "I'm curious and I learn quickly.",
          attentes: [
            { motsCles: ["hard-working", "hardworking", "hard working", "curious", "organized", "organised", "patient", "reliable", "team player", "quick learner", "i'm good at", "i am good at", "motivated", "serious", "creative", "rigorous", "autonomous", "independent", "punctual", "friendly", "careful", "my best quality", "my main quality", "i learn quickly", "i learn fast", "fast learner", "hard worker", "i work hard", "good worker"], reaction: "That's a great quality in a team.", suite: "e6" }
          ],
          sinon: "Sorry, what is your best quality? Try: I'm ..."
        },
        e6: {
          tuteur: "Now, do you have any questions for me?",
          aide: "Pose une question : « What will my daily tasks be? »",
          modele: "What will my daily tasks be?",
          attentes: [
            { motsCles: ["what will", "what would", "what is", "what's", "what are", "what does", "what kind", "how many", "how long", "how does", "how do", "when will", "when do", "when does", "who will", "who is", "who would", "can you tell", "could you tell", "can i", "could i", "will i", "would i", "is there", "are there", "do you have", "do you use", "do you offer", "do you work", "i'd like to know", "i would like to know", "what time", "where is", "where will", "where do", "where does", "where would", "how much", "do i", "do we", "will there", "would there", "is it", "is the", "are the", "does the", "why do", "why did", "why is", "should i"], reaction: "Good question! You would help our team to monitor and fix network problems.", suite: "e7" }
          ],
          sinon: "Sorry, do you have a question about the internship? Try: What will ..."
        },
        e7: {
          tuteur: "When would you be available to start the internship?",
          aide: "Dis quand tu peux commencer : « I could start next month. »",
          modele: "I could start next month.",
          attentes: [
            { motsCles: ["next", "month", "monday", "september", "january", "immediately", "right away", "as soon as", "weeks", "i could start", "i can start", "available"], reaction: "Perfect, that works for us.", suite: "e8" }
          ],
          sinon: "Sorry, when can you start? Try: I could start ..."
        },
        e8: { tuteur: "Thank you for your time. We will contact you soon. Goodbye!", fin: true }
      }
    },
    vocabulaire: [
      { en: "I'm studying", fr: "j'étudie" },
      { en: "internship", fr: "stage" },
      { en: "to configure a switch", fr: "configurer un switch" },
      { en: "IP addressing", fr: "adressage IP" },
      { en: "subnet", fr: "sous-réseau" },
      { en: "team player", fr: "qui travaille bien en équipe" },
      { en: "I learn quickly", fr: "j'apprends vite" },
      { en: "I could start next month", fr: "je pourrais commencer le mois prochain" }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
