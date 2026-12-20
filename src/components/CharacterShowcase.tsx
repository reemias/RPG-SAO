import anaoArcher from "../img/anaoarqueiro.jpg";
import anaoBlacksmith from "../img/anaoferreiro.jpg";
import anaoMage from "../img/anaomago.jpg";
import anaoWarrior from "../img/anaoquerreiro.jpg";
import ghost from "../img/fantasma.jpg";
import ghostAngel from "../img/fantasmaanjo.jpg";
import goblinArcher from "../img/goblinarqueiro.jpg";
import goblinMage from "../img/goblinmago.jpg";
import goblinWarrior from "../img/goblinguerreiro.jpg";
import gnome from "../img/ginomo.jpg";
import humanArcher from "../img/humanoarqueiro.jpg";
import humanMage from "../img/humanomago.jpg";
import humanPaladin from "../img/humanopaladino.jpg";
import humanWarrior from "../img/humanoguerreiro.jpg";
import ThreeScene from "./ThreeScene";
import style from "./CharacterShowcase.module.css";

interface CharacterShowcaseProps {
  race: string;
  characterClass: string;
}

interface CharacterArtwork {
  src: string;
  alt: string;
}

interface ArtworkMatch {
  artwork: CharacterArtwork;
  exactClassMatch: boolean;
}

const artworkByCombination: Record<string, CharacterArtwork> = {
  "humano:paladino": {
    src: humanPaladin,
    alt: "Humano paladino com armadura branca e dourada",
  },
  "humano:mago": {
    src: humanMage,
    alt: "Humano mago com manto e cajado",
  },
  "humano:guerreiro": {
    src: humanWarrior,
    alt: "Humano guerreiro com espada e armadura",
  },
  "humano:arqueiro": {
    src: humanArcher,
    alt: "Humano arqueiro com arco e capa azul",
  },
  "goblin:mago": {
    src: goblinMage,
    alt: "Goblin mago com cajado",
  },
  "goblin:guerreiro": {
    src: goblinWarrior,
    alt: "Goblin guerreiro com armadura e machados",
  },
  "goblin:arqueiro": {
    src: goblinArcher,
    alt: "Goblin arqueiro com capuz e arco",
  },
  "anao:guerreiro": {
    src: anaoWarrior,
    alt: "Anão guerreiro com armadura, barba e martelo",
  },
  "anao:mago": {
    src: anaoMage,
    alt: "Anão mago de barba branca, manto e cajado",
  },
  "anao:ferreiro": {
    src: anaoBlacksmith,
    alt: "Anão ferreiro com martelo na forja",
  },
  "anao:arqueiro": {
    src: anaoArcher,
    alt: "Anão arqueiro com arco, capa e aljava",
  },
  "gnomo:": {
    src: gnome,
    alt: "Gnomo de floresta com chapéu pontudo",
  },
  "fantasma:": {
    src: ghost,
    alt: "Fantasma espectral azul",
  },
  "fantasmaanjo:": {
    src: ghostAngel,
    alt: "Anjo espectral luminoso",
  },
};

const fallbackArtworkByRace: Record<string, CharacterArtwork> = {
  humano: artworkByCombination["humano:guerreiro"]!,
  goblin: artworkByCombination["goblin:guerreiro"]!,
  anao: artworkByCombination["anao:guerreiro"]!,
  duende: artworkByCombination["gnomo:"]!,
  gnomo: artworkByCombination["gnomo:"]!,
  anjo: artworkByCombination["fantasmaanjo:"]!,
  fantasma: artworkByCombination["fantasma:"]!,
};

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findArtwork(race: string, characterClass: string): ArtworkMatch | null {
  const normalizedRace = normalize(race);
  const normalizedClass = normalize(characterClass);
  const exactMatch = artworkByCombination[`${normalizedRace}:${normalizedClass}`];
  if (exactMatch) {
    return { artwork: exactMatch, exactClassMatch: true };
  }

  const raceFallback = fallbackArtworkByRace[normalizedRace];
  return raceFallback ? { artwork: raceFallback, exactClassMatch: false } : null;
}

export default function CharacterShowcase({
  race,
  characterClass,
}: CharacterShowcaseProps) {
  const artworkMatch = findArtwork(race, characterClass);

  return (
    <div className={style.showcase}>
      <div className={style.model}>
        <ThreeScene kind="character" race={race} characterClass={characterClass} />
        <span>MODELO 3D</span>
      </div>
      {artworkMatch ? (
        <figure className={style.reference}>
          <img
            src={artworkMatch.artwork.src}
            alt={artworkMatch.artwork.alt}
          />
          <figcaption>
            {artworkMatch.exactClassMatch
              ? "REFERÊNCIA DA RAÇA E CLASSE"
              : "REFERÊNCIA DA RAÇA"}
          </figcaption>
        </figure>
      ) : (
        <div className={style.noReference}>
          <span>REFERÊNCIA VISUAL</span>
          <p>Imagem ainda não disponível para esta raça.</p>
        </div>
      )}
    </div>
  );
}
