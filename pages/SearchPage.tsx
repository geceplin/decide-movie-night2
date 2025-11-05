import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, PlusCircle, CheckCircle } from 'lucide-react';
import { searchMovies, getImageUrl } from '../services/tmdbService';
import { addMovieToGroup } from '../services/firestoreService';
import { TmdbMovieSearchResult } from '../types';

const SearchResultCard: React.FC<{ 
    movie: TmdbMovieSearchResult; 
    onAdd: (movie: TmdbMovieSearchResult) => void;
    isAdded: boolean;
}> = ({ movie, onAdd, isAdded }) => (
    <div className="bg-gray-card rounded-lg overflow-hidden flex items-center space-x-4 p-3 shadow-md">
        <img src={getImageUrl(movie.poster_path, 'w500')} alt={movie.title} className="w-16 h-24 object-cover rounded" />
        <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-primary truncate" title={movie.title}>{movie.title}</h3>
            <p className="text-sm text-gray-caption">{movie.release_date?.substring(0, 4)}</p>
        </div>
        <button 
            onClick={() => onAdd(movie)} 
            disabled={isAdded}
            className="p-3 transition-colors rounded-full disabled:opacity-50"
        >
            {isAdded ? (
                 <CheckCircle size={28} className="text-green" />
            ) : (
                 <PlusCircle size={28} className="text-gold hover:text-green" />
            )}
        </button>
    </div>
);

export const SearchPage: React.FC = () => {
    const { groupId } = useParams<{ groupId: string }>();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<TmdbMovieSearchResult[]>([]);
    const [addedMovies, setAddedMovies] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = useCallback(async (searchQuery: string) => {
        if (searchQuery.length < 2) {
            setResults([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const movies = await searchMovies(searchQuery);
            setResults(movies);
        } catch (err) {
            setError("Couldn't fetch movies right now. Try again in a moment?");
        } finally {
            setLoading(false);
        }
    }, []);
    
    const handleAddMovie = async (movie: TmdbMovieSearchResult) => {
        if (!groupId) {
            alert("No group selected!");
            navigate('/');
            return;
        }
        try {
            await addMovieToGroup(groupId, movie);
            setAddedMovies(prev => new Set(prev).add(movie.id));
        } catch(error) {
            alert((error as Error).message);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold text-gray-primary mb-6">Find a Movie</h1>
            <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-secondary" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value)
                        handleSearch(e.target.value)
                    }}
                    placeholder="Search for any movie to add..."
                    className="w-full bg-gray-card border-2 border-gray-border rounded-xl h-14 pl-12 pr-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold"
                />
            </div>
            
            {loading && <p className="text-center text-gray-secondary">Searching...</p>}
            {error && <p className="text-center text-red">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map(movie => (
                    <SearchResultCard 
                        key={movie.id} 
                        movie={movie} 
                        onAdd={handleAddMovie}
                        isAdded={addedMovies.has(movie.id)}
                    />
                ))}
            </div>
        </div>
    );
};