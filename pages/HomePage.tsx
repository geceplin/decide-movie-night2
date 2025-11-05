import React, { useState, useEffect } from 'react';
import { Plus, LogIn } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Group } from '../types';
import { createGroup, joinGroup, streamUserGroups } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config';

const GroupCard: React.FC<{ group: Group }> = ({ group }) => (
    <Link to={`/group/${group.id}`} className="block bg-gradient-to-br from-gray-card to-gray-hover p-6 rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-transform duration-300">
        <h2 className="text-2xl font-bold text-gray-primary truncate" title={group.name}>{group.name}</h2>
        <p className="text-gray-caption mt-2">ID: {group.id}</p>
    </Link>
);

export const HomePage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [groups, setGroups] = useState<Group[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);

    useEffect(() => {
        if (user) {
            const unsubscribe = streamUserGroups(setGroups);
            return () => unsubscribe();
        }
    }, [user]);

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/auth');
    }

    const CreateGroupModal = () => {
        const [name, setName] = useState('');
        const handleCreate = async (e: React.FormEvent) => {
            e.preventDefault();
            if (name.trim()) {
                const newGroupId = await createGroup(name.trim());
                setShowCreateModal(false);
                navigate(`/group/${newGroupId}`);
            }
        };
        return (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                <div className="bg-gray-card rounded-2xl p-8 max-w-sm w-full">
                    <h2 className="text-2xl font-bold mb-4 text-gold">Create a New Crew</h2>
                    <form onSubmit={handleCreate}>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Crew Name (e.g., Weekend Warriors)"
                            className="w-full bg-dark border-2 border-gray-border rounded-xl h-12 px-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold mb-4"
                        />
                        <div className="flex justify-end space-x-4">
                            <Button type="button" variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                            <Button type="submit">Create</Button>
                        </div>
                    </form>
                </div>
            </div>
        )
    };
    
    const JoinGroupModal = () => {
        const [code, setCode] = useState('');
        const handleJoin = async (e: React.FormEvent) => {
            e.preventDefault();
            if (code.trim()) {
                try {
                    await joinGroup(code.trim().toUpperCase());
                    setShowJoinModal(false);
                    navigate(`/group/${code.trim().toUpperCase()}`);
                } catch (error) {
                    alert((error as Error).message);
                }
            }
        };
        return (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                <div className="bg-gray-card rounded-2xl p-8 max-w-sm w-full">
                    <h2 className="text-2xl font-bold mb-4 text-gold">Join a Crew</h2>
                    <form onSubmit={handleJoin}>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="Enter 6-digit group code"
                            className="w-full bg-dark border-2 border-gray-border rounded-xl h-12 px-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold mb-4"
                        />
                        <div className="flex justify-end space-x-4">
                            <Button type="button" variant="ghost" onClick={() => setShowJoinModal(false)}>Cancel</Button>
                            <Button type="submit">Join</Button>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            {showCreateModal && <CreateGroupModal />}
            {showJoinModal && <JoinGroupModal />}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-primary">Your Movie Crews</h1>
                <div className="flex items-center space-x-2">
                     <p className="text-gray-secondary hidden sm:block">{user?.email}</p>
                    <button onClick={handleLogout} className="text-gray-secondary hover:text-gold p-2">
                        <LogIn className="transform -scale-x-100" />
                    </button>
                </div>
            </div>
            
             <div className="flex space-x-4 mb-8">
                <Button variant="primary" Icon={Plus} onClick={() => setShowCreateModal(true)}>Create Crew</Button>
                <Button variant="secondary" Icon={LogIn} onClick={() => setShowJoinModal(true)}>Join Crew</Button>
            </div>

            {groups.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups.map(group => <GroupCard key={group.id} group={group} />)}
                </div>
            ) : (
                <div className="text-center py-16 px-6 bg-gray-card rounded-2xl">
                    <h2 className="text-2xl font-semibold mb-4">Start your first movie crew!</h2>
                    <p className="text-gray-body mb-6">Create a group to start adding movies, or join a friend's group with their code.</p>
                </div>
            )}
        </div>
    );
};
