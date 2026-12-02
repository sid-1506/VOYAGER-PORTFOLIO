/**
 * Image credits. One entry per image file the site serves from public/images/.
 * Originals are kept (not deployed) in /_sources.
 *
 * NASA and JPL imagery is used factually and decoratively. It must never suggest
 * that NASA, JPL or Caltech endorse Voyager, and no NASA or JPL logo is used.
 * Terms checked on 3 December 2026:
 *  - NASA media usage guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/
 *  - JPL image use policy: https://www.jpl.nasa.gov/jpl-image-use-policy/
 */

export type Credit = {
  /** Path under /public. */
  file: string;
  title: string;
  /** Page the image was downloaded from. */
  source: string;
  credit: string;
  licence: string;
};

const NASA_PD = "NASA media usage guidelines (not copyrighted in the US; no endorsement implied)";
const JPL_POLICY = "JPL image use policy (any purpose, with credit; no endorsement implied)";
const UNSPLASH = "Unsplash License (free for commercial use, no attribution required)";

export const credits: Credit[] = [
  /* ---------- Space set (public/images/space) ---------- */
  {
    file: "/images/space/voyager-spacecraft.jpg",
    title: "Voyager 1 Entering Interstellar Space (artist’s concept), PIA17462",
    source: "https://images.nasa.gov/details/PIA17462",
    credit: "NASA/JPL-Caltech",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/golden-record-cover.jpg",
    title: "The Golden Record cover",
    source: "https://science.nasa.gov/mission/voyager/golden-record-cover/",
    credit: "NASA/JPL-Caltech",
    licence: NASA_PD,
  },
  {
    file: "/images/space/pale-blue-dot.jpg",
    title: "Pale Blue Dot Revisited, PIA23645",
    source: "https://images.nasa.gov/details/PIA23645",
    credit: "NASA/JPL-Caltech",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/jupiter.jpg",
    title: "Jupiter and Three Galilean Satellites (Voyager 1), PIA00358",
    source: "https://images.nasa.gov/details/PIA00358",
    credit: "NASA/JPL",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/saturn.jpg",
    title: "Saturn Taken from Voyager 2, PIA01364",
    source: "https://images.nasa.gov/details/PIA01364",
    credit: "NASA/JPL",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/neptune-triton.jpg",
    title: "Crescents of Neptune and Triton (Voyager 2), PIA02215",
    source: "https://images.nasa.gov/details/PIA02215",
    credit: "NASA/JPL",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/uranus.jpg",
    title: "Uranus as seen by NASA’s Voyager 2, PIA18182",
    source: "https://images.nasa.gov/details/PIA18182",
    credit: "NASA/JPL-Caltech",
    licence: JPL_POLICY,
  },
  {
    file: "/images/space/milky-way.jpg",
    title: "Creative Photography – Night Sky, KSC-20191031-PH-GEB01_0003",
    source: "https://images.nasa.gov/details/KSC-20191031-PH-GEB01_0003",
    credit: "NASA/Glenn Benson",
    licence: NASA_PD,
  },
  {
    file: "/images/space/earth-twilight.jpg",
    title: "An orbital twilight reveals Earth’s horizon, iss073e0035649",
    source: "https://images.nasa.gov/details/iss073e0035649",
    credit: "NASA",
    licence: NASA_PD,
  },
  {
    file: "/images/space/earth-horizon.jpg",
    title: "An atmospheric glow blankets Earth’s horizon, iss072e724819",
    source: "https://images.nasa.gov/details/iss072e724819",
    credit: "NASA",
    licence: NASA_PD,
  },

  /* ---------- Tech set (public/images/tech), the footer wordmark fill ---------- */
  {
    file: "/images/tech/ceragres.jpg",
    title: "Ceragres website (our work)",
    source: "https://www.ceragres.ca/",
    credit: "Voyager",
    licence: "Our own screenshot",
  },
  {
    file: "/images/tech/internest-realty.jpg",
    title: "Internest Realty website (our work)",
    source: "https://internestrealty.com/en/",
    credit: "Voyager",
    licence: "Our own screenshot",
  },
  {
    file: "/images/tech/golden-record.jpg",
    title: "The Golden Record cover (16:9 crop)",
    source: "https://science.nasa.gov/mission/voyager/golden-record-cover/",
    credit: "NASA/JPL-Caltech",
    licence: NASA_PD,
  },
  {
    file: "/images/tech/circuit-board.jpg",
    title: "A close-up shot of a circuit board",
    source: "https://unsplash.com/photos/a-close-up-shot-of-a-circuit-board-ma3ypTuD88Y",
    credit: "Sven Alleblas on Unsplash",
    licence: UNSPLASH,
  },
];

/** The one-line credit shown in the footer. */
export const creditLine = "Space imagery: NASA/JPL-Caltech. Circuit board photo: Sven Alleblas on Unsplash.";
