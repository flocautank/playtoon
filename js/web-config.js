// Réglages du SITE seulement (jamais lus par les applis mobiles ni PC : elles n'importent pas ce fichier).
// Décision « versions web gratuites » (apps/PRICING.md) : UNE ligne à changer.
export const WEB_CONFIG = {
  // false = comportement actuel : les trois jeux sont complets et gratuits sur le site.
  // true  = option recommandée : sur le site, Synth Horde devient une démo limitée au premier monde (la Grille) ;
  //         le portail du premier monde termine la partie sur un message « jeu complet ». Block Quarry et Nova Foundry ne changent pas.
  synthHordeDemo: false,
  // Lien du bouton « Get the full game » (page Steam ou Google Play de Synth Horde). À FOURNIR : tant qu'il est vide, la démo
  // affiche le message sans bouton. Mettre une adresse complète (https://…) une fois la page de la boutique publiée.
  fullGameUrl: '',
};
