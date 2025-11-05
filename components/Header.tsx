
import React from 'react';
import { Film } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const Header: React.FC = () => {
  return (
    <header className="bg-dark sticky top-0 z-50 border-b border-gray-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center space-x-2">
            <Film className="h-8 w-8 text-gold" />
            <span className="text-xl font-bold tracking-wider text-gray-primary">DECIDE</span>
          </NavLink>
          {/* Add navigation or user profile button here if needed */}
        </div>
      </div>
    </header>
  );
};
