# `/correct` ou `/retro` : que faire d'une erreur d'agent

Recherche pour le ticket [#25](https://github.com/xavxyz/zettelkasten/issues/25). Sources lues le 20 décembre 2026. La règle est déjà décidée : une consigne courte la première fois, un contrôle dans le repo du projet si l'erreur revient malgré elle. Cette note ne porte que sur l'outil.

## En bref

**Proposition de l'agent, à décider par Xavier : garder les deux, mais pas au même rang.**

- **`/correct` par défaut**, au moment où Xavier corrige un agent et sait nommer l'erreur. Elle part de cette erreur et change le repo.
- **`/retro` de temps en temps**, après une session pénible dont Xavier ne sait pas dire la cause. Elle lit la session et propose ; il choisit peu de choses.
- **S'il ne fallait en garder qu'une pour la question posée**, ce serait `/correct` : son texte contient déjà les deux temps de la règle de Xavier.

Ce que montrent les sessions passées :

- **`/retro`** : 46 passages étudiés sur quatre semaines. 39 ont laissé un changement fusionné. Mais la plupart réglaient la machinerie des agents, dont une bonne part est abandonnée depuis.
- **`/correct`** : 5 passages sur deux jours. Les 5 ont laissé un changement, encore en place.

La comparaison n'est pas égale. Cinq passages récents, sur des erreurs déjà nommées, ne prouvent pas que `/correct` tient mieux dans le temps.

## 1. Ce que fait chaque skill

Sources : le texte de [`correct`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md) (pstack 0.15.51) et celui de [`retro`](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/retro/SKILL.md) (version 1.3.2).

| | `/correct` | `/retro` |
|---|---|---|
| Déclencheur | Xavier la tape. Son texte demande de recommencer à chaque correction | Xavier la tape, après une session |
| Question | Quelle erreur revient, et comment la rendre impossible ? | Qu'est-ce qui, autour de l'agent, a rendu cette session difficile ? |
| Ce qu'elle lit | Le repo : commits récents, retours en arrière, commentaires de review, consignes, contournements expliqués en commentaire | Les journaux de la session, celle en cours par défaut, ou celles qu'on lui désigne ; puis les contrôles du repo |
| Ce qu'elle cherche | Des classes d'erreurs, comptées à partir de deux | Sept sortes de manques : navigation, contrôles, règles de review, `AGENTS.md` trop gros, outils coûteux, consignes sans effet, accès à l'information |
| Ce qu'elle change | Le repo, tout de suite : « fix the most frequent classes now, one commit each » | Rien. Elle présente des candidats « in order of severity », et attend |
| Où va la correction | Le plus haut possible : architecture, types ou lint, test, et la consigne en dernier | Un contrôle si l'erreur est mécanique ; une règle dans `CODING_STANDARDS.md`, pour l'agent qui relit, si elle demande du jugement |
| Preuve demandée | « Prove each new check fails on a real past mistake » | Aucune dans la skill |
| Trace laissée | Un tableau : chaque règle, et ce qui la fait respecter | Aucune |

Les deux portent `disable-model-invocation: true` : elles sont faites pour être lancées par une personne, pas par l'agent de lui-même.

Les deux ne sont pas de purs équivalents dans leurs familles. pstack a aussi [`/reflect`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/reflect/SKILL.md), qui lit une session et propose avant de changer, comme `/retro`. Le guide de pstack sépare les deux rôles : « `/reflect` improves skills from one session. `/correct` changes the repo so a mistake class can't come back » ([ligne 50](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/09-make-it-yours.md?plain=1#L50)).

## 2. Ce que disent les auteurs

### Lauren Tan, sur `/correct`

- **Le moment : quand on se répète.** « if you keep correcting agents for the same mistakes, it finds the pattern and fixes it with architecture, types, and checks » ([post du 4 octobre 2026](https://x.com/poteto/status/2106542593656111276)).
- **Le piège visé.** « it's easy to fall into the trap of micromanaging your agents instead of correcting the environment that shapes its behavior » (même post). Le guide le dit aussi : « A correction in chat helps one run. `/correct` fixes the repo so no later run repeats it » ([ligne 173](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/10-recipes-and-pitfalls.md?plain=1#L173)).
- **Avec ou sans argument.** Le guide donne un exemple où l'erreur est nommée. Sans argument, « it finds the classes from history on its own » ([ligne 50](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/09-make-it-yours.md?plain=1#L50)).
- **Le cas d'une règle déjà écrite.** « If the rule was already there and nothing enforces it, that's a repeat, so fix it at the highest level in the same change » ([ligne 30](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md?plain=1#L30)).
- **Son essai avant publication.** Sur un repo fabriqué, avec trois erreurs répétées et une erreur isolée servant de leurre, la skill a trouvé les trois et laissé le leurre. C'est un seul passage, rapporté par la [PR qui l'ajoute](https://github.com/cursor/plugins/pull/494).

Le reste de sa méthode est dans la [note sur sa pyramide](https://github.com/xavxyz/zettelkasten/blob/research/lauren-tan-pyramide/research/lauren-tan-pyramide/reponse.md).

### Matt Pocock, sur `/retro`

- **L'origine : une envie, et une méfiance.** Il voulait un processus qui s'améliore avec le temps, mais « I think models are REALLY bad at improving their own behavior » ([post du 15 août 2026](https://x.com/mattpocockuk/status/2088741042744901842)). D'où une skill qui propose et n'applique pas.
- **Le moment : une session difficile.** « Reach for it at the end of a session that was harder than it should have been. » Et aussi : « A smooth session has little to teach » ([page de `retro`, ligne 11](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/docs/engineering/retro.md?plain=1#L11)). Son routeur la conseille aussi juste après la correction d'un bug, pour demander ce qui l'aurait évité ([ligne 50](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/ask-matt/SKILL.md?plain=1#L50)).
- **L'excès à éviter.** « a run after every session mostly produces rules nobody needed » ([ligne 35](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/docs/engineering/retro.md?plain=1#L35)).
- **L'erreur qui revient.** Faut-il ajouter une ligne à `CLAUDE.md` ? « Usually not ». Un contrôle si elle est mécanique, une règle de review sinon ([lignes 49 à 51](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/docs/engineering/retro.md?plain=1#L49-L51)).
- **Les limites qu'il reconnaît.** Elle « can give too much weight to whatever this one session was about », et n'examine pas les contrôles qu'elle a proposés le mois d'avant ([lignes 39 et 43](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/docs/engineering/retro.md?plain=1#L39-L43)).
- **Dans son cours payant Software Factories (AI Hero)**, dont l'idée est reformulée ici : un même commentaire de review ne devrait jamais être écrit deux fois. `/retro` sert alors à verser ces commentaires dans le système. Elle peut lire beaucoup de sessions d'un coup, et coûte cher en tokens.

### Ce que disent d'autres utilisateurs de `/retro`

Ce sont des témoignages déposés dans son repo, non vérifiés.

- Une équipe a dû demander la preuve des candidats dans 15 passages sur 17, et une seule vérification en éliminait souvent un ([issue 1173](https://github.com/mattpocock/skills/issues/1173)).
- Une autre a fusionné 37 changements en sept passages, sans que rien ne note lesquels avaient marché ([issue 1379](https://github.com/mattpocock/skills/issues/1379)).

Je n'ai pas cherché d'équivalent pour `/correct`, plus récente.

## 3. Ce que chacune a donné à Xavier

Synthèse des journaux de sessions, croisés avec l'état actuel des repos. Les projets et les passages ne sont pas nommés, car ce détail est privé.

### Le compte

| | `/correct` | `/retro` |
|---|---|---|
| Période | 19 et 20 décembre 2026 | 7 octobre au 17 décembre 2026 |
| Lancements retrouvés | 5 | 73 |
| Passages étudiés | 5 | 46 |
| Ont laissé un changement vérifié | 5 | 39 |
| Dont un script, un test, un réglage ou un workflow | 3 | 29 |
| Dont seulement du texte | 2 | 10 |
| Refusés | 0 | 2 |
| Simple question, sans changement | 0 | 1 |
| Propositions sans suite établie | 0 | 4 |

Pour `/retro`, 25 lancements datent d'avant la période couverte par les journaux, et deux autres sont une interruption et un doublon. « Laissé un changement » veut dire qu'au moins une proposition a été fusionnée, pas que toutes l'ont été.

Tous les passages étudiés de `/retro` sont bien ceux de la skill de Matt Pocock : le journal donne le dossier d'où elle est chargée. Une copie propre à un projet existe ; aucun passage local ne l'a utilisée.

### `/retro` : beaucoup de suites, surtout sur la machinerie

- **Elle trouve des causes réelles.** Plusieurs passages ont expliqué un blocage que Xavier voyait sans le comprendre, puis l'ont corrigé par un script testé ou un workflow.
- **Elle a parfois servi directement les projets.** Parmi les passages anciens, sept pull requests fusionnées citent une rétro. Elles ont par exemple ajouté une règle de lint, étendu un contrôle à tout un repo et corrigé un contrôle existant. La règle de lint et le contrôle étendu sont toujours là.
- **Mais elle a surtout réglé l'orchestration des agents** : délégation, attentes, reviews, taille des contextes. La [méthode de travail décidée depuis](https://github.com/xavxyz/zettelkasten/issues/9) abandonne une bonne part de cette organisation. Ces corrections sont fusionnées, et beaucoup ne servent plus.
- **Elle a été lancée très souvent** : jusqu'à neuf fois dans une journée, et souvent pour poser une question (pourquoi c'est bloqué, combien ça coûte) plutôt que pour revenir sur une erreur.
- **Elle a fini par nourrir son propre travail.** Une rétro sur l'ensemble l'a dit elle-même : l'outil demandait des rétros, qui produisaient des changements à l'outil. Sa proposition d'en faire moins n'a pas été appliquée dans le texte de l'outil.
- **Un contrôle qui en est sorti a trop bloqué.** Il a refusé des dizaines de commandes légitimes avant d'être assoupli.

Un cas suit exactement la règle de Xavier. Une consigne écrite interdisait les attentes en boucle. L'erreur est revenue. Un contrôle l'a ensuite refusée, et il a bien arrêté un agent le jour même. Il a pourtant fallu plusieurs rétros pour y arriver, car aucune ne tenait le compte des rechutes.

### `/correct` : peu de passages, tous suivis

- **Xavier part presque toujours d'une erreur nommée.** Quatre fois sur cinq, l'argument dit l'erreur ou la règle voulue. La seule fois sans argument, l'agent a commencé à fouiller large et Xavier l'a aussitôt ramené à un seul sujet.
- **Trois passages ont donné un contrôle ou un réglage** : un réglage d'environnement, un test qui refuse un type de fichier, un script testé qui remplace une phrase de consigne. Les trois ont été essayés sur l'erreur d'origine.
- **Deux passages ont donné une simple consigne**, en disant pourquoi rien de plus haut ne marchait. L'un des deux est public : il a produit la règle « une contradiction entre sources est une interprétation de l'agent » ([PR 19](https://github.com/xavxyz/zettelkasten/pull/19)).
- **Elle a parfois dépassé la demande.** Pour une règle demandée en une ligne, elle a aussi ajouté un test. Xavier l'a fusionné.
- **Le tableau des règles ne reste pas tel quel.** Dans ce repo, il est devenu [`docs/agents/corrections.md`](https://github.com/xavxyz/zettelkasten/blob/main/docs/agents/corrections.md). Ailleurs, il n'a pas été gardé.

## 4. Où elles se recouvrent, et ce que chacune manque

Cette partie est une interprétation de l'agent.

**Elles sont d'accord sur le fond.** Toutes deux corrigent l'environnement plutôt que l'agent, préfèrent un contrôle à une phrase et se méfient d'un `CLAUDE.md` qui grossit.

| | Ce qu'elle voit | Ce qu'elle manque |
|---|---|---|
| `/correct` | La répétition à travers l'historique du repo ; la règle écrite que rien ne fait respecter ; l'ancien code qu'un agent recopie | Ce qui ne laisse pas de trace dans le repo : une recherche trop longue, un outil coûteux, une information inaccessible |
| `/retro` | Le déroulé de la session : détours, attentes, coût, manque d'accès ; une cause que Xavier ne sait pas nommer | La répétition d'une session à l'autre, sauf si on lui donne plusieurs sessions ; l'effet de ses propres corrections passées |

**Par rapport à la règle de Xavier :**

- **`/correct` la contient presque.** Ajouter la règle quand Xavier corrige, puis monter au plus haut niveau si la règle existait déjà et n'a pas suffi : ce sont ses deux temps.
- **Elle peut aller plus vite que lui.** Dès que la classe d'erreurs compte deux cas, elle vise le contrôle, même si aucune consigne n'a encore été essayée.
- **`/retro` ne compte pas.** Elle propose un contrôle dès la première erreur mécanique, et rien n'y distingue une première fois d'une rechute.
- **`/retro` demande, `/correct` agit.** La première convient quand le choix est ouvert, la seconde quand il est déjà fait.

## 5. Proposition de l'agent, à décider par Xavier

**1. Xavier corrige un agent et sait nommer l'erreur : `/correct`, tout de suite, dans le repo du projet.**

- La première fois : `/correct <l'erreur>, première fois : une consigne courte`.
- Si elle revient : `/correct <l'erreur>, revenue malgré la consigne : un contrôle`.
- Toujours avec l'erreur en argument. Le mode sans argument, qui fouille tout l'historique, reste pour un grand ménage voulu.

Dire « première fois » ou « revenue » compte : c'est ce qui accorde la skill à la règle de Xavier.

**2. Une session a été pénible et Xavier ne sait pas pourquoi : `/retro`, une fois, sur cette session.**

- Garder un ou deux candidats au plus, chacun rattaché à un moment précis de la session.
- Laisser tomber ceux qui ne règlent que l'outillage des agents, sauf s'ils bloquent un projet.
- Si la cause trouvée est une erreur d'agent, finir avec `/correct`. La rétro trouve, la correction s'inscrit.

**3. Ni l'une ni l'autre** pour une simple question, pour une session qui s'est bien passée, ou de façon automatique.

**Pourquoi ne pas garder seulement `/correct` ?** Elle ne lit pas les sessions : un agent qui cherche vingt minutes un fichier mal rangé ne laisse rien dans les commits. **Pourquoi ne pas garder seulement `/retro` ?** Elle n'a ni seuil, ni preuve, ni registre, et l'expérience passée montre qu'elle peut occuper beaucoup de place.

**Ce qui ferait changer d'avis :** si `/retro` ne sert pas pendant plusieurs semaines, l'enlever. Si `/correct` pose des contrôles que Xavier doit ensuite assouplir, revenir plus strictement à la consigne d'abord.

## 6. Limites

- **Comparaison inégale.** Deux jours contre quatre semaines étudiées, 5 passages contre 46. Les passages de `/correct` sont trop récents pour savoir si les erreurs reviendront.
- **Contextes différents.** `/retro` a servi pendant une période d'orchestration lourde, `/correct` juste après son abandon. Une partie de l'écart vient sans doute de là, et non des skills.
- **« Fusionné » ne veut pas dire « utile ».** J'ai vérifié que les changements existent, pas qu'ils ont réduit les erreurs. Aucune mesure ne le dit.
- **Classement fait par l'agent.** Le partage entre contrôle et texte repose sur les fichiers changés. Plusieurs de ces scripts réparent une panne ou informent, sans empêcher une erreur d'agent.
- **Passages anciens.** Pour 25 lancements de `/retro`, il ne reste que la commande tapée. Je ne peux ni dire ce qui a été proposé, ni confirmer quelle version a tourné. Les sept pull requests de cette période sont reliées à une rétro par leur propre description.
- **Quatre passages sans suite établie** : je n'ai pas trouvé de résultat, ce qui ne prouve pas qu'il n'y en a pas.
- **Auteurs.** Les posts ont été lus par un service qui en renvoie le texte (fxtwitter), pas sur x.com. Les repos ont été lus sur GitHub. Le cours de Matt Pocock a été lu en partie, en texte. Aucune vidéo n'a été regardée, et les sous-titres n'étaient pas accessibles : le direct entre Matt Pocock et Lauren Tan n'est donc pas relu ici.
- **Texte des skills.** Le texte installé de `correct` et de `retro` est identique à celui des liens. `/reflect` n'a pas été essayée.

## Sources

- pstack, au commit `6ddd435` : [`correct`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/correct/SKILL.md), [`reflect`](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/reflect/SKILL.md), [« Make it yours »](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/09-make-it-yours.md), [« Recipes and pitfalls »](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/docs/guide/10-recipes-and-pitfalls.md), et la [PR 494](https://github.com/cursor/plugins/pull/494) qui ajoute `/correct`.
- Skills de Matt Pocock, au commit `6634aff` : [`retro`](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/retro/SKILL.md), [sa page](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/docs/engineering/retro.md), [`ask-matt`](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/ask-matt/SKILL.md), et les issues [1173](https://github.com/mattpocock/skills/issues/1173) et [1379](https://github.com/mattpocock/skills/issues/1379).
- Posts : [Lauren Tan, 4 octobre 2026](https://x.com/poteto/status/2106542593656111276) ; [Matt Pocock, 15 août 2026](https://x.com/mattpocockuk/status/2088741042744901842).
- Matt Pocock, cours payant Software Factories, AI Hero : leçons sur la review et `/retro`, reformulées.
- [La méthode de Lauren Tan, et sa pyramide inversée](https://github.com/xavxyz/zettelkasten/blob/research/lauren-tan-pyramide/research/lauren-tan-pyramide/reponse.md), dans ce repo.
- Journaux de sessions de Xavier et repos concernés : privés, synthèse seulement.
