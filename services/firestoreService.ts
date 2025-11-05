import { db, auth } from '../firebase/config';
import { 
  doc, 
  setDoc, 
  collection, 
  addDoc, 
  getDoc, 
  updateDoc,
  arrayUnion,
  serverTimestamp,
  onSnapshot,
  query,
  where,
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { Movie, TmdbMovieSearchResult, Group, VoteType } from '../types';

// Generate a random 6-character code
const generateGroupCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Create a new group
export const createGroup = async (name: string): Promise<string> => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const groupCode = generateGroupCode();
  const groupRef = doc(db, 'groups', groupCode);
  
  await setDoc(groupRef, {
    id: groupCode,
    name,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
    members: [user.uid]
  });
  
  // Add group to user's groups subcollection
  await setDoc(doc(db, `users/${user.uid}/groups`, groupCode), {
      groupId: groupCode,
      name: name,
      joinedAt: serverTimestamp()
  });

  return groupCode;
};

// Join an existing group
export const joinGroup = async (groupCode: string) => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const groupRef = doc(db, "groups", groupCode);
    const groupSnap = await getDoc(groupRef);

    if (!groupSnap.exists()) {
        throw new Error("Group not found!");
    }

    await updateDoc(groupRef, {
        members: arrayUnion(user.uid)
    });
    
    await setDoc(doc(db, `users/${user.uid}/groups`, groupCode), {
      groupId: groupCode,
      name: groupSnap.data().name,
      joinedAt: serverTimestamp()
    });
};


// Stream user's groups in real-time
export const streamUserGroups = (callback: (groups: Group[]) => void) => {
    const user = auth.currentUser;
    if (!user) return () => {};

    const q = query(collection(db, `users/${user.uid}/groups`));
    return onSnapshot(q, (querySnapshot) => {
        const groups: Group[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            groups.push({ id: data.groupId, name: data.name } as Group);
        });
        callback(groups);
    });
};

// Add a movie to a group's pool
export const addMovieToGroup = async (groupId: string, movie: TmdbMovieSearchResult) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const movieRef = doc(db, `groups/${groupId}/moviePool`, movie.id.toString());
  const movieSnap = await getDoc(movieRef);

  if(movieSnap.exists()) {
    throw new Error("This movie is already in the pool!");
  }

  const newMovie: Movie = {
    tmdbId: movie.id,
    title: movie.title,
    posterPath: movie.poster_path,
    releaseDate: movie.release_date,
    addedBy: user.uid,
    votes: {},
    status: 'pooled',
  };

  await setDoc(movieRef, newMovie);
};

// Stream a group's movie pool in real-time
export const streamMoviePool = (groupId: string, callback: (movies: Movie[]) => void) => {
  const q = query(collection(db, `groups/${groupId}/moviePool`));
  return onSnapshot(q, (querySnapshot) => {
    const movies: Movie[] = [];
    querySnapshot.forEach((doc) => {
      movies.push({ ...doc.data() } as Movie);
    });
    callback(movies);
  });
};

// Cast a vote on a movie
export const castVote = async (groupId: string, tmdbId: number, voteType: VoteType) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const movieRef = doc(db, `groups/${groupId}/moviePool`, tmdbId.toString());
  const movieSnap = await getDoc(movieRef);

  if (movieSnap.exists()) {
    const movieData = movieSnap.data() as Movie;
    const currentVote = movieData.votes[user.uid];
    
    const newVotes = { ...movieData.votes };
    if (currentVote === voteType) {
      delete newVotes[user.uid]; // Unvote if clicking the same vote again
    } else {
      newVotes[user.uid] = voteType;
    }

    await updateDoc(movieRef, { votes: newVotes });
  }
};

// Get a single group's details
export const getGroupDetails = async (groupId: string): Promise<Group | null> => {
    const groupRef = doc(db, "groups", groupId);
    const groupSnap = await getDoc(groupRef);
    if(groupSnap.exists()) {
        return groupSnap.data() as Group;
    }
    return null;
}
