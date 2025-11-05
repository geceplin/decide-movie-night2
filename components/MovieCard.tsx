import React from 'react';
import { Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Movie, VoteType } from '../types';
import { getImageUrl } from '../services/tmdbService';
import { useAuth } from '../context/AuthContext';

interface MovieCardProps {
  movie: Movie;
  onVote: (tmdbId: number, voteType: VoteType) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onVote }) => {
  const { user } = useAuth();
  const userVote = user ? movie.votes[user.uid] : undefined;

  const getVoteCount = (voteType: VoteType) => {
    return Object.values(movie.votes).filter(v => v === voteType).length;
  }

  const baseButtonClass = "p-2 transition-colors rounded-full flex items-center space-x-1";
  const baseIconClass = "h-5 w-5 sm:h-6 sm:w-6";
  const inactiveClass = "text-gray-secondary hover:bg-opacity-20";
  const activeClass = {
    dislike: "text-red bg-red/10",
    like: "text-green bg-green/10",
    prioritize: "text-gold bg-gold/10"
  };

  return (
    <div className="bg-gray-card rounded-2xl shadow-lg overflow-hidden flex flex-col">
      <img 
        src={getImageUrl(movie.posterPath)} 
        alt={movie.title} 
        className="w-full h-auto object-cover aspect-[2/3]"
      />
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <h3 className="text-base sm:text-lg font-semibold text-gray-primary truncate flex-grow" title={movie.title}>{movie.title}</h3>
        <p className="text-sm text-gray-caption mt-1">{movie.releaseDate.substring(0, 4)}</p>
        <div className="flex justify-around items-center mt-4">
          <button onClick={() => onVote(movie.tmdbId, 'dislike')} className={`${baseButtonClass} ${userVote === 'dislike' ? activeClass.dislike : `${inactiveClass} hover:bg-red`}`}>
            <ThumbsDown className={baseIconClass} />
            <span className="font-bold text-sm">{getVoteCount('dislike')}</span>
          </button>
          <button onClick={() => onVote(movie.tmdbId, 'like')} className={`${baseButtonClass} ${userVote === 'like' ? activeClass.like : `${inactiveClass} hover:bg-green`}`}>
            <ThumbsUp className={baseIconClass} />
             <span className="font-bold text-sm">{getVoteCount('like')}</span>
          </button>
          <button onClick={() => onVote(movie.tmdbId, 'prioritize')} className={`${baseButtonClass} ${userVote === 'prioritize' ? activeClass.prioritize : `${inactiveClass} hover:bg-gold`}`}>
            <Star className={`${baseIconClass} ${userVote === 'prioritize' ? 'fill-current' : ''}`} />
             <span className="font-bold text-sm">{getVoteCount('prioritize')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
