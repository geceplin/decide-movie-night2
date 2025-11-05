
import { GoogleGenAI } from "@google/genai";
import { Movie } from "../types";

const formatMovieDataForPrompt = (movies: Movie[]): string => {
  if (movies.length === 0) {
    return "There are no movies in the list to choose from.";
  }

  return movies
    .map((movie) => {
      const likes = Object.values(movie.votes).filter((v) => v === "like").length;
      const dislikes = Object.values(movie.votes).filter((v) => v === "dislike").length;
      const prioritizes = Object.values(movie.votes).filter((v) => v === "prioritize").length;

      return `- Title: "${movie.title}" (Released: ${movie.releaseDate.substring(0,4)})
  - Votes: ${prioritizes} prioritize, ${likes} likes, ${dislikes} dislikes.`;
    })
    .join("\n");
};

export const getGeminiDecision = async (movies: Movie[]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const movieList = formatMovieDataForPrompt(movies);
    // FIX: Use systemInstruction for better prompt structure.
    const systemInstruction = `You are a fun, decisive movie night host named 'The Decider'. Your job is to pick the best movie for a group to watch tonight based on their votes.

Analyze the votes carefully. 'Prioritize' votes are the most important, followed by 'likes'. A movie with many 'dislikes' is a risky choice unless it also has overwhelming positive votes.

After making your choice, announce it in an exciting, cinematic way! Start with a fun, attention-grabbing headline. Then, reveal the winning movie title clearly. Finally, give a short, fun reason for your pick based on the votes. Be enthusiastic and build anticipation!`;
    const prompt = `Here is the list of movies and their votes:\n${movieList}`;


    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
        },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I seem to have stage fright! The connection to the decision-making matrix failed. Please try again in a moment.";
  }
};
