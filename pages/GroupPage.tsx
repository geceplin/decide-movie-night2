import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Clapperboard, History, Copy } from 'lucide-react';
import { Button } from '../components/Button';
import { MovieCard } from '../components/MovieCard';
import { ReelSpinnerIcon } from '../components/ReelSpinnerIcon';
import { Movie, VoteType, Group } from '../types';
import { streamMoviePool, castVote, getGroupDetails } from '../services/firestoreService';
import { getGeminiDecision } from '../services/geminiService';
import { GeminiDecisionModal } from '../components/GeminiDecisionModal';

type Tab = 'pool' | 'decide' | 'history';

export const GroupPage: React.FC = () => {
    const { groupId } = useParams<{ groupId: string }>();
    const navigate = useNavigate();
    const [group, setGroup] = useState<Group | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('pool');
    const [movies, setMovies] = useState<Movie[]>([]);
    const [isDeciding, setIsDeciding] = useState(false);
    const [decision, setDecision] = useState<string | null>(null);

    useEffect(() => {
        if (!groupId) {
            navigate('/');
            return;
        };
        
        getGroupDetails(groupId).then(setGroup);

        const unsubscribe = streamMoviePool(groupId, setMovies);
        return () => unsubscribe();
    }, [groupId, navigate]);

    const handleVote = async (tmdbId: number, voteType: VoteType) => {
        if (groupId) {
            await castVote(groupId, tmdbId, voteType);
        }
    };

    const handleDecide = async () => {
        setIsDeciding(true);
        setDecision(null);
        const result = await getGeminiDecision(movies);
        setDecision(result);
        setIsDeciding(false);
    };

    const handleCopyId = () => {
        if(groupId) {
            navigator.clipboard.writeText(groupId);
            alert(`Group ID "${groupId}" copied to clipboard!`);
        }
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'pool':
                return (
                    <>
                        <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold text-gray-primary">Movie Pool ({movies.length})</h2>
                            <Link to={`/search/${groupId}`}>
                                <Button variant="secondary" Icon={Plus}>Add Movie</Button>
                            </Link>
                        </div>
                        {movies.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                                {movies.map(movie => <MovieCard key={movie.tmdbId} movie={movie} onVote={handleVote} />)}
                            </div>
                        ) : (
                            <div className="text-center py-16 px-6 bg-gray-card rounded-2xl mt-8">
                                <h2 className="text-2xl font-semibold mb-4">Your reel is empty!</h2>
                                <p className="text-gray-body mb-6">Add some movies to get started 🍿</p>
                                <Link to={`/search/${groupId}`}>
                                    <Button Icon={Search}>Find Movies</Button>
                                </Link>
                            </div>
                        )}
                    </>
                );
            case 'decide':
                return (
                     <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-primary">Ready to end the debate?</h2>
                        <p className="text-gray-body mt-4 mb-8 text-lg">{movies.length} movies in the mix</p>
                        <Button variant="primary" onClick={handleDecide} disabled={isDeciding || movies.length === 0} className="h-20 px-12 text-2xl">
                            {isDeciding ? 'Thinking...' : 'Let Gemini Decide!'}
                        </Button>
                    </div>
                );
            case 'history':
                return (
                    <div className="text-center py-16">
                        <h2 className="text-2xl font-semibold mb-4">Watch History</h2>
                        <p className="text-gray-body">Movies you've watched together will appear here.</p>
                    </div>
                );
        }
    };
    
    const TabButton: React.FC<{tab: Tab, icon: React.ElementType, label: string}> = ({ tab, icon: Icon, label }) => (
        <button 
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 px-2 flex items-center justify-center space-x-2 rounded-t-lg transition-colors duration-200 ${activeTab === tab ? 'bg-gray-card text-gold' : 'text-gray-secondary hover:bg-gray-hover'}`}
        >
            <Icon className="h-5 w-5" />
            <span className="font-medium hidden sm:inline">{label}</span>
        </button>
    )

    return (
        <div className="container mx-auto p-4 md:p-8">
            <GeminiDecisionModal isLoading={isDeciding} decision={decision} onClose={() => setDecision(null)} />
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-gold">{group?.name || 'Loading...'}</h1>
                 <button onClick={handleCopyId} className="flex items-center space-x-2 text-gray-secondary hover:text-gold transition-colors mt-2">
                    <span>Group ID: {groupId}</span>
                    <Copy size={16} />
                </button>
            </div>
            
            <div className="border-b border-gray-border flex">
                <TabButton tab="pool" icon={Clapperboard} label="Movie Pool" />
                <TabButton tab="decide" icon={ReelSpinnerIcon} label="Decide!" />
                <TabButton tab="history" icon={History} label="History" />
            </div>

            <div className="py-8">
                {renderContent()}
            </div>
        </div>
    );
};