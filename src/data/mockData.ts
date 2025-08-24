// This is the blueprint for our MediaItem.
// We are ensuring the `trailerKey` property is officially on the blueprint.
export type MediaItem = {
  id: string;
  title: string;
  overview: string;
  posterPath: string;
  backdropPath: string;
  releaseYear: string;
  rating: string;
  duration?: string;
  episodes?: number;
  seasons?: number;
  category: "movie" | "tv";
  genres: string[];
  cast: {
    name: string;
    character: string;
    profilePath: string;
  }[];
  similar: {
    id: string;
    title: string;
    posterPath: string;
    category: "movie" | "tv";
  }[];

  trailerKey?: string;
};

// The rest of your mock data can stay below this line for reference.
// It is not used by the live pages anymore but doesn't hurt to keep.

/*export const movies: MediaItem[] = [
  {
    id: 'm1',
    title: 'Inception',
    overview: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    posterPath: '/images/inception_poster.jpg',
    backdropPath: '/images/inception_backdrop.jpg',
    releaseYear: '2010',
    rating: 'PG-13',
    duration: '2h 28m',
    category: 'movie',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    cast: [],
    similar: []
  },
  // ... rest of your mock movies
];

export const tvShows: MediaItem[] = [
    // ... rest of your mock tv shows
];

export const categories = [
    // ... rest of your mock categories
];

// ... rest of your mock functions*/
