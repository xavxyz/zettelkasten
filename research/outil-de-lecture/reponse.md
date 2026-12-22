# Avec quoi lire et relier les notes au quotidien

Réponse au ticket [#21](https://github.com/xavxyz/zettelkasten/issues/21), 22 décembre 2026.

## Conclusion

**Quiet Hollow n'est pas un outil de notes.** C'est un journal intime pour iPhone : on écrit ou on dicte, l'app garde les entrées sur l'appareil et les rouvre après 7 jours. Rien n'indique qu'elle lise des fichiers, du Markdown ou un repo git.

**Aucune option ne lit la ligne `**Lien** : *titre*` comme un lien.** Obsidian, Quartz et VS Code tracent leurs liens et leurs graphes à partir de vrais liens (wiki ou Markdown). Le plus proche est la section « Unlinked mentions » d'Obsidian, qui retrouve le *nom* d'une note écrit en clair. Or le nom d'une note est son fichier, ici un slug (`de-la-graine-a-la-fleur.md`), et non son titre.

**Le téléphone est le point dur.** Les fichiers du repo s'éditent sur iPhone sans rien installer de plus que GitHub Mobile, qui commite sur une branche. Obsidian sur iPhone demande une synchronisation : Obsidian Sync (payant), iCloud, ou git par une app tierce que la doc dit non supportée officiellement.

**Obsidian auto-hébergé** veut dire deux pièces à entretenir : une synchronisation (un plugin et un serveur) et une publication (un générateur comme Quartz). Ce sont les pièces que la contrainte de peu de machinerie écarte.

**Interprétation de l'agent**, que Xavier peut jeter : l'option la plus légère qui tient tous les points est déjà là. On lit et on écrit les fichiers avec un éditeur sur l'ordinateur et GitHub Mobile sur le téléphone. La vue publique des liens est alors une seule page web, construite à partir des lignes `**Lien**`, ce qui est la question de [#12](https://github.com/xavxyz/zettelkasten/issues/12). Obsidian n'apporterait la vue des liens qu'en changeant la forme des liens (en liens wiki ou en alias), ce qui toucherait une décision de [#7](https://github.com/xavxyz/zettelkasten/issues/7).

## Le tableau

Une case dit ce que fait l'outil, d'après sa source primaire (liste en bas). « Non vérifié » veut dire qu'aucune source primaire lue ne le dit.

| Option | Les fichiers restent la source | Le lien par titre | Depuis un téléphone | Peu de machinerie | Vue des liens publique |
|---|---|---|---|---|---|
| **Éditeur de texte** (VS Code sur l'ordinateur, GitHub Mobile sur iPhone) | Oui : il ouvre les fichiers du repo tels quels [vscode] | Non : « Find All References » et la mise à jour des liens portent sur des liens Markdown [vscode] | Oui : GitHub Mobile édite « any file containing text, code, or Markdown » et commite sur la branche [gh-mobile] | Oui : rien à installer dans le repo | Non : pas de vue des liens dans VS Code [vscode] ; github.com affiche les fichiers mais pas de graphe (non vérifié) |
| **Obsidian** (app, avec Obsidian Sync ou iCloud) | Oui : un vault est « a folder on your local file system », et Obsidian suit les changements externes [storage] | Non par défaut : les liens sont wiki ou Markdown [links]. « Unlinked mentions » retrouve le nom de la note ou un alias écrit en clair [backlinks] [aliases] : il faudrait ajouter un `aliases` avec le titre à chaque note. Que le repérage ignore l'italique et les accents : non vérifié | Oui avec Obsidian Sync (4 $/mois) ou iCloud [sync] [pricing] ; le repo doit alors aussi vivre dans iCloud ou dans Sync, à côté de git (interprétation) | Moyen : app gratuite, mais une synchronisation à payer ou à régler [pricing] [sync] | Seulement avec Obsidian Publish, hébergé par Obsidian, 8 $/mois, qui peut afficher un graphe [publish] [publish-ui] [pricing] |
| **Page web** (GitHub Pages, construite depuis le repo) | Oui : la page est générée depuis les fichiers ; Pages est gratuit pour un repo public [pages] | Oui, si le script de construction lit les lignes `**Lien**` (à écrire ; aucun outil lu ne le fait) | Lecture oui (un navigateur) ; écriture non : elle passe par GitHub Mobile | Moyen : un script et un workflow GitHub Actions [pages-src] | Oui : un site Pages d'un repo public se lit sans compte (déduit, non dit tel quel) [pages] |
| **Quiet Hollow** (iOS) | Non : les entrées restent « in the app's local storage on your device » [qh-privacy] | Non vérifié (rien dans la fiche ni la politique) | Oui, mais iPhone seulement en usage déclaré [qh-store] | Oui : pas de compte ni de réglage [qh-store] | Non : rien n'est envoyé hors de l'appareil [qh-privacy] |
| **Obsidian auto-hébergé** (Self-hosted LiveSync ou git, plus Quartz) | Oui en local ; LiveSync stocke sur le serveur des morceaux et des métadonnées, pas les fichiers [livesync] ; avec git, le repo reste la source | Non : Quartz trace son graphe depuis les liens internes [quartz-graph] ; même limite qu'Obsidian pour le reste | LiveSync : iOS supporté, CouchDB en HTTPS [livesync]. Obsidian Git : « I would not recommend using this plugin on mobile » [obsidian-git]. Working Copy : marche pour « many users », non supporté officiellement [sync] | Non : un plugin et un serveur (CouchDB ou S3), ou une app git payante (prix non vérifié), plus un build Node pour Quartz [livesync] [quartz-hosting] | Oui avec Quartz sur GitHub Pages, qui a un graphe et des backlinks [quartz] ; mais vide tant que les liens restent des titres en italique (interprétation) |

## Quiet Hollow, d'abord ce que c'est

- **Un journal intime** : on écrit ou on dit ses pensées, l'app les garde et les rouvre après 7 jours, pour les relire avec du recul. Pas de compte, pas de social, rien à organiser [qh-store].
- **Où sont les données** : « Your entries are stored on your device », et elles « are not sent to our servers » [qh-privacy]. La politique ne dit rien d'iCloud, d'un export, de fichiers ou de Markdown.
- **Plateformes** : la fiche dit « Uniquement pour iPhone », mais la section de compatibilité liste aussi les Mac M1 et Vision Pro. Gratuite, sans achat intégré, en anglais, chinois et japonais [qh-store].
- **Interprétation** : l'esprit de l'app (laisser reposer, revenir après une pause) rejoint le test du repos. Mais elle ne peut ni lire ni relier les notes du repo. Elle pourrait servir à *noter* une phrase de départ hors de l'ordinateur, à recopier ensuite ; sans export documenté, la copie se fait à la main.

## Obsidian auto-hébergé : ce que l'on hébergerait

- **La synchronisation.** Self-hosted LiveSync, un plugin communautaire, synchronise par CouchDB, par un stockage objet (S3, R2, MinIO) ou en pair-à-pair avec un relais [livesync]. Ou git : par le plugin Obsidian Git, que son auteur déconseille sur mobile [obsidian-git], ou par l'app Working Copy, qui sait pousser les notes écrites dans Obsidian [workingcopy].
- **La publication.** Obsidian Publish n'est décrit que comme un service hébergé par Obsidian [publish]. L'équivalent à soi est Quartz, un générateur de site statique compatible Obsidian, avec graphe et backlinks, déployable sur GitHub Pages par un workflow Node [quartz] [quartz-hosting].
- **Interprétation** : l'hébergement apporte la vue publique sans payer Publish, et rien d'autre que ce que le repo a déjà (git fait la synchronisation). En échange, il ajoute un plugin, un serveur ou un build à entretenir, et la vue reste vide sans changer la forme des liens.

## Limites

- Lu sur les pages des éditeurs et les dépôts, pas en essayant les apps : rien n'a été installé.
- Quiet Hollow : version, date de sortie et sauvegarde iCloud non vérifiées.
- Obsidian : le détail du repérage des « unlinked mentions » (italique, accents, casse), et la présence du graphe sur iPhone, non vérifiés.
- Working Copy : prix et ce qui demande la version Pro, non vérifiés.
- Les autres éditeurs de texte (iA Writer, etc.) n'ont pas été étudiés.

## Sources

- [qh-store] Quiet Hollow, fiche App Store : https://apps.apple.com/ma/app/quiet-hollow/id6775190565?l=fr-FR
- [qh-privacy] Quiet Hollow, politique de confidentialité liée depuis la fiche : https://a.bioc.top/quiet-hollow/privacy.html
- [storage] Obsidian, « How Obsidian stores data » : https://obsidian.md/help/data-storage
- [links] Obsidian, « Internal links » : https://obsidian.md/help/links
- [backlinks] Obsidian, « Backlinks » : https://obsidian.md/help/plugins/backlinks
- [aliases] Obsidian, « Aliases » : https://obsidian.md/help/aliases
- [sync] Obsidian, « Sync your notes across devices » : https://obsidian.md/help/sync-notes
- [publish] Obsidian, « Introduction to Obsidian Publish » : https://obsidian.md/help/publish
- [publish-ui] Obsidian, « Customize your site » : https://obsidian.md/help/publish/customize
- [pricing] Obsidian, tarifs : https://obsidian.md/pricing
- [obsidian-git] Obsidian Git, README : https://github.com/Vinzent03/obsidian-git
- [livesync] Self-hosted LiveSync, README : https://github.com/vrtmrz/obsidian-livesync
- [workingcopy] Working Copy : https://workingcopy.app/
- [quartz] Quartz : https://quartz.jzhao.xyz/
- [quartz-graph] Quartz, « Graph View » : https://quartz.jzhao.xyz/features/graph-view
- [quartz-hosting] Quartz, « Hosting » : https://quartz.jzhao.xyz/hosting
- [vscode] VS Code, « Markdown » : https://code.visualstudio.com/docs/languages/markdown
- [gh-mobile] GitHub Blog, « File editing on GitHub Mobile keeps leveling up » (mars 2023) : https://github.blog/news-insights/product-news/file-editing-on-github-mobile-keeps-leveling-up/
- [pages] GitHub Docs, disponibilité de Pages : https://github.com/github/docs/blob/main/data/reusables/gated-features/pages.md
- [pages-src] GitHub Docs, sources de publication : https://github.com/github/docs/blob/main/data/reusables/pages/pages-about-publishing-source.md
