# La méthode de Lauren Tan, et sa pyramide inversée

Recherche pour le ticket [#3](https://github.com/xavxyz/zettelkasten/issues/3). Sources lues le 18 décembre 2026. Deuxième version : les sous-titres des vidéos, les diapositives et trois entretiens ont été lus depuis la source. Ce qui a changé est listé [à la fin](#ce-qui-a-changé-depuis-la-première-version).

## En bref

Lauren Tan (poteto) ne cherche pas à mieux relire le travail des agents. Elle cherche à avoir moins à relire. Chaque fois qu'elle corrige un agent, elle se demande comment rendre cette erreur impossible, et elle place la correction le plus haut possible dans une pyramide inversée.

Sa pyramide a **cinq couches**, dans ses mots et dans son dessin : codebase, static analysis, verification, prose, human review. Son premier post, le 16 octobre 2026, n'en montrait que quatre. Elle a dit elle-même que cette version oubliait la vérification.

Une erreur isolée ne demande rien. Le signal est la répétition : pstack dit « twice », et elle parle d'un problème que plusieurs agents rencontrent.

Presque tout ce qu'elle dit porte sur du code. Elle donne pourtant deux exemples hors du code : un montage vidéo et un jeu de diapositives. Le reste de la transposition à un cours ou à un texte est une interprétation de l'agent, rangée à part.

## 1. Les couches, dans l'ordre

Le haut de la pyramide est large : c'est là qu'il faut mettre le plus d'effort. Le bas est étroit, et il coûte le plus cher.

### La pyramide actuelle : cinq couches

Sources : la [diapositive de sa conférence du 14 novembre 2026](https://www.youtube.com/watch?v=O_zcc6Xl12g&t=123s), titrée « how do i trust my agents more? » et sous-titrée « the poteto pyramid », et l'[image de son post du 6 novembre 2026](https://pbs.twimg.com/media/HWbShN3aoAANY2_.png). J'ai regardé les deux images. Le texte entre parenthèses est le sien.

| Rang | Couche | Ce qu'elle y met |
|---|---|---|
| 1, en haut | codebase | « good api design, architecture, refactoring » |
| 2 | static analysis | « lints, types, compilers, tests, ci » |
| 3 | verification | « formal, runtime » (« formal, empirical » dans l'image du 6 novembre) |
| 4 | prose | « rules, skills, AGENTS.md » |
| 5, en bas | human review | |

La diapositive ajoute une flèche « cost » qui descend : plus on descend, plus c'est cher.

Ce qu'elle dit à l'oral en la montrant ([conférence, à 2:03](https://www.youtube.com/watch?v=O_zcc6Xl12g&t=123s), sous-titres automatiques de YouTube) :

- « The first two layers are deterministic, so using your code itself. So, things like good API design, architecture, refactoring, or using lint rules, type systems, compilers, or you know, different kinds of testing. »
- « Verification, both runtime and formal, are great tools to layer on to find bugs and check properties [...] and also help you check whether or not the agent understood your goals and your intent. »
- « And then finally, you want to layer with a little bit of prose. So, things like rules, skills, agents.md, things that require judgment. »

À l'oral, elle ne commente pas la dernière couche à ce moment-là. Elle est pourtant sur la diapositive. Plus loin, elle dit ce que devient la relecture : elle « has now really shrunk into looking at verification artifacts instead. So things like videos, screenshots, diagrams, formal verification » (9:30).

### La première version : quatre couches

Source : [son post du 16 octobre 2026](https://x.com/poteto/status/2111133080526495985) et l'[image jointe](https://pbs.twimg.com/media/HUw_sHsboAARf-5.jpg), titrée « whenever you correct your agent ».

1. codebase : « better architecture, stronger types and invariants, clear boundaries ».
2. static analysis : « lint rules, tests, CI, verification (eg TLA+) ».
3. prose : « comments, rules, AGENTS.md, skills - anything that can't be enforced and requires agent judgment ».
4. human review : « the hardest to scale ».

Et la phrase qui donne son nom à l'image : « this forms an inverse pyramid: you want most of your effort at the top, least at the bottom. »

Elle a corrigé cette version elle-même. Dans un [entretien du 11 décembre 2026 avec Matt Palmer](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=1530s), en regardant l'ancienne image : « that version of the pyramid was missing one slice, which was verification ». Puis, en affichant la nouvelle (vers 39:00) : « this is the actual potato pyramid, the V2, the updated one ».

L'idée est plus ancienne que le dessin. Le [16 août 2026](https://x.com/poteto/status/2089067865098113024), elle donnait quatre rangs « in order of value » : supprimer le problème par l'architecture ou les structures de données, en faire une règle de lint ou un test, en faire une skill ou une règle, et enfin « have humans review the code to catch it (ngmi) ».

### La version de pstack : quatre niveaux, sans relecture humaine

Source : la skill [`correct`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L17-L22) de pstack, version 0.15.51. Le mot « pyramid » n'apparaît nulle part dans le dossier `pstack` du dépôt.

1. « Eliminate it with architecture. »
2. « Enforce it with types so the bad state can't be written. » Si le mauvais code compile encore, ajouter un lint ou un contrôle en CI dont le message d'erreur nomme ce qu'il faut utiliser.
3. « Test the behavior. »
4. « Write docs or agent rules last, only for judgment calls. Nothing fails when an agent skips them. »

Cette liste sert à choisir où ranger une correction. Elle ne décrit pas la pyramide entière : elle n'a ni la vérification, ni la relecture humaine.

### Quatre ou cinq : la réponse

| Source | Date | Nombre | Détail |
|---|---|---|---|
| Post « in order of value » | 16 août 2026 | 4 rangs | architecture, lint ou test, skill ou règle, relecture humaine |
| Post et image « whenever you correct your agent » | 16 octobre 2026 | 4 | codebase, static analysis, prose, human review |
| Image du post sur les usines | 6 novembre 2026 | 5 | la vérification apparaît |
| Diapositive « the poteto pyramid » | 14 novembre 2026 | 5 | la même, avec la flèche « cost » |
| Entretien avec Matt Palmer | 11 décembre 2026 | 5 | « the V2, the updated one » |

**Cinq couches.** C'est sa version actuelle, dessinée par elle, montrée trois fois, et elle a dit que la version à quatre était incomplète. La compilation poteto.fyi et le post LinkedIn, qui en comptent cinq, sont donc fidèles.

## 2. La règle pour faire monter une correction

Ce que dit Lauren Tan :

- **Le déclencheur est la correction.** « whenever you're correcting your agent, think about how you can make that a deterministic check instead of adding another line to your rules or your agents.md because it's far more reproducible when it's in code and it lets you trust it more » (conférence, 3:00).
- **Commencer par le code.** « whenever you correct your agent, try and do it by improving your codebase first. You know, start with a lint rule to prevent new occurrences of anti-patterns and then clean up those old patterns as well. And then make sure that your verification story is really strong » (conférence, 15:00).
- **Viser le plus haut niveau qui marche.** `correct` s'intitule « Fix each class at the highest level that works », et demande dans sa réponse « why a higher level didn't work » ([lignes 17 et 32](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L17-L32)).
- **Le contrôle doit faire ses preuves.** « Prove each new check fails on a real past mistake » ([ligne 26](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L26)).
- **Le message d'erreur dit quoi faire.** Les règles de lint donnent des messages « telling the agent to fix the root cause, the real problem uh rather than just patch around it » (conférence, 9:00).
- **Quand le contrôle existe, la consigne disparaît.** « If the fix is structural, only use the structural fix. The instruction is the symptom » ([`principle-encode-lessons-in-structure`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/principle-encode-lessons-in-structure/SKILL.md)). Et dans [`no-prose`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/no-prose/SKILL.md#L22) : « Never leave duplicate prose beside the check. »
- **Ce qui demande du jugement reste écrit, mais mieux.** « If the lesson needs judgment and cannot be encoded, make the instruction more prominent and add an example of the failure mode » (même principe).
- **Chaque règle écrite est reliée à ce qui la fait respecter.** `correct` tient un tableau règle par règle, et retire une règle « once its mistake can't happen » ([ligne 30](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L30)).
- **Le texte restant se mesure.** « most if not all of the unstructured text you have in your codebase is a liability [...] you should run evals. you may be surprised to see that it can hurt model performance » ([post du 3 décembre 2026](https://x.com/poteto/status/2128593148456898836)).

### Pourquoi monter : le coût

C'est le point qu'elle développe le plus dans l'entretien avec Matt Palmer. Sur la diapositive, elle écrit « hella expensive » à côté de la couche prose.

- **La prose se paie à chaque conversation.** Les consignes et les descriptions de skills sont chargées au début de chaque session. « you start your conversation and you're like, why am I already at like 10% context window use? That's why, because [...] you have so many, you know, useless rules and skills » ([vers 41:00](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2430s)).
- **La prose doit être testée, et retestée.** Pour savoir si une consigne aide, il faut une évaluation, à refaire quand le modèle change (vers 43:30 à 44:30).
- **La relecture humaine coûte du temps de personne.** Elle compare son prix à une heure de salaire d'ingénieur (vers 45:00).
- **Un contrôle ne s'oublie pas.** « Not only is it more enforceable, right? Because the agent won't forget to read a rule or a skill. [...] the CI will catch it » (vers 46:30).
- **Le résumé :** « pros[e], which is like rules and skills and human review are the most expensive parts of an agent loop. So you want to move upwards » (vers 25:30).

Sa mise en garde va avec : ne pas corriger l'agent à la main, encore et encore. « it's easy to fall into the trap of micromanaging your agents instead of correcting the environment that shapes its behavior » ([post du 4 octobre 2026](https://x.com/poteto/status/2106542593656111276)).

Ce qui est déjà dans le dépôt sert de modèle. « your codebase is a form of memory to agents! agents love extending what already exists » ([post du 12 octobre 2026](https://x.com/poteto/status/2109699980248408574)). Un contournement toléré se recopie ([post du 14 novembre 2026](https://x.com/poteto/status/2121646643124809848)).

## 3. Le seuil : à partir de quand une erreur compte

Xavier a retenu la règle « une erreur compte à partir de la deuxième fois ». Voici tout ce que j'ai trouvé de précis.

**Dans pstack, le seuil est deux, et il est écrit quatre fois :**

- « A class counts once it has happened twice » ([`correct`, ligne 15](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L15)).
- « Apply when you catch yourself writing the same instruction a second time, or notice a recurring correction » ([`principle-encode-lessons-in-structure`, ligne 3](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/principle-encode-lessons-in-structure/SKILL.md#L3)).
- « Prompt plainly, watch where agents fail, and add a skill or a check when the same failure shows up twice » ([guide, « Make it yours », ligne 5](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/09-make-it-yours.md#L5)).
- Le principe « turns advice you've repeated twice into a lint, check, or script » ([guide, « Principles », ligne 68](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/08-principles.md#L68)).

**Ce qui se compte, c'est une classe d'erreurs**, pas une erreur identique : `correct` regroupe d'abord les erreurs en classes, depuis les commits, les retours en arrière et les commentaires de relecture.

**Une deuxième règle de répétition, plus fine.** Si une règle est déjà écrite, que rien ne la fait respecter, et que l'erreur revient : « that's a repeat, so fix it at the highest level in the same change » ([`correct`, ligne 30](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L30)). Autrement dit : la première fois, on peut écrire la règle. La deuxième fois, la règle écrite a échoué, et il faut un contrôle.

**À l'oral, elle ne donne pas de chiffre.** Dans le [direct avec Matt Pocock](https://www.youtube.com/watch?v=MN9dGgmLyso&t=3000s) (vers 50:00) : « if it was a one-off incident, it's fine. You know that maybe there's nothing to fix there. But if you actually notice that multiple agents are are having the same issue, right? They're taking the same shortcut. they're they're propagating the same workaround everywhere. Uh that's a sign that you should go off and think about how to uh amend your kitchen or your factory ». Dans sa conférence, elle dit même « every time we correct our agents, it turns into one of these deterministic checks » (9:00), sans seuil.

**Où chercher les répétitions.** Dans les anciennes conversations : « look at your own transcripts [...] the times you've had to intervene, you know, suggest turning them into lint rules or new skills » (direct avec Matt Pocock, vers 62:30). Sa skill `recall` sert à cela.

**Ce qu'il ne faut pas faire de la répétition.** Une liste d'erreurs passées fait une mauvaise consigne. Dans l'[entretien Latent Space](https://www.youtube.com/watch?v=wyM8cSv85hk&t=1710s) (vers 28:30 à 29:30), elle appelle cela « over fitting » : « you start listing the very concrete accidents that did happen. You can start there, but then I try to extract it into something higher level ».

En résumé : le chiffre « deux » vient des fichiers de pstack, qu'elle signe. À l'oral, elle parle d'un incident isolé, qu'on laisse passer, et d'un problème partagé, qu'on corrige dans l'environnement.

## 4. Les usines à logiciel

Sources : la conférence, l'entretien avec Matt Palmer, et deux posts.

- **Elle refuse le mot, pas l'idée.** « hot take: you don't need a software factory, and i don't love the term. it's just marketing. all you need is good software engineering and investing your tokens in the right places » ([post du 6 novembre 2026](https://x.com/poteto/status/2118613050462728659)). Et à l'oral : « it's not that I'm against the concept, I'm against the term » (entretien avec Matt Palmer, vers 23:30). Pour elle, une usine est une automatisation : un déclencheur qui relance une boucle.
- **Ne pas automatiser une mauvaise boucle.** Son schéma, montré dans l'entretien (vers 22:00), s'intitule « don't automate a bad loop » et a trois étapes : « low trust » (l'agent écrit du mauvais code, l'humain vérifie, « most people get stuck here »), « high trust » (l'agent écrit du bon code et le vérifie lui-même, « after the poteto pyramid »), puis « "factory" » (la même boucle avec un déclencheur automatique, « trust enables scale »). En bas : « improve your loop before automating! »
- **La qualité avant le débit.** « if your inner coding loop produces slop, then automating that loop just produces more slop and you need to throw more and more and more tokens at the problem » (conférence, 15:30). Le travail sur la pyramide « is a prerequisite to automation anyway ».
- **Le goût reste humain.** « ultimately humans are the ones who have taste, right? And [...] as long as you're producing software for other humans, I do feel that there's an element of uh human taste » (entretien avec Matt Palmer, vers 20:00).
- **Le produit avant l'usine.** L'échange avec Matt Palmer dit : « Focus on building the best product you can first », puis penser à l'usine « when you're actually inundated with feedback », et « the factory is a distraction » (vers 75:00 à 77:30). Les sous-titres ne nomment pas qui parle : je ne peux pas dire lesquelles de ces phrases sont d'elle. Aucun des deux ne contredit l'autre.
- **Pas d'usine centrale.** « centralized software factories are planned economies. bet on individual excellence instead » ([post du 6 décembre 2026](https://x.com/poteto/status/2129382835240710394)).

Sur la relecture, une précision vient du direct avec Matt Pocock (vers 49:30) : elle ne dit pas d'arrêter de relire. « you don't want to be in a position where you're not tasting your food ever again. Uh but [...] for scale, you cannot be tasting every single dish that comes out of your kitchen, especially if you have multiple restaurants. So it becomes more about sampling ». On relit un échantillon, avec rigueur, puis on corrige l'environnement, « not that single agent ».

## 5. L'état d'esprit

Dans l'entretien avec Matt Palmer, la deuxième moitié porte sur la façon d'apprendre. Les sous-titres ne nomment pas qui parle ; je ne garde que ce qui est partagé par les deux.

- **Le goût se forme par les erreurs et la répétition.** La boucle de retour compte plus que l'outil (vers 58:00 à 64:30).
- **Commencer avec peu.** L'exemple donné est celui du débutant qui achète la raquette la plus chère (vers 66:30). Le guide de pstack dit la même chose : « Start smaller than you think. You don't need many skills on day one, or even this whole plugin » ([« Make it yours », ligne 5](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/09-make-it-yours.md#L5)).
- **Ne pas subir.** Elle l'écrit elle-même : « some people see slop as something that is happening to them, like they're some kind of helpless bystander » ([post du 12 octobre 2026](https://x.com/poteto/status/2109699980248408574)).
- **Séparer ce qui est mécanique de ce qui demande du jugement.** « I try to extract out the deterministic parts and turn that into code and just leave only the parts that actually require judgment to the agent » (direct avec Matt Pocock, vers 21:30).
- **Les consignes sont provisoires.** Elle s'attend à ce que pstack se réduise à quelques principes, puis disparaisse quand les modèles feront cela d'eux-mêmes (Latent Space, vers 30:00).

## 6. Ce que la compilation ajoute

[poteto.fyi](https://poteto.fyi/en/) se présente comme une « unofficial community compilation », sans lien avec Lauren Tan.

Ce qui est vérifié :

- **Le texte du post du 16 octobre** est exact, mot pour mot.
- **Les cinq couches** de sa page d'accueil sont fidèles à la diapositive de Lauren Tan. Sa note (« the Oct post grouped 4 layers; the Nov AIE talk split static analysis from runtime/formal verification ») est juste.
- **Trois citations** tirées du direct avec Matt Pocock se retrouvent dans les sous-titres, aux minutes indiquées : « how do I make the easy thing the right thing? » (6:00), « the single most important skill that should be in your toolkit is verification » (16:00), et le chef qui ne goûte pas chaque plat (49:30).
- **Les citations de la conférence** se retrouvent dans les sous-titres de YouTube.

Ce qui vient de la compilation :

- **Les titres et slogans de chaque couche**, par exemple « Make the wrong code structurally impossible to write » ou « Human Review (Sampling) ».
- **Les rubriques « Key insight » et « When to use »**.
- **« start with nothing »**, présenté comme ses mots exacts dans le direct avec Matt Pocock. Je ne l'ai trouvé dans les sous-titres d'aucune des quatre vidéos lues. L'idée est bien la sienne (voir « Start smaller than you think » plus haut), la formule n'est pas recoupée.
- **« system prompts and skills are, at bottom, bug fixes »** : dans Latent Space, c'est un autre intervenant qui le dit (vers 30:30). La réponse est « Agree ».
- **Une imprécision** : son résumé de la conférence place la prose dans « the top layer », alors que la prose est vers la pointe, en bas.

## 7. Le post sur World of Warcraft

Source : [post LinkedIn de Fernando F., 15 décembre 2026](https://www.linkedin.com/posts/fernandofernandez1_what-does-lauren-tans-poteto-pyramid-have-ugcPost-7538450400715116545-Vg7J/). Le texte était lisible sans compte. Je n'ai pas regardé la vidéo jointe.

C'est l'expérience d'un tiers, pas une source sur Lauren Tan. L'auteur fait jouer un personnage par « a deterministic finite-state machine » et garde un LLM local comme « advisor ». Le programme connaît déjà les gestes de routine et ne consulte pas le LLM à chaque fois. L'auteur rapporte que le personnage se bloque parfois, et conclut : « the best would be to encode deterministic solutions for each problem rather than rely on the LLM all the time ».

Sa liste de cinq couches et son résumé de la règle (« if you keep correcting an agent for the same thing, move that correction up the pyramid ») sont fidèles. L'expérience ne donne aucune mesure : elle illustre l'idée, elle ne la prouve pas.

## 8. Ce qui vaut pour un cours ou un texte

### Ce qu'elle dit elle-même hors du code

Deux exemples, tous deux dans l'entretien avec Matt Palmer :

- **Un montage vidéo.** « imagine for a moment that you could write a lint rule for video editing because [...] I don't want you to add a lot of text to my videos because I rather show not tell [...] if you're somehow able to add a lint rule, then that's like one less thing you got to worry about » (vers 24:30).
- **Un jeu de diapositives.** « that's actually very helpful for general knowledge work as well [...] you're preparing a slide deck, right? And, you know, uh there's a particular template that you're supposed to use [...] and maybe [...] you need to check for specific language, right? Like those are things that you can actually [...] have your agents write scripts for as well, right? To make that process more deterministic, meaning like it's consistent, it's always repeatable » (vers 42:30).

Elle confirme donc que la règle vaut pour le travail de connaissance, pour ce qui est de la forme : un gabarit, un format, des mots à vérifier.

### Interprétation de l'agent (à décider par Xavier)

**Ce qui se transpose bien**

- **Ce qui existe sert de modèle.** Un agent qui rédige une note ou une page de cours copie les notes déjà présentes. Une note bancale laissée dans le fonds sera imitée. Supprimer ou réécrire vaut mieux que commenter.
- **La répétition est le signal.** Un incident isolé ne demande rien. Cela s'accorde avec la carte : un usage léger se guide, il ne se contrôle pas.
- **Écrire d'abord, contrôler ensuite.** La première fois, une consigne courte suffit. Si l'erreur revient malgré la consigne, c'est le moment du contrôle.
- **Un contrôle remplace sa consigne.** Quand un test existe, la phrase qui disait la même chose s'en va.
- **Les consignes coûtent.** Chaque ligne de `CLAUDE.md` ou de description de skill est relue à chaque session. Peu de lignes, et seulement pour ce qui demande du jugement.
- **Le produit avant l'usine.** Pour la petite usine à recherche de la carte : d'abord une boucle qui donne de bonnes recherches à la main, ensuite seulement un déclencheur.

**Une pyramide possible pour un cours**

| Couche de Lauren Tan | Équivalent proposé |
|---|---|
| codebase | la forme du dépôt de cours : un gabarit de séance, une seule source pour chaque information, pas d'anciennes versions qui traînent |
| static analysis | des contrôles qui tournent seuls : liens morts, champs obligatoires, mots à éviter |
| verification | faire tourner la vraie chose : dérouler un exercice depuis un poste neuf, exécuter les exemples de code, afficher la page telle que l'apprenant la voit |
| prose | quelques consignes pour ce qui demande du jugement |
| human review | Xavier relit le fond et le ton |

Ce tableau va dans le sens de la carte, qui place déjà les contrôles déterministes dans les dépôts des projets.

**Ce qui se transpose mal**

- **Un texte est surtout du jugement.** Un contrôle peut vérifier une forme, pas la justesse ni le goût. La pointe « relecture humaine » reste bien plus large que chez elle.
- **Elle le dit pour les spécifications.** « nothing can prove that your spec is right, only you can judge » ([post du 5 novembre 2026](https://x.com/poteto/status/2118416074601545968)). Pour une note ou un cours, ce que Xavier veut dire tient lieu de spécification.
- **Le but n'est pas le même.** Elle veut pouvoir s'éloigner : « you can just step away, right? That's the dream » (direct avec Matt Pocock, vers 51:00). La carte veut une relecture réelle et légère, et Xavier auteur. Ici, la pyramide allège la relecture, elle ne la supprime pas.
- **Son problème est le volume.** Sa méthode répond à des centaines de PR par jour. Une note à la fois, relue en trois minutes, n'a pas ce problème. Elle-même garde la dégustation : on ne cesse jamais de goûter.

## 9. Limites

- **Sous-titres automatiques.** Les quatre vidéos ont été lues dans les sous-titres automatiques de YouTube. Ils contiennent des fautes (« pros » pour « prose », « potato » pour « poteto », « Asians » pour « agents ») et ne nomment pas qui parle. Dans les entretiens à deux ou trois voix, j'ai attribué une phrase à Lauren Tan seulement quand le contexte ne laisse pas de doute. Les minutes sont données à trente secondes près.
- **Je n'ai rien écouté.** Le ton, les rires et les hésitations ne sont pas dans les sous-titres.
- **Diapositives.** J'ai regardé quatre images extraites des vidéos : la pyramide de la conférence (deux images), le schéma des boucles et la pyramide dans l'entretien avec Matt Palmer. Je n'ai pas vu les autres diapositives. Je n'ai pas trouvé le jeu de diapositives publié.
- **Entretiens non lus.** Six entretiens listés par la compilation ne sont pas lus : Y Combinator, Peter Yang, Perfology, MTS, une vidéo sans titre de chaîne connu, et la vidéo native sur X du 21 septembre 2026. Ses huit articles longs sur X ne sont pas lus non plus.
- **Posts X.** Lus par deux services qui renvoient le texte des posts (fxtwitter et l'aperçu d'intégration de X), pas sur x.com. Je n'ai pas pu lister ses posts récents : le post qui accompagne le schéma « don't automate a bad loop » n'est pas retrouvé.
- **Chiffres.** Les 11 000 PR par mois et le taux de retour d'environ 0,5 % sont déclarés par Lauren Tan. Je n'ai trouvé aucune mesure indépendante, ni aucune comparaison avec et sans sa méthode. Le coût de la prose est affirmé, pas chiffré.
- **pstack.** Lu au commit `6ddd435`, version 0.15.51. Rien n'a été installé ni exécuté. Le rapport déjà écrit sur pstack n'est pas repris ici.
- **Transposition.** Aucune source ne teste la pyramide sur un cours ou un texte. Ses deux exemples hors du code sont des hypothèses dites en passant.

## Ce qui a changé depuis la première version

- **Corrigé : le nombre de couches.** La première version disait que les cinq couches étaient une addition de la compilation. C'est faux : Lauren Tan a dessiné cinq couches et a dit que la version à quatre oubliait la vérification.
- **Corrigé : le nom.** La première version disait qu'elle parlait seulement d'« inverse pyramid ». Sa diapositive porte « the poteto pyramid », et elle le dit à l'oral.
- **Confirmé : les citations de la conférence** prises dans une transcription tierce. Elles sont identiques dans les sous-titres de YouTube.
- **Confirmé : trois citations de la compilation** tirées du direct avec Matt Pocock.
- **Nouveau :** la raison du coût, le seuil de répétition, sa position sur les usines, ses deux exemples hors du code, et la relecture par échantillon.

## Sources

Sources directes de Lauren Tan :

- [Post du 16 août 2026](https://x.com/poteto/status/2089067865098113024), les quatre rangs « in order of value ».
- [Post du 4 octobre 2026](https://x.com/poteto/status/2106542593656111276), annonce de `/correct`.
- [Post du 12 octobre 2026](https://x.com/poteto/status/2109699980248408574), « your codebase is memory ».
- [Post du 16 octobre 2026](https://x.com/poteto/status/2111133080526495985), la pyramide à quatre couches, et [son image](https://pbs.twimg.com/media/HUw_sHsboAARf-5.jpg).
- [Post du 5 novembre 2026](https://x.com/poteto/status/2118416074601545968), les limites des méthodes formelles.
- [Post du 6 novembre 2026](https://x.com/poteto/status/2118613050462728659), « you don't need a software factory », et [son image](https://pbs.twimg.com/media/HWbShN3aoAANY2_.png), la pyramide à cinq couches.
- [Post du 14 novembre 2026](https://x.com/poteto/status/2121646643124809848), « quick fixes considered harmful ».
- [Posts du 3 décembre 2026](https://x.com/poteto/status/2128593148456898836), le texte non structuré, et [le prompt d'audit](https://x.com/poteto/status/2128595523787431957).
- [Post du 6 décembre 2026](https://x.com/poteto/status/2129382835240710394), les usines centralisées.
- [Conférence « All Code Is Slop (Except Mine) »](https://www.youtube.com/watch?v=O_zcc6Xl12g), AI Engineer, 14 novembre 2026, 17 minutes.
- [Direct avec Matt Pocock](https://www.youtube.com/watch?v=MN9dGgmLyso), 3 octobre 2026, 66 minutes.
- [Entretien Latent Space](https://www.youtube.com/watch?v=wyM8cSv85hk), avec Matt Palmer, 4 décembre 2026, 63 minutes.
- [« Software factories, the future of engineering, and mindset with Lauren Tan »](https://www.youtube.com/watch?v=7_kbBlaCQ9k), chaîne de Matt Palmer, 11 décembre 2026, 93 minutes.
- [pstack](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack), skills `correct`, `no-prose` et `principle-encode-lessons-in-structure`, et le guide.

Sources de seconde main :

- [poteto.fyi](https://poteto.fyi/en/), compilation non officielle : [page de la pyramide](https://poteto.fyi/en/prompts/the-inverse-pyramid-of-trusting-agents/) et [page de la conférence](https://poteto.fyi/en/interviews/all-code-is-slop-except-mine-lauren-tan-spacexsi/).
- [Transcription de la conférence par SozAI](https://sozai.app/transcript/all-code-is-slop-lauren-tan-spacexsi/), utilisée dans la première version.
- [Post LinkedIn de Fernando F.](https://www.linkedin.com/posts/fernandofernandez1_what-does-lauren-tans-poteto-pyramid-have-ugcPost-7538450400715116545-Vg7J/), 15 décembre 2026.
