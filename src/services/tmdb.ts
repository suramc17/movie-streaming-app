import { MediaItem } from "@/data/mockData";

const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

const formatMediaItem = (item: any): MediaItem => {
  let officialTrailer = null;
  if (item.videos?.results) {
    officialTrailer = item.videos.results.find((video: any) => video.site === 'YouTube' && video.type === 'Trailer');
    if (!officialTrailer) {
      officialTrailer = item.videos.results.find((video: any) => video.site === 'YouTube' && video.type === 'Teaser');
    }
    if (!officialTrailer) {
      officialTrailer = item.videos.results.find((video: any) => video.site === 'YouTube');
    }
  }

  return {
    id: item.id.toString(),
    title: item.title || item.name,
    overview: item.overview,
    posterPath: item.poster_path ? `${IMAGE_BASE_URL}w500${item.poster_path}` : '/poster-placeholder.svg',
    backdropPath: item.backdrop_path ? `${IMAGE_BASE_URL}original${item.backdrop_path}` : '/backdrop-placeholder.svg',
    releaseYear: (item.release_date || item.first_air_date)?.substring(0, 4) || 'N/A',
    rating: item.adult ? '18+' : 'PG-13',
    duration: item.runtime ? `${Math.floor(item.runtime / 60)}h ${item.runtime % 60}m` : undefined,
    seasons: item.number_of_seasons,
    category: item.media_type === 'movie' || item.title ? 'movie' : 'tv',
    genres: item.genres?.map((g: any) => g.name) || [],
    cast: item.credits?.cast.slice(0, 6).map((c: any) => ({
      name: c.name,
      character: c.character,
      profilePath: c.profile_path ? `${IMAGE_BASE_URL}w185${c.profile_path}` : '/poster-placeholder.svg',
    })) || [],
    similar: item.recommendations?.results.map((r: any) => ({
      id: r.id.toString(),
      title: r.title || r.name,
      posterPath: r.poster_path ? `${IMAGE_BASE_URL}w500${r.poster_path}` : '/poster-placeholder.svg',
      category: r.media_type === 'movie' || r.title ? 'movie' : 'tv',
    })) || [],
    trailerKey: officialTrailer?.key,
  };
};

const fetchFromTMDB = async (endpoint: string, params: string = ''): Promise<any> => {
  try {
    const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&${params}`;
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to fetch from endpoint: ${endpoint}`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const fetchMediaDetails = async (id: string, category: 'movie' | 'tv'): Promise<MediaItem | null> => {
  const details = await fetchFromTMDB(`/${category}/${id}`, 'append_to_response=credits,recommendations,videos');
  return details ? formatMediaItem(details) : null;
};

export const fetchTrending = async (): Promise<MediaItem[]> => {
    const data = await fetchFromTMDB('/trending/all/week');
    return data?.results.map(formatMediaItem) || [];
};
export const fetchPopularMovies = async (): Promise<MediaItem[]> => {
    const data = await fetchFromTMDB('/movie/popular');
    return data?.results.map(formatMediaItem) || [];
};
export const fetchTopRatedShows = async (): Promise<MediaItem[]> => {
    const data = await fetchFromTMDB('/tv/top_rated');
    return data?.results.map(formatMediaItem) || [];
};
export const fetchUpcomingMovies = async (): Promise<MediaItem[]> => {
    const data = await fetchFromTMDB('/movie/upcoming');
    return data?.results.map(formatMediaItem) || [];
};

// --- NEW FUNCTION FOR SEARCHING ---
export const searchMedia = async (query: string, filter: 'all' | 'movie' | 'tv'): Promise<MediaItem[]> => {
    let endpoint = '';
    // Determine the correct TMDB endpoint based on the filter
    switch (filter) {
        case 'movie':
            endpoint = '/search/movie';
            break;
        case 'tv':
            endpoint = '/search/tv';
            break;
        case 'all':
        default:
            endpoint = '/search/multi'; // 'multi' searches both movies and shows
            break;
    }

    // `encodeURIComponent` is important to safely handle spaces and symbols in the query
    const data = await fetchFromTMDB(endpoint, `query=${encodeURIComponent(query)}`);
    // Filter out people from search results as our app doesn't handle them
    const mediaResults = data?.results.filter((item: any) => item.media_type !== 'person' && item.poster_path);
    return mediaResults?.map(formatMediaItem) || [];
};