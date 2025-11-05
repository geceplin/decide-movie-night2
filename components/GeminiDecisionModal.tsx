import React from 'react';
import { X, Film } from 'lucide-react';

interface GeminiDecisionModalProps {
  isLoading: boolean;
  decision: string | null;
  onClose: () => void;
}

export const GeminiDecisionModal: React.FC<GeminiDecisionModalProps> = ({ isLoading, decision, onClose }) => {
  if (!isLoading && !decision) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-gradient-to-br from-gray-card to-gray-hover rounded-2xl p-6 md:p-8 max-w-2xl w-full text-center relative border-2 border-gold/50 shadow-2xl shadow-gold/20"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-secondary hover:text-gray-primary transition-colors">
          <X size={24} />
        </button>
        
        {isLoading && (
          <div>
            <h2 className="text-2xl font-bold text-gold mb-4">The Decider is thinking...</h2>
            <div className="flex justify-center items-center my-8">
              <Film className="h-16 w-16 text-gold animate-spin" />
            </div>
            <p className="text-gray-body">Analyzing votes and consulting the cinematic stars...</p>
          </div>
        )}

        {!isLoading && decision && (
          <div>
            <div className="prose prose-invert prose-lg max-w-none text-left" dangerouslySetInnerHTML={{ __html: decision.replace(/\n/g, '<br />') }} />
            <button
                onClick={onClose}
                className="mt-8 bg-gold text-dark font-bold py-3 px-8 rounded-lg hover:scale-105 transition-transform"
            >
                Let's Watch!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};