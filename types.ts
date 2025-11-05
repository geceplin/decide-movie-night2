export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface Group {
  id: string;
  name: string;
  members: string[]; // array of user uids
  createdBy: string;
  createdAt: number;
}

export type VoteType = 'like' | 'dislike' | 'prioritize';

export interface Movie {
  tmdbId: number; // TMDb ID
  title: string;
  posterPath: string;
  releaseDate: string;
  addedBy: string; // user uid
  votes: { [userId: string]: VoteType }; // Map of userId to their vote
  status: 'pooled' | 'watched' | 'passed';
}

export interface WatchedMovie extends Movie {
  watchedOn: number;
  groupRating: number; // Average rating from group members
}

export interface TmdbMovieSearchResult {
  id: number;
  title:string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  overview: string;
}