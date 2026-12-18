# La méthode de Lauren Tan, et sa pyramide inversée

Recherche pour le ticket [#3](https://github.com/xavxyz/zettelkasten/issues/3). Sources lues le 18 décembre 2026.

## En bref

Lauren Tan (poteto) ne cherche pas à mieux relire le travail des agents. Elle cherche à avoir moins à relire. Chaque fois qu'elle corrige un agent, elle se demande comment rendre cette erreur impossible, et elle place la correction le plus haut possible dans une pyramide inversée : d'abord la structure du code, puis les contrôles automatiques, puis les consignes écrites, et en dernier la relecture humaine.

Son post écrit compte **quatre couches**. Sa conférence en décrit quatre aussi, mais pas les mêmes : elle y ajoute la vérification et n'y nomme pas la relecture humaine. La compilation poteto.fyi additionne les deux et en montre **cinq**. Elle le dit elle-même dans une note.

Tout ce que dit Lauren Tan porte sur du code. Ce qui vaut pour un cours ou un texte est une interprétation de l'agent, rangée à part plus bas.

## 1. Les couches, dans l'ordre

Le haut de la pyramide est large : c'est là qu'il faut mettre le plus d'effort. Le bas est étroit.

### La version écrite de Lauren Tan : quatre couches

Source : [son post du 16 octobre 2026](https://x.com/poteto/status/2111133080526495985) et l'[image jointe](https://pbs.twimg.com/media/HUw_sHsboAARf-5.jpg), titrée « whenever you correct your agent ».

| Rang | Couche | Ce qu'elle y met |
|---|---|---|
| 1, en haut | codebase | « better architecture, stronger types and invariants, clear boundaries » |
| 2 | static analysis | « lint rules, tests, CI, verification (eg TLA+) » |
| 3 | prose | « comments, rules, AGENTS.md, skills - anything that can't be enforced and requires agent judgment » |
| 4, en bas | human review | « the hardest to scale » |

Ses raisons, dans le même post :

- Couche 1 : « agents love to copy what exists and take the shortest path, so make the easy thing the right thing. categorically eliminate problems through code and you won't need to think about it again. »
- Couche 2 : « very token efficient ways to catch issues ahead of time. »
- Couche 3 : « use it minimally, but do use /create-verification-skill. »
- Couche 4 : « it's pretty much impossible to thoroughly review every PR, so spend that effort on the highest leverage point, designing an environment where agents do the right thing by default. »
- L'ensemble : « this forms an inverse pyramid: you want most of your effort at the top, least at the bottom. »

L'idée est plus ancienne que l'image. Le [16 août 2026](https://x.com/poteto/status/2089067865098113024), elle donnait déjà quatre rangs « in order of value » : supprimer le problème par l'architecture ou les structures de données, en faire une règle de lint ou un test, en faire une skill ou une règle, et enfin « have humans review the code to catch it (ngmi) ».

### La version de sa conférence : la vérification devient une couche

Source : « All Code Is Slop (Except Mine) », [AI Engineer, 14 novembre 2026](https://www.youtube.com/watch?v=O_zcc6Xl12g&t=123s). Je n'ai pas pu lire les sous-titres de la vidéo. Les citations viennent d'une [transcription faite par un tiers](https://sozai.app/transcript/all-code-is-slop-lauren-tan-spacexsi/), qui recoupe le résumé de la compilation.

À 2:03, elle décrit la pyramide ainsi :

1. et 2. « The first two layers are deterministic, so using your code itself » : d'un côté « good API design, architecture, refactoring », de l'autre « lint rules, type systems, compilers, or you know, different kinds of testing ».
3. « Verification, both runtime and formal » : faire tourner le vrai programme, ou prouver des propriétés.
4. « And then finally, you want to layer with a little bit of prose. So, things like rules, skills, agents.md, things that require judgment. »

Dans ce passage, elle ne nomme pas la relecture humaine comme une couche. Elle en parle plus loin : la relecture « has now really shrunk into looking at verification artifacts instead. So things like videos, screenshots, diagrams, formal verification » (9:51).

### La version de pstack : quatre niveaux, sans relecture humaine

Source : la skill [`correct`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L17-L22) de pstack, version 0.15.51. Le mot « pyramid » n'apparaît nulle part dans le dossier `pstack` du dépôt.

1. « Eliminate it with architecture. »
2. « Enforce it with types so the bad state can't be written. » Si le mauvais code compile encore, ajouter un lint ou un contrôle en CI dont le message d'erreur nomme ce qu'il faut utiliser.
3. « Test the behavior. »
4. « Write docs or agent rules last, only for judgment calls. Nothing fails when an agent skips them. »

### Pourquoi les comptes diffèrent

| Source | Nombre | Détail |
|---|---|---|
| Post du 16 octobre (Lauren Tan) | 4 | codebase, static analysis, prose, human review |
| Conférence du 14 novembre (Lauren Tan) | 4 décrites | code, analyse statique, vérification, prose |
| Skill `correct` (Lauren Tan) | 4 | architecture, types et lint, tests, consignes |
| [Accueil de poteto.fyi](https://poteto.fyi/en/) (compilation) | 5 | codebase, analyse statique, vérification, prose, relecture humaine |
| [Post LinkedIn de Fernando F.](https://www.linkedin.com/posts/fernandofernandez1_what-does-lauren-tans-poteto-pyramid-have-ugcPost-7538450400715116545-Vg7J/) | 5 | la même liste que la compilation |

Deux choses bougent d'une source à l'autre :

- **La vérification.** Dans le post, elle est rangée dans la couche 2 (« verification (eg TLA+) »), et la skill qui apprend à vérifier est citée dans la couche 3. Dans la conférence, elle devient une couche à part.
- **La relecture humaine.** Elle est la dernière couche du post. Elle n'est pas un niveau de `correct`, et la transcription de la conférence ne la nomme pas dans la description de la pyramide.

La liste à cinq couches est donc une addition : les quatre du post, plus la vérification de la conférence. Je n'ai trouvé aucune source directe où Lauren Tan énumère elle-même cinq couches. Je n'ai pas vu la diapositive de la conférence : il est possible qu'elle en montre cinq.

## 2. La règle pour faire monter une correction

Ce que dit Lauren Tan :

- **Le déclencheur est la correction.** « whenever you're correcting your agent, think about how you can make that a deterministic check instead of adding another line to your rules or your agents.md because it's far more reproducible when it's in code » (conférence, 3:12).
- **Viser le plus haut niveau qui marche.** `correct` s'intitule « Fix each class at the highest level that works », et demande dans sa réponse « why a higher level didn't work » ([lignes 17 et 32](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L17-L32)).
- **Une erreur compte à partir de deux fois.** « A class counts once it has happened twice » ([ligne 15](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L15)).
- **Le contrôle doit faire ses preuves.** « Prove each new check fails on a real past mistake » ([ligne 26](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L26)).
- **Le message d'erreur dit quoi faire.** Dans la conférence, les règles de lint donnent des messages « telling the agent to fix the root cause, the real problem uh rather than just patch around it » (8:55).
- **Quand le contrôle existe, la consigne disparaît.** « If the fix is structural, only use the structural fix. The instruction is the symptom » ([`principle-encode-lessons-in-structure`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/principle-encode-lessons-in-structure/SKILL.md)). Et dans [`no-prose`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/no-prose/SKILL.md#L22) : « Never leave duplicate prose beside the check. »
- **Ce qui demande du jugement reste écrit, mais mieux.** « If the lesson needs judgment and cannot be encoded, make the instruction more prominent and add an example of the failure mode » (même principe).
- **Chaque règle écrite est reliée à ce qui la fait respecter.** `correct` tient un tableau règle par règle, et retire une règle « once its mistake can't happen » ([ligne 30](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md#L30)).
- **Le texte restant se mesure.** « most if not all of the unstructured text you have in your codebase is a liability [...] you should run evals. you may be surprised to see that it can hurt model performance » ([post du 3 décembre 2026](https://x.com/poteto/status/2128593148456898836)).

Sa mise en garde va avec : ne pas corriger l'agent à la main, encore et encore. « it's easy to fall into the trap of micromanaging your agents instead of correcting the environment that shapes its behavior » ([post du 4 octobre 2026](https://x.com/poteto/status/2106542593656111276)).

Pourquoi le haut d'abord : ce qui est déjà dans le dépôt sert de modèle. « your codebase is a form of memory to agents! agents love extending what already exists » ([post du 12 octobre 2026](https://x.com/poteto/status/2109699980248408574)). Un contournement toléré se recopie ([post du 14 novembre 2026](https://x.com/poteto/status/2121646643124809848)).

## 3. Ce que la compilation ajoute

[poteto.fyi](https://poteto.fyi/en/) se présente comme une « unofficial community compilation », sans lien avec Lauren Tan. Le texte du post qu'elle cite est exact : je l'ai comparé mot pour mot à l'original. Ses ajouts :

- **La pyramide à cinq couches**, présentée comme « Mental Model 01 ». La note de la page le reconnaît : « the Oct post grouped 4 layers; the Nov AIE talk split static analysis from runtime/formal verification, shown here as 5 layers ».
- **Les titres et slogans de chaque couche**, par exemple « Make the wrong code structurally impossible to write » ou « Human Review (Sampling) ». Ce sont ses mots, pas ceux de Lauren Tan.
- **Une règle de montée en une phrase** : « architecture first, then types, then a lint rule that names the fix, then tests, and documentation last ». L'ordre vient de `correct`. Le lien avec la pyramide vient de la compilation, mais il est fidèle : l'image de Lauren Tan est elle-même titrée « whenever you correct your agent ».
- **Des citations d'autres entretiens collées sur les couches**, comme le chef qui ne goûte pas chaque plat pour la relecture humaine. Je n'ai pas vérifié ces entretiens.
- **Les rubriques « Key insight » et « When to use »**, rédigées par la compilation.
- **Une imprécision** : son résumé de la conférence place la prose dans « the top layer », alors que la prose est vers la pointe étroite, en bas.

Le post LinkedIn dit qu'elle l'appelle « The Poteto Inverted Pyramid ». Dans les sources directes lues, elle dit seulement « inverse pyramid ».

## 4. Le post sur World of Warcraft

Source : [post LinkedIn de Fernando F., 15 décembre 2026](https://www.linkedin.com/posts/fernandofernandez1_what-does-lauren-tans-poteto-pyramid-have-ugcPost-7538450400715116545-Vg7J/). Le texte était lisible sans compte. Je n'ai pas regardé la vidéo jointe.

C'est l'expérience d'un tiers, pas une source sur Lauren Tan. L'auteur fait jouer un personnage par « a deterministic finite-state machine » et garde un LLM local comme « advisor ». Le programme connaît déjà les gestes de routine et ne consulte pas le LLM à chaque fois. L'auteur rapporte que le personnage se bloque parfois, et conclut : « the best would be to encode deterministic solutions for each problem rather than rely on the LLM all the time ».

Il résume la règle de Lauren Tan ainsi : « if you keep correcting an agent for the same thing, move that correction up the pyramid ». C'est fidèle à ses sources. L'expérience ne donne aucune mesure : elle illustre l'idée, elle ne la prouve pas.

## 5. Ce qui vaut pour un cours ou un texte (interprétation de l'agent)

Lauren Tan ne parle que de code. Ce qui suit est une transposition, à décider par Xavier.

**Ce qui se transpose bien**

- **Ce qui existe sert de modèle.** Un agent qui rédige une note ou une page de cours copie les notes déjà présentes. Une note bancale laissée dans le fonds sera imitée. Supprimer ou réécrire vaut mieux que commenter.
- **Deux fois la même correction, c'est le signal.** Tant que Xavier ne corrige pas deux fois la même chose, il n'y a rien à construire. Cela s'accorde avec la carte : un usage léger se guide, il ne se contrôle pas.
- **Les consignes écrites en dernier, et courtes.** Chaque ligne de `CLAUDE.md` ou d'une skill devrait dire ce qui la fait respecter, ou assumer qu'elle relève du jugement.
- **Un contrôle remplace sa consigne.** Quand un test existe, la phrase qui disait la même chose s'en va.

**Une pyramide possible pour un cours**

| Couche de Lauren Tan | Équivalent proposé |
|---|---|
| codebase | la forme du dépôt de cours : un gabarit de séance, une seule source pour chaque information, pas d'anciennes versions qui traînent |
| static analysis | des contrôles qui tournent seuls : liens morts, champs obligatoires, exemples de code qui s'exécutent |
| vérification | faire tourner la vraie chose : dérouler un exercice depuis un poste neuf, afficher la page telle que l'apprenant la voit |
| prose | quelques consignes pour ce qui demande du jugement |
| human review | Xavier relit le fond et le ton |

Ce tableau va dans le sens de la carte, qui place déjà les contrôles déterministes dans les dépôts des projets.

**Ce qui se transpose mal**

- **Un texte est surtout du jugement.** Dans le code, beaucoup d'erreurs peuvent devenir impossibles. Dans un texte, un contrôle peut vérifier une forme (un lien, une source présente, un mot interdit), pas la justesse ni le goût. La pointe « relecture humaine » reste donc bien plus large que chez elle.
- **Elle le dit pour les spécifications.** « nothing can prove that your spec is right, only you can judge » ([post du 5 novembre 2026](https://x.com/poteto/status/2118416074601545968)). Pour une note ou un cours, ce que Xavier veut dire tient lieu de spécification.
- **Le but n'est pas le même.** Elle veut pouvoir laisser les agents fusionner seuls. La carte veut une relecture réelle et légère, et Xavier auteur. La pyramide sert alors à alléger la relecture, pas à la supprimer.
- **Son problème est le volume.** Sa méthode répond à des centaines de PR par jour. Une note à la fois, relue en trois minutes, n'a pas ce problème.

## 6. Limites

- **Conférence.** Je n'ai pas pu télécharger les sous-titres de la vidéo. Les citations viennent d'une transcription automatique faite par un tiers, qui contient des erreurs de noms. Je n'ai pas vu les diapositives.
- **Posts X.** Je les ai lus par deux services qui renvoient le texte des posts (fxtwitter et l'aperçu d'intégration de X), pas sur x.com.
- **Autres entretiens.** Je n'ai pas vérifié l'entretien avec Matt Pocock ni celui de Latent Space. Les citations que la compilation en tire ne sont pas recoupées ici.
- **Chiffres.** Les 11 000 PR par mois et le taux de retour d'environ 0,5 % sont déclarés par Lauren Tan dans sa conférence. Je n'ai trouvé aucune mesure indépendante, ni aucune comparaison avec et sans sa méthode.
- **pstack.** Lu au commit `6ddd435`, version 0.15.51. Rien n'a été installé ni exécuté. Le rapport déjà écrit sur pstack n'est pas repris ici.
- **Transposition.** Aucune source ne teste la pyramide sur un cours ou un texte. La section 5 est une proposition.

## Sources

Sources directes de Lauren Tan :

- [Post du 16 août 2026](https://x.com/poteto/status/2089067865098113024), les quatre rangs « in order of value ».
- [Post du 4 octobre 2026](https://x.com/poteto/status/2106542593656111276), annonce de `/correct`.
- [Post du 12 octobre 2026](https://x.com/poteto/status/2109699980248408574), « your codebase is memory ».
- [Post du 16 octobre 2026](https://x.com/poteto/status/2111133080526495985), la pyramide inversée, et [son image](https://pbs.twimg.com/media/HUw_sHsboAARf-5.jpg).
- [Post du 5 novembre 2026](https://x.com/poteto/status/2118416074601545968), les limites des méthodes formelles.
- [Post du 14 novembre 2026](https://x.com/poteto/status/2121646643124809848), « quick fixes considered harmful ».
- [Post du 3 décembre 2026](https://x.com/poteto/status/2128593148456898836), le texte non structuré.
- [Conférence « All Code Is Slop (Except Mine) »](https://www.youtube.com/watch?v=O_zcc6Xl12g), AI Engineer, 14 novembre 2026.
- [pstack](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack), skills `correct`, `no-prose` et `principle-encode-lessons-in-structure`.

Sources de seconde main :

- [poteto.fyi](https://poteto.fyi/en/), compilation non officielle : [page de la pyramide](https://poteto.fyi/en/prompts/the-inverse-pyramid-of-trusting-agents/) et [page de la conférence](https://poteto.fyi/en/interviews/all-code-is-slop-except-mine-lauren-tan-spacexsi/).
- [Transcription de la conférence par SozAI](https://sozai.app/transcript/all-code-is-slop-lauren-tan-spacexsi/).
- [Post LinkedIn de Fernando F.](https://www.linkedin.com/posts/fernandofernandez1_what-does-lauren-tans-poteto-pyramid-have-ugcPost-7538450400715116545-Vg7J/), 15 décembre 2026.
