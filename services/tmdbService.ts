import { TmdbMovieSearchResult } from '../types';

// It is best practice to load secrets from environment variables.
const API_KEY = process.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export const searchMovies = async (query: string): Promise<TmdbMovieSearchResult[]> => {
  if (!query) {
    return [];
  }
  if (!API_KEY) {
    console.error("TMDb API Key is missing. Please add VITE_TMDB_API_KEY to your environment variables.");
    return [];
  }
  try {
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`);
    if (!response.ok) {
      throw new Error('Failed to fetch movies from TMDb.');
    }
    const data = await response.json();
    return data.results.filter((movie: TmdbMovieSearchResult) => movie.poster_path);
  } catch (error) {
    console.error("TMDb API Error:", error);
    return [];
  }
};

export const getImageUrl = (path: string, size: 'w500' | 'original' = 'w500') => {
    return path ? `https://image.tmdb.org/t/p/${size}${path}` : 'https://picsum.photos/500/750';
}
