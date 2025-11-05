
import React from 'react';
import { LucideProps } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: React.ReactNode;
  Icon?: React.ComponentType<LucideProps>;
  iconPlacement?: 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  children, 
  Icon, 
  iconPlacement = 'left',
  className = '', 
  ...props 
}) => {
  const baseClasses = 'flex items-center justify-center font-semibold rounded-xl transition-transform duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-gold focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantClasses = {
    primary: 'bg-gold text-dark h-14 px-8 text-base font-bold shadow-gold hover:scale-105 active:scale-98',
    secondary: 'bg-gray-card text-gold border-2 border-gold h-12 px-6 text-base font-medium hover:bg-gray-hover active:scale-98',
    ghost: 'bg-transparent text-gray-primary h-11 px-4 text-sm font-medium hover:bg-gray-card',
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {Icon && iconPlacement === 'left' && <Icon className="mr-2 h-5 w-5" />}
      {children}
      {Icon && iconPlacement === 'right' && <Icon className="ml-2 h-5 w-5" />}
    </button>
  );
};
