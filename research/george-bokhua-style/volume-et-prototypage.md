# Volume et prototypage : ce que dit Katie Dill

Complément au ticket [#4](https://github.com/xavxyz/zettelkasten/issues/4), écrit le 18 décembre 2026. Il accompagne [reponse.md](reponse.md).

## La question

La recherche sur George Bokhua a laissé une question ouverte pour la carte : il obtient la netteté par un grand nombre d'essais et beaucoup d'heures, alors que le cap dit 清，從容, clair et sans hâte. **Qui porte ce grand nombre d'essais ?**

Xavier renvoie pour cela à une conférence de Katie Dill, qui dirige le design chez Stripe.

## La source

[« How to scale intent, quality, and artistry with AI »][yt], Katie Dill, 22 minutes. Enregistrée le 10 septembre 2026 au Lenny & Friends Summit, publiée le 25 septembre 2026 sur la chaîne Lenny's Podcast.

J'ai lu la transcription entière, dans le panneau « Transcription » de la page YouTube. C'est une transcription automatique : quelques noms propres y sont mal écrits. Je n'ai pas vu les diapositives ni les exemples montrés à l'écran. Les citations sont courtes et dans sa langue.

À savoir : le mot « prototype » n'apparaît pas dans la conférence. Elle parle de construire vite puis de trier. C'est moi qui rapproche cela du prototypage.

## Conclusion

Selon Katie Dill, l'IA rend la fabrication presque gratuite, donc le volume d'essais n'est plus le problème. Le problème se déplace : le tri, qui se faisait avant de construire, doit se faire après, « when it is a lot harder to say no ». Ce qui devient rare, c'est un point de vue en amont et un éditeur en aval.

Pour la carte, cela donne une réponse en deux moitiés. La machine peut porter le nombre d'essais. Mais chaque essai retenu doit encore être regardé de près par quelqu'un, et ce regard-là ne se délègue pas. Le « sans hâte » se joue donc sur le nombre de choses que Xavier regarde, pas sur le nombre de choses fabriquées.

---

## Ce que dit Katie Dill

### Le danger : faire vite ce qui a déjà été fait

Elle part des immeubles d'après-guerre, qui ont copié le style moderniste sans son intention. Elle les appelle des immeubles zombies, et craint la même chose pour les interfaces : « Zombie UI that's monotonous, vacant, or uncared for ».

Elle nomme trois points de vigilance :

1. **Le plus probable.** « LLMs are really good at telling you the most probable answer ». Ils disent ce qui a marché, moins ce qui est propre à vous.
2. **La tentation du fini.** « AI makes things feel finished really really fast all too often prematurely ». Son image : le burrito au micro-ondes, prêt en 90 secondes, dont on pardonne les défauts parce qu'il a été rapide.
3. **Le jetable.** Le travail est si facile qu'il « feels disposable » et qu'on le traite comme tel. On oublie qui devra l'entretenir.

### Recommandation 1 : avoir un point de vue

« You have to have a point of view. If you don't, AI will give it for you. »

Sur l'exigence, elle raconte une revue où quelqu'un a demandé quel niveau de qualité attendre d'une chose faite avec l'IA. Sa réponse : la façon de faire ne regarde pas l'utilisateur. « It matters to them if it's good or not. » L'équipe est repartie avec dix-sept corrections.

Elle fixe une limite à l'exigence : « we're not shooting for perfection. We're shooting to go one level deeper than what your customer could see ».

Et le goût se forme en regardant : il s'agit de « getting really good at noticing ».

### Recommandation 2 : inscrire ses critères dans l'outil

Des humains ne seront plus présents à chaque décision. Il faut donc écrire ce qui restait implicite. « The old system scaled consistency, but the new system needs to scale intent. »

Elle raconte un échec et une correction chez Stripe. Un serveur MCP branché sur la documentation ne suffisait pas : trois personnes, la même demande, trois résultats. Ils sont passés à un outil en ligne de commande bâti sur leur système de design, qui lit la documentation « at the right time and place to avoid context rot », et qui contient des gabarits et des parcours entiers, pas seulement des pièces.

Elle ajoute aussitôt la limite, en citant Christopher Alexander : un système peut respecter toutes les règles et rester mort.

### Recommandation 3 : ne pas confondre fini et bon

C'est le passage qui touche le plus la question du volume.

- **Avant**, le tri se faisait à chaque étape : vingt idées, de quoi en réaliser une.
- **Maintenant** : « we can build 20 ideas in a week ». Elle y voit un gain : on peut sauter les réunions sur des produits hypothétiques et réagir à la chose réelle.
- **Le prix** : le tri se fait après la construction, quand il est plus dur de dire non. « The filter is gone. »

D'où le rôle qu'elle juge décisif, l'éditeur : quelqu'un qui regarde l'ensemble et qui répond de chaque décision. Son conseil : « you have to experience it like a user would ». Et la question n'est pas seulement oui ou non, mais : « is it even fully formed? »

Elle résume : il faut désapprendre que construit veut dire fini, et que fini veut dire bon.

**L'exemple des 56 essais.** Un designer de son équipe a fait l'animation d'ouverture de la conférence. Il est parti d'un modèle 3D, puis a utilisé l'IA pour l'animer. La première version était correcte, mais quelque chose clochait dans le mouvement. Il a recommencé, « 56 iterations later », jusqu'à un résultat où, dit-elle, « you can sense the care ». Elle en tire deux choses : ce n'était pas fait en une fois, et sans l'IA il n'aurait peut-être pas tenté autant de points de vue. « AI opened the possibility space. »

### Recommandation 4 : garder de la place pour l'étrange

L'IA peut fabriquer de la monotonie, mais elle peut aussi aider à faire mieux : « AI can help us raise the ceiling, not just the floor ».

Ses conseils pratiques :

- **Soigner l'entrée** : dire ce qu'on croit, ce qu'on trouve bon, et donner sa matière de départ.
- **Éprouver la sortie** : pousser un cran plus loin, et se servir d'agents adverses pour la critiquer. Mais « you yourself should always be pushing for better ».
- **Dépenser le gain** : « AI lowers the cost to create. Let's spend some of that savings on making something truly special. »
- **Pour une équipe** : « Protect the strange. »

Un dernier exemple : une couverture faite à la main par un artisan du papier marbré, puis affinée avec l'IA pour les couleurs et les lignes. Elle décrit cela comme prendre le bon jugement des humains et l'aider à passer à l'échelle.

---

## Ce que j'en tire pour la carte (interprétation de l'agent)

Tout ce qui suit est de moi. Katie Dill parle d'équipes de produit, pas d'une personne seule avec une boîte de notes.

### Qui porte le volume ?

- **Fabriquer les essais : la machine.** C'est ce que disent les « 20 ideas in a week » et les 56 essais. Rien n'oblige Xavier à produire le volume lui-même.
- **Regarder les essais : une personne.** Les 56 essais ont été regardés un par un par quelqu'un qui savait ce qui clochait. Le volume fabriqué est gratuit ; le volume regardé ne l'est pas.
- **Donc le « sans hâte » se décide au tri.** Si l'agent produit vingt brouillons et que Xavier doit les lire tous, le cap est perdu. Si l'agent en produit vingt, qu'un tri en écarte dix-huit, et que Xavier en lit deux, le cap tient.

### Ce qui rapproche Katie Dill de George Bokhua

| | George Bokhua | Katie Dill |
|---|---|---|
| Le faux fini | Fatigué, « you convince yourself that work is good enough » ([cours][sk2]) | « AI makes things feel finished really really fast » |
| Le remède | Se reposer, revenir, voir si quelque chose gêne | L'éditeur, qui regarde comme un utilisateur |
| La règle ne suffit pas | « I'm not going to sacrifice the design because of the grid » | Un système peut respecter toutes les règles et rester mort |
| Le volume | 40 à 50 directions, 8 à 10 heures par signe | 56 essais, 20 idées en une semaine |
| Montrer peu | Trois propositions, presque finies | Trier après, même si c'est plus dur |

La différence : chez George Bokhua, la même personne fait le volume et le tri, et cela lui coûte ses journées. Chez Katie Dill, la machine fait le volume, et la personne garde le point de vue et le tri.

### Ce que cela change pour la carte

- **Le filtre a disparu, il faut le remettre quelque part.** Le dispositif actuel (une note à la fois, 3 minutes) est un filtre placé à la fin, sur Xavier. Katie Dill prévient que c'est l'endroit le plus dur pour dire non.
- **Un tri avant Xavier.** Ses « adversarial agents » suggèrent un essai : un second agent critique les brouillons et n'en laisse passer que quelques-uns. Elle précise que cela ne dispense pas de pousser soi-même.
- **Les critères écrits ont une limite.** Inscrire le goût de Xavier dans l'outil aide, mais ne remplace pas son regard. Cela rejoint la carte : les contrôles vivent dans les projets, le goût reste à la review.
- **Une exigence bornée.** « One level deeper than what your customer could see » est une borne utile contre le perfectionnisme : une note assez juste pour celui qui s'en servira, et un cran de plus, pas dix.
- **Le temps gagné a une destination.** Elle propose de le dépenser à faire quelque chose de singulier. Pour Xavier, ce serait les quelques idées qu'il écrit seul.

### À prototyper

Xavier a dit que le volume était à prototyper, et qu'il ne se mesure pas. Trois essais possibles, du plus simple au plus lourd :

1. **Juger au goût, sans compteur.** Xavier a décidé que le volume ne se mesure pas : il s'en remet à son goût. L'essai le plus simple est donc de laisser l'agent produire, et de voir après une semaine si la lecture lui pèse.
2. **Un tri avant lui.** Pour un même sujet, l'agent écrit cinq versions d'une note, un second agent en retient une ou deux. Xavier juge si celles qu'il reçoit sont meilleures qu'un seul premier jet.
3. **Réagir à la chose réelle.** Pour une question encore ouverte de la carte, fabriquer trois petites boîtes de notes différentes au lieu d'en discuter, et voir laquelle Xavier garde.

## Limites

- Une seule conférence, de 22 minutes, faite pour une salle. Elle affirme, elle ne démontre pas. Les exemples viennent de son équipe.
- Transcription automatique, sans les images. Je ne sais pas ce que montraient les diapositives, ni à quoi ressemblent la première et la dernière version de l'animation.
- Elle parle d'équipes et de produits. Le passage à une personne seule et à des notes est de moi.
- Le tableau de rapprochement compare deux métiers et deux époques. Il sert à penser, pas à prouver.

[yt]: https://www.youtube.com/watch?v=GLvFTMtw4Jk
[sk2]: https://www.skillshare.com/en/classes/mastering-logo-design-gridding-with-the-golden-ratio/774191846
