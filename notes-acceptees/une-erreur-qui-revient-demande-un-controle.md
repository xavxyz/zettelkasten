# Une erreur qui revient demande un contrôle, pas une consigne de plus

**Départ** : la règle retenue par Xavier sur la carte. La première fois, une consigne courte. Si l'erreur revient malgré la consigne, un contrôle ([#1](https://github.com/xavxyz/zettelkasten/issues/1)).

**La source dit** : quand Lauren Tan corrige un agent, la question est de savoir où ranger la correction. Sa « poteto pyramid » met en haut la structure du code, puis les contrôles automatiques et la vérification. Les consignes écrites et la relecture humaine viennent en bas, parce qu'elles coûtent le plus cher ([2:03](https://www.youtube.com/watch?v=O_zcc6Xl12g&t=123s)).

Une consigne peut être oubliée. Un contrôle, lui, s'exécute à chaque fois : « the agent won't forget to read a rule or a skill » ([entretien avec Matt Palmer](https://www.youtube.com/watch?v=7_kbBlaCQ9k), vers 46:30).

Tout ne mérite pas un contrôle : « if it was a one-off incident, it's fine » ([direct avec Matt Pocock](https://www.youtube.com/watch?v=MN9dGgmLyso&t=3000s), vers 50:00). Dans les fichiers de pstack, le seuil est écrit : « A class counts once it has happened twice ». On y compte une sorte d'erreur, pas deux fautes identiques. *(Sous-titres automatiques, et skill `correct` de pstack.)*

**L'agent en déduit** : la première erreur apprend ce qu'on avait oublié de dire. La deuxième, une fois la consigne écrite, apprend autre chose : le dire ne suffit pas. Répéter plus fort revient à traiter la deuxième comme la première.

On connaît ce réflexe hors du code. Une affiche « Merci de fermer la porte » ne marche pas. On en colle une plus grande, puis une rouge. Un ferme-porte règle la question, et on peut retirer les affiches.

Le contrôle a son prix. Il faut le construire, vérifier qu'il attrape vraiment l'erreur passée, puis le retirer s'il ne sert plus. Le bâtir dès la première faute, c'est risquer d'entretenir une machine contre un accident.

Il a surtout une limite : il ne voit que ce qui se vérifie. *Exemple imaginé.* Dans un support de cours, un programme peut signaler un lien mort ou une date manquante. Il ne peut pas dire qu'une explication est juste mais ennuyeuse. Si cette erreur-là revient, un contrôle n'aidera pas. Il faut montrer un bon et un mauvais exemple, et continuer à relire.

Avant d'ajouter une règle, on peut donc se demander : est-ce que je l'ai déjà écrite ? Et si oui, quelque chose pourrait-il la vérifier à ma place ?

**Lien** : *On n'automatise bien que ce qu'on a d'abord fait ensemble*, parce que cette fiche explique comment on découvre les erreurs, en travaillant à côté de l'IA. Celle-ci dit quoi faire de celles qui reviennent.

**Recherche**, rapprochée par l'agent :
- Appuie : [Le seuil](https://github.com/xavxyz/zettelkasten/blob/1ce7e41d65ceab063e0dc4a43092cce48fbf6753/research/lauren-tan-pyramide/reponse.md?plain=1#L120), parce que pstack y distingue les deux temps : une règle écrite que rien ne fait respecter, puis l'erreur qui revient, « that's a repeat, so fix it at the highest level in the same change ».
- Nuance : [Ce qui se transpose mal](https://github.com/xavxyz/zettelkasten/blob/1ce7e41d65ceab063e0dc4a43092cce48fbf6753/research/lauren-tan-pyramide/reponse.md?plain=1#L214-L219), parce que l'agent y relève qu'un texte est surtout du jugement. Lauren Tan le dit des spécifications : « nothing can prove that your spec is right, only you can judge ».

**Xavier** : je la garde parce que sans ça c'est l'enfer. Mais il faut aussi maintenir les contrôles -> c'est jardiner !
