import React from 'react';
import * as Icons from 'lucide-react';

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const LucideIcon: React.FC<LucideIconProps> = ({ name, className = '', size = 24 }) => {
  // Cast Icons to record of React elements
  const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string; size?: number }>>)[name];
  
  if (!IconComponent) {
    // Return a fallback icon (Sparkles) if name doesn't exist
    return <Icons.Sparkles className={className} size={size} />;
  }
  
  return <IconComponent className={className} size={size} />;
};
