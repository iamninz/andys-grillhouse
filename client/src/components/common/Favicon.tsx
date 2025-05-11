import { useEffect } from 'react';
import faviconPath from '../../favicon.png';

export default function Favicon() {
  useEffect(() => {
    // Create link elements for favicon
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = faviconPath;
    link.type = 'image/png';
    
    // Add to document head
    document.head.appendChild(link);
    
    return () => {
      // Clean up on unmount
      document.head.removeChild(link);
    };
  }, []);
  
  return null;
}