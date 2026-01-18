import React from 'react';
import { ThemeColors, ThemeName } from '../types';
import { THEMES } from '../constants';
import { LucideIcon } from 'lucide-react';

interface ThemeWrapperProps {
  themeName: ThemeName;
  children: React.ReactNode;
}

export const ThemeWrapper: React.FC<ThemeWrapperProps> = ({ themeName, children }) => {
  const theme = THEMES[themeName];
  return (
    <div className={`min-h-screen ${theme.bgLight} transition-colors duration-500 font-sans text-gray-800`}>
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  theme: ThemeName;
  icon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  theme: themeName, 
  className = '', 
  icon: Icon,
  children, 
  fullWidth,
  ...props 
}) => {
  const theme = THEMES[themeName];
  
  let baseStyles = "inline-flex items-center justify-center px-4 py-2 rounded-xl transition-all duration-200 font-medium focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";
  let variantStyles = "";

  switch (variant) {
    case 'primary':
      variantStyles = `${theme.primary} text-white hover:opacity-90 shadow-lg shadow-${themeName}-500/20 border border-transparent`;
      break;
    case 'secondary':
      variantStyles = `${theme.secondary} ${theme.text} hover:opacity-80 border border-transparent`;
      break;
    case 'outline':
      variantStyles = `bg-transparent border ${theme.border} ${theme.text} hover:${theme.bgLight}`;
      break;
    case 'ghost':
      variantStyles = `bg-transparent text-gray-500 hover:text-gray-900 hover:bg-black/5`;
      break;
  }

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button className={`${baseStyles} ${variantStyles} ${widthStyle} ${className}`} {...props}>
      {Icon && <Icon size={18} className="mr-2" />}
      {children}
    </button>
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);
