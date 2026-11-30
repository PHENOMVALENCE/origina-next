/** Institutional photography registry — alt text and captions for consistent reuse. */

export const founderImages = {
  portraitClinical: {
    src: "/img/founder/founder-01.jpeg",
    alt: "Dr. Elizabeth Consoli in her clinical environment",
    caption: "Scientific direction · Dar es Salaam",
  },
  professionalEvent: {
    src: "/img/founder/founder-02.jpeg",
    alt: "Dr. Elizabeth Consoli at a professional event",
    caption: "Institutional presence",
  },
  recognition: {
    src: "/img/founder/founder-03.jpeg",
    alt: "Dr. Elizabeth Consoli receiving recognition from dermatology peers",
    caption: "Science · Community · Recognition",
  },
  community: {
    src: "/img/founder/founder-04.jpeg",
    alt: "Dr. Elizabeth Consoli sharing a community event moment",
    caption: "Presence · Community",
  },
  formulation: {
    src: "/img/founder/founder-05.jpeg",
    alt: "Dr. Elizabeth Consoli discussing skin-care formulation",
    caption: "Knowledge in practice",
  },
  exchange: {
    src: "/img/founder/founder-06.jpeg",
    alt: "Dr. Elizabeth Consoli exchanging ideas with a professional community",
    caption: "Ideas advance through exchange",
  },
  lifestyle: {
    src: "/img/founder/founder-07.jpeg",
    alt: "Dr. Elizabeth Consoli representing ORIGINA institutional science",
    caption: "Institutional science",
  },
  multidisciplinary: {
    src: "/img/founder/founder-08.jpeg",
    alt: "Dr. Elizabeth Consoli with a multidisciplinary professional community",
    caption: "Expertise grows through community",
  },
  conversation: {
    src: "/img/founder/founder-09.jpeg",
    alt: "Dr. Elizabeth Consoli in professional conversation",
    caption: "Begin with a conversation",
  },
} as const;

export const productImages = {
  pigmentCorrector: {
    src: "/img/products/bmelanox-01.jpeg",
    alt: "B-Melanox Night Intensive Pigment Corrector product",
    caption: "B-Melanox · Platform expression",
  },
  lifestyleOne: {
    src: "/img/products/bmelanox-03.jpeg",
    alt: "Personal-care product in an active lifestyle setting",
    caption: "Formulation in context",
  },
  lifestyleTwo: {
    src: "/img/products/bmelanox-04.jpeg",
    alt: "B-Melanox product detail photograph",
    caption: "Product dossier",
  },
  detail: {
    src: "/img/products/bmelanox-06.jpeg",
    alt: "B-Melanox formulation detail",
    caption: "Pigmentation science",
  },
  portable: {
    src: "/img/products/bmelanox-09.jpeg",
    alt: "Portable personal-care product presentation",
    caption: "Designed for daily use",
  },
} as const;

export type ImageAsset = { src: string; alt: string; caption?: string };

/**
 * Division photography.
 *
 * A division appears here only when ORIGINA holds a photograph of *that
 * division's own subject*. B-Melanox is currently the only one that does.
 *
 * Six entries were removed because they presented founder portraits and
 * generic product shots as division imagery:
 *
 *   labs         -> "receiving recognition from dermatology peers"
 *   bettyworld   -> "discussing skin-care formulation"
 *   bvalence     -> "in her clinical environment"
 *   novia        -> "representing ORIGINA institutional science"
 *   skin-safari  -> "sharing a community event moment"
 *   divine       -> "personal-care product in an active lifestyle setting"
 *
 * The alt text was accurate; the subject was wrong. A photograph of the
 * founder is not a picture of a division, and DIVINE (planned) and BValence
 * (research) are not yet operational — product imagery on either would imply a
 * commercial product that does not exist.
 *
 * `DivisionCard` renders a typographic plate for divisions absent from this
 * map, so the grid stays deliberate rather than looking broken. Add an entry
 * back only when that division's own photography exists; the shortfall is
 * tracked in `docs/client-photography-requirements.md`.
 */
export const divisionImages: Record<string, ImageAsset> = {
  "b-melanox": productImages.pigmentCorrector,
};
