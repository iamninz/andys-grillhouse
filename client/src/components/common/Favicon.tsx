import { useEffect } from 'react';
import faviconPath from '../../favicon.jpg';

export default function Favicon() {
  useEffect(() => {
    // Create favicons for different browsers and devices
    const favicons = [
      {
        rel: 'icon',
        href: faviconPath,
        type: 'image/jpeg'
      },
      {
        rel: 'icon',
        href: '/favicon.ico',
        type: 'image/x-icon'
      },
      {
        rel: 'shortcut icon',
        href: '/favicon.ico',
        type: 'image/x-icon'
      },
      {
        rel: 'icon',
        href: '/favicons/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png'
      },
      {
        rel: 'icon',
        href: '/favicons/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png'
      },
      {
        rel: 'apple-touch-icon',
        href: '/favicons/apple-touch-icon.png',
        sizes: '180x180'
      },
      {
        rel: 'manifest',
        href: '/site.webmanifest'
      }
    ];
    
    // Create and add all favicon links
    const createdLinks = favicons.map(favicon => {
      const link = document.createElement('link');
      link.rel = favicon.rel;
      link.href = favicon.href;
      if (favicon.type) link.type = favicon.type;
      if (favicon.sizes) link.sizes = favicon.sizes;
      
      document.head.appendChild(link);
      return link;
    });
    
    // Add theme color
    const metaThemeColor = document.createElement('meta');
    metaThemeColor.name = 'theme-color';
    metaThemeColor.content = '#7d0910';
    document.head.appendChild(metaThemeColor);
    
    return () => {
      // Clean up on unmount
      createdLinks.forEach(link => {
        document.head.removeChild(link);
      });
      document.head.removeChild(metaThemeColor);
    };
  }, []);
  
  return null;
}