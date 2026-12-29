/**
 * The pictures that come with the templates. They are open access works of the National Gallery of Art in
 * Washington (https://www.nga.gov/artworks/<source>), and each artist died more than 80 years ago, which is the
 * term in Spain.
 */
export interface Artwork {
  readonly title: string
  readonly artist: string
  readonly year: string
  /** The number of the work at the National Gallery of Art. */
  readonly source: number
}

export const artworks = {
  "clouds-campagna": {
    title: "Study of Clouds over the Roman Campagna",
    artist: "Pierre-Henri de Valenciennes",
    year: "c. 1782/1785",
    source: 98872,
  },
  "sun-campagna": {
    title: "Sun Breaking through Clouds above the Roman Campagna",
    artist: "Johann Jakob Frey",
    year: "1844 or after",
    source: 143550,
  },
  "salt-kettle": { title: "Salt Kettle, Bermuda", artist: "Winslow Homer", year: "1899", source: 55590 },
  venice: { title: "Venice", artist: "Henri Edmond Cross", year: "c. 1903", source: 52288 },
  "bridge-argenteuil": { title: "The Bridge at Argenteuil", artist: "Claude Monet", year: "1874", source: 61374 },
  "orchard-louveciennes": {
    title: "Orchard in Bloom, Louveciennes",
    artist: "Camille Pissarro",
    year: "1872",
    source: 52195,
  },
  "garden-vetheuil": { title: "The Artist’s Garden at Vétheuil", artist: "Claude Monet", year: "1881", source: 52189 },
  "garden-eragny": { title: "The Artist’s Garden at Eragny", artist: "Camille Pissarro", year: "1898", source: 52198 },
  "flowers-vase": { title: "Flowers in a Vase", artist: "Odilon Redon", year: "c. 1910", source: 52200 },
  "picking-flowers": { title: "Picking Flowers", artist: "Auguste Renoir", year: "1875", source: 52205 },
  "boats-le-havre": {
    title: "Ships and Sailing Boats Leaving Le Havre",
    artist: "Eugène Boudin",
    year: "1887",
    source: 61357,
  },
  "woman-parasol": { title: "Woman with a Parasol", artist: "Claude Monet", year: "1875", source: 61379 },
  "by-the-sea": {
    title: "Two Women Chatting by the Sea, St. Thomas",
    artist: "Camille Pissarro",
    year: "1856",
    source: 66428,
  },
  "garden-argenteuil": {
    title: "The Artist’s Garden in Argenteuil",
    artist: "Claude Monet",
    year: "1873",
    source: 72138,
  },
  "japanese-footbridge": { title: "The Japanese Footbridge", artist: "Claude Monet", year: "1899", source: 74796 },
  "unfurled-waves": {
    title: "Unfurled Waves, Flood of September 1901",
    artist: "Auguste Lepère",
    year: "1901",
    source: 37018,
  },
  "ships-coastline": {
    title: "Two Three-Master Ships off a Coastline",
    artist: "attributed to workshop of Willem Jansz. Blaeu",
    year: "after 1600",
    source: 37107,
  },
  "mountain-hut": {
    title: "Mountains with a Mountain Hut",
    artist: "Ernst Ludwig Kirchner",
    year: "1921",
    source: 73585,
  },
  "red-cherries": { title: "Red Cherries", artist: "Robert Spear Dunning", year: "1866", source: 214115 },
  lemons: { title: "Lemons", artist: "George Henry Hall", year: "1884", source: 214122 },
  "two-pears": { title: "Two McLaughlin Pears", artist: "Anna Eliza Hardy", year: "n.d.", source: 214123 },
  "at-the-concert": { title: "At the Concert", artist: "Henri de Toulouse-Lautrec", year: "1896", source: 33907 },
  "theatre-libre": {
    title: "The Hairdresser, programme for the Théâtre-Libre",
    artist: "Henri de Toulouse-Lautrec",
    year: "1893",
    source: 42052,
  },
  park: { title: "Park", artist: "Paul Klee", year: "1920", source: 37121 },
  "political-drama": { title: "Political Drama", artist: "Robert Delaunay", year: "1914", source: 52397 },
  wendingen: { title: "Wendingen", artist: "El Lissitzky", year: "1921 (published 1923)", source: 93943 },
  "tree-architecture": { title: "Tree and Architecture – Rhythms", artist: "Paul Klee", year: "1920", source: 130844 },
  "composition-figures": { title: "Composition with Figures", artist: "Paul Klee", year: "1915", source: 164935 },
  "van-gogh": { title: "Self-Portrait", artist: "Vincent van Gogh", year: "1889", source: 106382 },
  "portrait-lady": { title: "Portrait of a Lady", artist: "Edouard Manet", year: "c. 1879", source: 42284 },
} as const satisfies Record<string, Artwork>

export type ArtworkId = keyof typeof artworks
export type ArtRef = `art/${ArtworkId}`
export const artworkIds = Object.keys(artworks) as ArtworkId[]
