// Règles de correction hors-ligne : erreurs typiques des francophones qui apprennent l'anglais.
// Données pures (aucune fonction). Chaque règle : { id, motif (chaîne de regex), drapeaux,
// remplacement ($1, $2...), explication (français), exemples: { faux, juste } }.
// Champ optionnel `correspondances` : { "1": { mot: "remplaçant" } } transforme le groupe n
// (clé en minuscules) avant de l'insérer dans le remplacement.
(function (racine) {
  var NOMBRE = "(\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty)";
  var Regles = [
    // Limite connue : « I have 3 years and 2 months left » est encore corrigé (« years and » est vu comme un âge).
    { id: "age-have", motif: "\\bI have " + NOMBRE + " years(?: old\\b|(?=\\s*(?:[.,;!?]|$|and\\b|but\\b)))", drapeaux: "gi",
      remplacement: "I am $1",
      explication: "En anglais, l'âge s'exprime avec « to be » (I am 20), pas avec « to have ».",
      exemples: { faux: "I have 20 years", juste: "I am 20 years old" } },
    { id: "agree", motif: "\\bI(?: am|['’]m) agree\\b", drapeaux: "gi",
      remplacement: "I agree",
      explication: "« Agree » est un verbe : on dit « I agree », sans « am ».",
      exemples: { faux: "I'm agree with you", juste: "I agree with you" } },
    { id: "since-duree", motif: "\\bsince " + NOMBRE + " (years?|months?|weeks?|days?|hours?|minutes?)\\b", drapeaux: "gi",
      remplacement: "for $1 $2",
      explication: "Pour une durée on utilise « for » ; « since » s'emploie avec un point de départ (since 2019).",
      exemples: { faux: "I live here since 3 years", juste: "I have lived here for 3 years" } },
    { id: "dont-3e", motif: "\\b(he|she|it) don['’]t\\b", drapeaux: "gi",
      remplacement: "$1 doesn't",
      explication: "À la 3e personne du singulier, la négation est « doesn't ».",
      exemples: { faux: "She don't like coffee", juste: "She doesn't like coffee" } },
    { id: "informations", motif: "\\binformations\\b", drapeaux: "gi",
      remplacement: "information",
      explication: "« Information » est indénombrable : pas de « s ».",
      exemples: { faux: "I need some informations", juste: "I need some information" } },
    { id: "advices", motif: "\\badvices\\b", drapeaux: "gi",
      remplacement: "advice",
      explication: "« Advice » est indénombrable : pas de « s ».",
      exemples: { faux: "Can you give me some advices?", juste: "Can you give me some advice?" } },
    // « explain me » : le correcteur ne sait pas où finit un groupe nominal. Avec un pronom court
    // (this, it...) en fin de phrase, on donne la forme naturelle « explain this to me ». Sinon
    // (explain-me-groupe, juste après), on produit « explain to me + groupe », correct quand le groupe est
    // long ou est une question indirecte (« explain to me how it works », « explain to me the rules »).
    // Cette règle doit rester AVANT explain-me-groupe : à égalité de position, la première gagne.
    { id: "explain-me", motif: "\\b(explain) me (this|that|it|them|these|those|everything)(?=\\s*(?:[.,;!?]|$))", drapeaux: "gi",
      remplacement: "$1 $2 to me",
      explication: "Avec « explain », la personne s'introduit par « to » et vient après : « explain this to me ».",
      exemples: { faux: "Can you explain me this?", juste: "Can you explain this to me?" } },
    { id: "explain-me-groupe", motif: "\\b(explain) me\\b", drapeaux: "gi",
      remplacement: "$1 to me",
      explication: "Avec « explain », la personne s'introduit par « to » : « explain to me how… ».",
      exemples: { faux: "Can you explain me how it works?", juste: "Can you explain to me how it works?" } },
    // « picture(s) » n'est corrigé qu'avec « with my phone/camera… » : sans ce contexte, « make a picture »
    // peut vouloir dire dessiner ou peindre, on ne corrige donc pas.
    // « photo album/book/collage… » est un nom composé (on fait bien un album photo) : on ne corrige pas.
    // « Make a photo shoot » n'est pas corrigé non plus (on dirait « do a photo shoot », pas « take »).
    { id: "make-photo", motif: "\\b(make|makes|made|making) ((?:a few|lots of|an|a|the|some|my|your|our|two|three|many) )?(photos?|selfies?|pictures? with (?:my|your|his|her|our|their|a|the) (?:phone|camera|smartphone|mobile))\\b(?![ -](?:albums?|books?|collages?|frames?|montages?|slideshows?|walls?|galler(?:y|ies)|exhibitions?|shoots?|booths?)\\b)", drapeaux: "gi",
      remplacement: "$1 $2$3",
      correspondances: { "1": { make: "take", makes: "takes", made: "took", making: "taking" } },
      explication: "On prend une photo : « take a photo », pas « make ».",
      exemples: { faux: "I want to make a photo", juste: "I want to take a photo" } },
    { id: "people-is", motif: "\\bpeople is\\b", drapeaux: "gi",
      remplacement: "people are",
      explication: "« People » est pluriel : on dit « people are ».",
      exemples: { faux: "People is friendly here", juste: "People are friendly here" } },
    { id: "depend-of", motif: "\\b(depends?) of\\b", drapeaux: "gi",
      remplacement: "$1 on",
      explication: "Le verbe « depend » se construit avec « on ».",
      exemples: { faux: "It depends of the price", juste: "It depends on the price" } },
    { id: "the-most-of", motif: "\\bthe most of\\b", drapeaux: "gi",
      remplacement: "most of",
      explication: "On dit « most of » (la plupart de), sans « the ».",
      exemples: { faux: "The most of my friends live here", juste: "Most of my friends live here" } },
    { id: "its-depend", motif: "(?<!\\b(?:does|do|did|will|would|can|could|should|may|might|must|to|let|make|makes|made|doesn['’]t|don['’]t|didn['’]t|won['’]t|wouldn['’]t|can['’]t|cannot|couldn['’]t|shouldn['’]t|mustn['’]t) )\\b(?:it['’]s|it) depend\\b", drapeaux: "gi",
      remplacement: "it depends",
      explication: "Il faut dire « it depends » (avec un « s » à la 3e personne).",
      exemples: { faux: "It's depend", juste: "It depends" } },
    { id: "interesting-in", motif: "\\bI(?: am|['’]m) interesting in\\b", drapeaux: "gi",
      remplacement: "I am interested in",
      explication: "Pour dire ce qui t'intéresse, on utilise « interested » (adjectif en -ed).",
      exemples: { faux: "I'm interesting in music", juste: "I am interested in music" } },
    { id: "do-you-can", motif: "\\bdo you can\\b", drapeaux: "gi",
      remplacement: "can you",
      explication: "« Can » est un modal : on ne met pas « do » devant, on dit « can you ».",
      exemples: { faux: "Do you can help me?", juste: "Can you help me?" } },
    { id: "didnt-passe", motif: "\\bdidn['’]t (went|saw|came|did|ate|took)\\b", drapeaux: "gi",
      remplacement: "didn't $1",
      correspondances: { "1": { went: "go", saw: "see", came: "come", did: "do", ate: "eat", took: "take" } },
      explication: "Après « didn't », le verbe reste à l'infinitif (didn't go), pas au passé.",
      exemples: { faux: "I didn't went to school", juste: "I didn't go to school" } },
    { id: "more-better", motif: "\\bmore better\\b", drapeaux: "gi",
      remplacement: "better",
      explication: "« Better » est déjà un comparatif : pas de « more ».",
      exemples: { faux: "This is more better", juste: "This is better" } },
    { id: "discuss-about", motif: "\\b(discuss(?:es|ed|ing)?) about\\b", drapeaux: "gi",
      remplacement: "$1",
      explication: "« Discuss » se construit sans préposition : « discuss something ».",
      exemples: { faux: "We discuss about the project", juste: "We discuss the project" } },
    { id: "listen-music", motif: "\\b(listen(?:s|ed|ing)?) (music|the music|radio|the radio|songs?|podcasts?)\\b", drapeaux: "gi",
      remplacement: "$1 to $2",
      explication: "Le verbe « listen » se construit avec « to ».",
      exemples: { faux: "I listen music every day", juste: "I listen to music every day" } },
    { id: "say-me", motif: "\\bsay me\\b", drapeaux: "gi",
      remplacement: "tell me",
      explication: "Avec une personne comme complément, on utilise « tell » : « tell me ».",
      exemples: { faux: "Please say me the truth", juste: "Please tell me the truth" } },
    { id: "assist-to", motif: "\\bassist to (a|an|the|my|our) (meeting|class|lesson|conference|concert|course)\\b", drapeaux: "gi",
      remplacement: "attend $1 $2",
      explication: "« Assist » veut dire aider ; pour assister à un événement, on dit « attend ».",
      exemples: { faux: "I assist to a meeting", juste: "I attend a meeting" } }
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = Regles;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Regles = Regles; }
})(typeof self !== "undefined" ? self : this);
