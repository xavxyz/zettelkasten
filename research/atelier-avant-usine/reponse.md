# Ce que dit Armin Ronacher : l'atelier avant l'usine

Réponse à l'[issue #15](https://github.com/xavxyz/zettelkasten/issues/15). Source principale : [Build the Workshop Before the Software Factory][yt], Armin Ronacher (Earendil), conférence AI Engineer Code Summit 2026, 19 min 56, mis en ligne le 22 novembre 2026.

## Conclusion

Armin Ronacher ne dit pas « pas d'usine ». Il dit : apprenons d'abord à bien travailler avec les agents à l'établi, parce que l'usine multiplie ce que les agents produisent, pas ce qu'un humain peut suivre. Ses propres chiffres le montrent : en huit mois, ses agents travaillent sept fois plus par jour, il a lancé 141 projets, et il n'en entretient toujours qu'une dizaine.

Pour la petite usine à recherche, cela donne une règle simple : la dimensionner sur ce que Xavier lit le lendemain, pas sur ce que les agents peuvent produire la nuit. Et la construire le plus tard possible, avec le moins de machinerie possible.

Bonne nouvelle : dans un billet de juin 2026, il range la recherche parmi les tâches où la délégation en boucle marche déjà bien, parce que le résultat n'a pas à durer. Ce qui doit durer, chez Xavier, c'est la note, et elle reste son geste.

*Conventions. Les sections 1 à 5 rapportent ce qu'il dit. Les passages marqués « Ici » et toute la section 6 sont mon interprétation. Les citations viennent de la transcription automatique publiée par AI Engineer ; j'ai seulement retiré les hésitations (« um », répétitions). Les repères de temps mènent au passage dans la vidéo.*

## 1. Sa thèse

Il annonce la thèse dès l'ouverture ([0:21][t21]) : « I want to make a strong case for not so much building the factory as building the atelier or workshop. »

La diapositive de thèse ([0:49][t49]) tient en trois lignes :

> 01 Everyone is trying to build software factories
> 02 Most of us, me included, have not learned to use these tools well in the workshop
> 03 I care about excellent software that aims higher, not mass-produced slop

Son image est celle de l'artiste et de ses machines ([0:54][t54]) : on peut être un grand artiste et se servir d'une fraiseuse numérique, d'une imprimante 3D ou de bons outils électriques. Ces outils augmentent l'ambition de l'œuvre. Pour le logiciel, il veut la même chose ([1:09][t69]) : « less about building much more software and just building way more ambitious and high quality software ».

## 2. Ce qu'il appelle l'atelier, ce qu'il appelle l'usine

**L'usine.** Il ne la définit pas par une phrase. Ses diapositives la nomment par ce qu'elle fait : la deuxième partie s'intitule « What the factory scales ». Dans le talk, c'est l'automatisation qui retire l'humain de la boucle. Son exemple ([7:20][t440]) : un ami a un projet open source entièrement automatisé, où un agent relit, commite et renvoie, « so you take the human out of the whole thing ». Plus loin, il parle d'agents automatisés qui traitent des milliers d'issues pendant la nuit ([15:40][t940]).

**L'atelier.** C'est l'endroit où une personne compétente travaille avec l'agent pendant qu'il travaille, et vise la qualité plutôt que le volume. La diapositive « What the workshop needs » ([8:01][t481]) liste trois besoins :

> 01 Being able to say "not like this"
> 02 True skill vs. agent skill
> 03 Moderating speed by one's understanding

## 3. L'ordre qu'il recommande, et pourquoi

L'ordre est dans le titre : l'atelier avant l'usine. Il le redit au milieu du talk ([8:00][t480]) : « first figuring out how to make a really good workshop to build really high quality software ».

Son argument tient en deux constats, appuyés sur les données de ses propres sessions avec Pi, l'agent de code d'Earendil.

**La machine s'améliore toute seule.** Les outils de base de Pi n'ont pas changé depuis un an, et pourtant il en fait beaucoup plus, uniquement parce que les modèles sont meilleurs ([1:30][t90]). Beaucoup d'astuces de prompt ou de harnais sont devenues inutiles : « very few of them are still necessary » ([2:05][t125]). Son exemple : un plugin qu'il adorait, Pi Auto Research, qui poussait un agent vers un but. Avec un modèle récent, « an entire plugin is no longer necessary » ([2:25][t145]).

Ses chiffres, de mars à novembre 2026, selon ses diapositives :

- ses corrections passent de 8,5 à 3,9 pour 100 prompts, et ses interruptions de 13,1 à 7,2 ([2:41][t161]) ;
- au 90e centile, un prompt fait travailler l'agent 2,4 minutes avec le modèle le plus ancien, 14 minutes avec le plus récent ([3:12][t192]).

**L'humain, lui, n'a pas changé.** C'est le cœur du talk ([4:37][t277]). « We're still humans. » Il refuse le mot « bottleneck », mais dit : « we are the thing that paces what they can do », et « human attention is for me at least the limiting factor » ([4:48][t288]). Commencer un projet est devenu très facile, « but maintaining them has not really gotten easier » ([5:20][t320]).

Deux graphiques le montrent :

- ses prompts par jour restent stables (entre 103 et 190 selon la diapositive), alors que les heures d'agent par jour actif passent de 6 h en mars à 43,7 h début novembre, sessions parallèles additionnées ([6:10][t370]) ;
- il a lancé 141 dépôts Git dans l'année, mais le nombre de projets sur lesquels il revient vraiment reste plat ([6:47][t407]). Il dit « between 10, 15 » à l'oral ; la diapositive donne 6 à 13 par mois.

D'où l'ordre : l'usine multiplie ce qui se lance, pas ce qui se suit. Il faut donc d'abord savoir faire bien, à la vitesse où l'on comprend.

**Ce qu'il ne dit pas.** Il ne dit pas qu'il ne faut jamais d'usine. Le titre dit « avant », et la dernière partie du talk parle d'agents qui tournent la nuit comme d'une réalité à mieux outiller.

## 4. Ses mises en garde

1. **L'automatisation ne remplace pas l'intérêt.** L'ami au projet entièrement automatisé a fini par tout couper : le projet ne l'intéressait plus assez, et il voulait dépenser ses tokens ailleurs ([7:35][t455]). Sa leçon : « if we stop using something, we have a tendency to no longer actually actively take care of it » ([7:51][t471]).
2. **Un agent est récompensé pour finir, pas pour bien faire.** « An agent is really rewarded in just completing a goal » ([8:20][t500]). Le but atteint se vérifie vite, mais cela ne dit pas si le résultat nous conviendra dans la durée. À force de fonctionnalités réussies une à une, on fabrique la voiture d'Homer Simpson ([8:52][t532]). Il faut donc savoir dire « pas comme ça ».
3. **Le vrai métier compte.** Son fils lui envoie des pull requests avec le même outil et les mêmes prompts. La différence de qualité est nette, parce qu'il n'est pas ingénieur ([9:20][t560]).
4. **Comprendre ce qu'on fait.** Il décrit la frustration d'une réunion importante où les gens interrogent leur agent et ne comprennent plus ni leur système ni leur problème ([9:45][t585]). Conséquence ([10:14][t614]) : « you kind of have to moderate the speed in which you're doing things to still work within your understanding ».
5. **Sa parade : un résumé avant la fin.** Il demande à l'agent, juste avant la phase de vérification (vers 70 % du travail), un court résumé de synthèse sur une page HTML soignée. Il le lit pendant que l'agent termine, et peut encore contester l'approche ([10:25][t625]). Il avoue que cela compense le fait qu'il ne lit souvent plus le code ([10:56][t656]).
6. **Résister à la tentation de tout refaire soi-même.** Il nomme cela « Wildwuchs », la croissance sauvage : chacun fait écrire son propre outil, et les fichiers ne se lisent plus d'un outil à l'autre ([11:30][t690]). Les formats et protocoles ouverts comptent, et se mettre d'accord reste un travail humain, donc lent : « collaboration between humans is as hard as it has ever been » ([12:48][t768]).
7. **Nous chargeons des systèmes qui n'ont rien demandé** : GitHub, npm, et de vieux sites web qui reçoivent un trafic d'agents auquel ils ne sont pas prêts ([5:31][t331]).

La suite du talk concerne surtout le code : dépenser la puissance nouvelle en logiciel vérifié, plus rapide, plus sûr en mémoire ([13:31][t811]) ; puis ce que le harnais pourrait apporter ([14:59][t899]). Deux idées de cette dernière partie touchent une usine du soir :

- **Des agents durables.** Une tâche de deux minutes se surveille et se relance à la main. Des agents qui tournent la nuit doivent pouvoir s'arrêter, se suspendre et reprendre seuls ([15:15][t915]). La diapositive ajoute : « Humans answer in hours, so waiting has to be durable ».
- **L'inférence différée coûte moins cher.** Si l'on accepte d'attendre les tokens quelques minutes, le prix baisse nettement, à condition de suspendre l'agent pendant l'attente ([16:15][t975]).

Le reste (« code mode », modèles classifieurs pour trier 3 000 demandes de support) vise un volume qui n'est pas celui de Xavier ([16:49][t1009]).

Sa dernière diapositive ([19:17][t1157]) : « We can build anything, but should we? »

## 5. Ce qu'il a écrit lui-même sur le sujet

Son blog recoupe le talk et le précise. Aucun de ces billets ne porte le titre du talk ; je n'ai pas trouvé de billet qui le reprenne tel quel.

- **[The Final Bottleneck][b-bottleneck] (13 février 2026).** L'argument de l'attention, dit avec des files d'attente : si l'entrée grossit plus vite que le débit, l'échec s'accumule. « When one part of the pipeline becomes dramatically faster, you need to throttle input. » Il conclut : « I was the bottleneck all along. The machine did not really change that. » Il y compare déjà l'industrie textile et l'usine, où le tisserand ne porte plus la responsabilité de la pièce ratée.
- **[Some Things Just Take Time][b-time] (20 mars 2026).** La friction est parfois le but, et le temps gagné ne se garde pas : « Any time saved gets immediately captured by competition. » Les gens très équipés en agents ont de moins en moins de temps, parce qu'ils remplissent aussitôt l'espace libéré. Il termine sur un arbre planté : « I'm not in a rush. »
- **[The Coming Loop][b-loop] (23 juin 2026).** Le billet le plus utile pour cette question. Il distingue la boucle interne de l'agent et la boucle du harnais, celle qui relance le travail sans lui. Pour le code qui lui tient à cœur, il n'y arrive pas : « I have not had much success with this way of working for code I deeply care about ». Mais il nomme les domaines où cela marche très bien : portage de code, exploration de performance, recherche de failles, « and so does almost any type of research: asking a system to explore a complex problem space and report back without necessarily committing lasting code ». Le critère : ces boucles produisent des objets qui n'ont pas besoin de durer. Sa crainte, dans une boucle pilotée par le harnais : « My role is reduced to that of a messenger. » Et sa question finale : comment ne pas abdiquer le jugement.
- **[The Tower Keeps Rising][b-tower] (13 juillet 2026).** Une partie de la compréhension partagée était entretenue par la friction. Sans friction, rien ne casse tout de suite : « The tower does not fall, it just keeps rising. »
- **[Latent Powers][b-latent] (5 septembre 2026).** Il y raconte d'où vient l'idée des comptes rendus en HTML plutôt qu'en Markdown.

## 6. Ce qui vaut pour une usine qui ne fait que de la recherche

*Toute cette section est mon interprétation. Rien ici n'est dit par Armin Ronacher, qui parle de logiciel. Ce sont des propositions : à Xavier de décider.*

### Ce que le talk éclaire dans les frictions passées

La recherche précédente (issue #6) concluait que les frictions venaient du passage à l'échelle, pas de la méthode de base. Le talk donne une explication simple, et chiffrée, du même phénomène : passer à l'échelle augmente les heures d'agent, pas les heures d'attention. Ses prompts restent stables, ses agents travaillent sept fois plus, et le nombre de projets qu'il suit ne bouge pas. « Une décision à la fois » marche parce que c'est le rythme de l'attention.

Je ne force pas plus loin. Il ne parle ni de handoffs, ni de contexte pollué, ni du coût des subagents. Il mentionne seulement que nous sommes tous limités par le coût de l'inférence ([16:05][t965]), et qu'un désir d'orchestrer des subagents apparaît ([17:05][t1025]).

### Propositions pour le ticket #13

1. **L'atelier d'abord.** Continuer à lancer les recherches à la main, en session, comme celle-ci. Ne construire l'usine que lorsque le même geste se répète assez pour être pénible. C'est déjà la clause du ticket : si une simple commande lancée le soir suffit, la préférer.
2. **Dimensionner sur la lecture.** Le nombre de questions du soir se règle sur ce que Xavier lit le lendemain. Une à trois, pas dix. C'est le pendant des 141 projets lancés pour une dizaine suivis, et de la file en désordre de Mitchell Hashimoto (issue #2).
3. **Un frein à l'entrée.** Tant qu'un résultat n'est pas lu, pas de nouvelle question. C'est le « throttle input » de *The Final Bottleneck*, en version minuscule.
4. **Le résumé d'abord.** Chaque résultat s'ouvre par quelques lignes : la réponse, ce qui n'a pas pu être lu, et la décision que cela appelle. C'est sa parade du résumé à 70 %, déplacée à la lecture du matin. Elle va avec la review légère de la carte.
5. **Garder le « pas comme ça ».** Une recherche peut atteindre son but, un fichier sourcé, et pourtant répondre à côté. Le contrôle automatique (sources présentes, liens valides) vérifie la forme. Dire que la question était mal posée ou que la réponse est creuse reste le jugement de Xavier, et il faut un geste simple pour le dire.
6. **Le moins de machinerie possible.** Son plugin de recherche autonome est devenu inutile en quelques mois. Tout réglage fin de l'usine risque le même sort. Une commande, un fichier Markdown, une issue : des formats ouverts qui existent déjà dans ce repo.
7. **Un signal d'arrêt.** Si les résultats restent non lus, c'est que la question n'intéressait pas assez. L'usine s'arrête alors d'elle-même, comme le projet automatisé de son ami. Ce n'est pas un échec à corriger par plus d'automatisation.
8. **La recherche est le bon premier cas.** Son billet de juin le dit : un résultat de recherche n'a pas à durer. Ce qui dure, c'est la note, et la carte la réserve au geste de Xavier. La frontière entre l'espace des recherches et l'espace des notes est donc exactement celle qu'il trace entre ce qu'on peut déléguer en boucle et ce qu'on ne peut pas.
9. **À regarder seulement si le besoin apparaît** : la reprise après interruption (Mac en veille) et l'inférence différée moins chère. Une recherche du soir n'est pas pressée, donc l'idée peut convenir, mais je n'ai vérifié aucun tarif.

### Ce qui ne s'applique pas

Le « code mode », les modèles classifieurs, Rust, le logiciel vérifié et la charge sur GitHub ou npm concernent une usine qui code ou un grand volume. La mise en garde sur les sites tiers vaut un peu : une recherche du soir lit des pages web, autant qu'elle en lise peu et poliment.

## 7. Faut-il regarder le talk en entier ?

Non, pas en entier. Environ huit minutes suffisent, en deux passages :

- **[0:12 à 1:20][t12]** : la thèse et l'image de l'artiste et de ses outils.
- **[4:37 à 11:10][t277]** : l'humain qui n'a pas changé, les deux graphiques, l'ami qui coupe son projet automatisé, les trois besoins de l'atelier, le résumé à 70 %.

Si Xavier a deux minutes de plus : **[15:01 à 16:45][t901]**, sur les agents qui se suspendent et reprennent la nuit.

À sauter pour cette carte : 1:20 à 4:37 (comparaison des modèles), 11:10 à 14:55 (formats de fichiers, Rust, logiciel vérifié) et 16:49 à 19:05 (code mode et classifieurs).

Autre voie, plus rapide encore : la [page du talk chez AI Engineer][aie] montre les 15 diapositives avec un résumé écrit, lisible en cinq minutes. Et le billet [The Coming Loop][b-loop] dit plus de choses sur la délégation de recherche que le talk lui-même.

## Limites

- **Je n'ai pas regardé la vidéo.** J'ai lu les sous-titres automatiques de YouTube, la transcription et le texte des diapositives publiés par AI Engineer. Les graphiques sont connus par leur transcription en texte, pas par l'image.
- **La transcription est automatique et fautive** : « artillery » pour « atelier », « Asians » pour « agents », un mot allemand illisible que la diapositive donne comme « Wildwuchs ». Les citations sont donc à quelques mots près. Deux noms d'outils restent incertains : l'outil d'analyse de ses sessions (transcrit « Chef ») et le classifieur (transcrit « Jeff » ; la diapositive écrit « Fev, Clef »).
- **Les résumés de la page AI Engineer ne sont pas de lui.** Je m'en suis servi pour le texte des diapositives et les repères de temps, pas comme sa parole.
- **Deux chiffres diffèrent entre l'oral et les diapositives** (prompts par jour, projets suivis). J'ai donné les deux.
- **Ses données ne portent que sur lui** : ses sessions, un seul outil, des tâches qui ont pu changer d'un modèle à l'autre. Il parle lui-même de sondage « informel » auprès d'amis.
- **Je n'ai pas cherché ses posts sur X ou Bluesky**, ni d'entretiens. Le recoupement se limite à cinq billets de son blog, sur onze ouverts ; *The Coming Loop* a été lu aux trois quarts.
- **Il parle de logiciel, jamais de notes ni de zettelkasten.** Tout le passage vers la recherche est une transposition.

[yt]: https://www.youtube.com/watch?v=JNexz3Tbiu8
[aie]: https://ai.engineer/talks/JNexz3Tbiu8-build-workshop-before-software-factory
[b-bottleneck]: https://lucumr.pocoo.org/2026/2/13/the-final-bottleneck/
[b-time]: https://lucumr.pocoo.org/2026/3/20/some-things-just-take-time/
[b-loop]: https://lucumr.pocoo.org/2026/6/23/the-coming-loop/
[b-tower]: https://lucumr.pocoo.org/2026/7/13/the-tower-keeps-rising/
[b-latent]: https://lucumr.pocoo.org/2026/9/5/latent-powers/
[t12]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=12s
[t21]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=21s
[t49]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=49s
[t54]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=54s
[t69]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=69s
[t90]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=90s
[t125]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=125s
[t145]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=145s
[t161]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=161s
[t192]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=192s
[t277]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=277s
[t288]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=288s
[t320]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=320s
[t331]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=331s
[t370]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=370s
[t407]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=407s
[t440]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=440s
[t455]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=455s
[t471]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=471s
[t480]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=480s
[t481]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=481s
[t500]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=500s
[t532]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=532s
[t560]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=560s
[t585]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=585s
[t614]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=614s
[t625]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=625s
[t656]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=656s
[t690]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=690s
[t768]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=768s
[t811]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=811s
[t899]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=899s
[t901]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=901s
[t915]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=915s
[t940]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=940s
[t965]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=965s
[t975]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=975s
[t1009]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=1009s
[t1025]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=1025s
[t1157]: https://www.youtube.com/watch?v=JNexz3Tbiu8&t=1157s
