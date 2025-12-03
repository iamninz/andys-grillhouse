import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, UserCircle, Phone } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import logoPath from "@/assets/new-logo.png";

export default function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { user, logoutMutation } = useAuth();
  
  // Function to handle anchor link clicks
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    
    // Only process if we're on the home page
    if (location === '/' || location === '') {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // If not on home page, navigate to home page with the anchor
      window.location.href = `/#${sectionId}`;
    }
  };

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      
      // Set navbar background when scrolled
      if (scrollPosition > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
      
      // Only detect sections on the home page
      if (location === '/') {
        // Check which section is in the viewport
        const sections = ['home', 'about', 'specials', 'menu', 'contact'];
        let currentSection = null;
        
        // Check home section (top of page)
        if (scrollPosition < 300) {
          currentSection = null; // Home is active when no other section is
        } else {
          // Check other sections
          for (const sectionId of sections) {
            if (sectionId === 'home') continue; // Already handled above
            
            const section = document.getElementById(sectionId);
            if (section) {
              const sectionTop = section.offsetTop - 200; // Offset for navbar height
              const sectionBottom = sectionTop + section.offsetHeight;
              
              if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                currentSection = sectionId;
                break;
              }
            }
          }
        }
        
        setActiveSection(currentSection);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    
    // Initial check
    handleScroll();
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location]);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/assets/AGH Menu.pdf?v=2", label: "Menu", isExternal: true },
    { href: "/reservation", label: "Reservations" },
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Contact" },
    { href: "/admin", label: "Admin", requiresAdmin: true }
  ];

  const isActive = (path: string) => {
    // For home path, active if we're on home page and near the top
    if (path === "/") {
      return location === "/" && !activeSection;
    }
    
    // For anchor links like /#about, check if we've scrolled to that section
    if (path.includes('#')) {
      const sectionId = path.split('#')[1];
      return activeSection === sectionId;
    }
    
    // For other regular paths
    return location.startsWith(path) && path !== "/";
  };

  // Use transparent navbar only on home page, colored navbar elsewhere
  const isHomePage = location === "/";
  
  return (
    <nav className={`${isHomePage && !scrolled ? 'bg-transparent backdrop-blur-sm bg-black/10' : 'bg-[#7d0910]'} py-5 fixed w-full z-50 transition-all duration-300`}>
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-18 pt-1">
          {/* Menu Links (Left) */}
          <div className="hidden lg:flex items-center">
            <ul className="flex space-x-6">
              {navLinks.map((link) => {
                // Skip admin links if user is not admin
                if (link.requiresAdmin && (!user || !user.isAdmin)) return null;
                // Skip reservation link as we'll show it on the right
                if (link.href === "/reservation") return null;
                
                return (
                  <li key={link.href}>
                    {link.isExternal ? (
                      <a 
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`nav-link font-medium text-white hover:text-secondary`}
                      >
                        {link.label}
                      </a>
                    ) : link.href.includes('#') ? (
                      <a 
                        href={link.href}
                        onClick={(e) => scrollToSection(e, link.href.split('#')[1])}
                        className={`nav-link font-medium ${isActive(link.href) ? 'text-secondary font-semibold' : 'text-white hover:text-secondary'}`}
                      >
                        {link.label}
                      </a>
                    ) : link.href === "/" && location === "/" ? (
                      <a 
                        href="/"
                        onClick={(e) => {
                          e.preventDefault();
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`nav-link font-medium ${isActive(link.href) ? 'text-secondary font-semibold' : 'text-white hover:text-secondary'}`}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link 
                        href={link.href} 
                        className={`nav-link font-medium ${isActive(link.href) ? 'text-secondary font-semibold' : 'text-white hover:text-secondary'}`}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          
          {/* Logo (Center) */}
          <div className="absolute left-1/2 transform -translate-x-1/2 lg:static lg:left-auto lg:transform-none lg:flex-1 lg:flex lg:justify-center lg:items-center">
            <Link href="/" className="flex items-center">
              <img 
                src={logoPath} 
                alt="Andy's Grillhouse" 
                className={`transition-all duration-300 ${scrolled ? 'h-10 md:h-12' : 'h-14 md:h-20'}`} 
              />
            </Link>
          </div>
          
          {/* Actions (Right) */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Phone Number */}
            <div className="text-white flex items-center">
              <Phone className="h-4 w-4 mr-1 text-secondary" />
              <span className="text-white text-sm">{RESTAURANT_INFO.phone}</span>
            </div>
            
            {/* Reserve Button */}
            <Link href="/reservation">
              <Button variant="default" size="sm" className="font-medium bg-primary hover:bg-primary/90 text-white">
                Reserve Your Seat
              </Button>
            </Link>
            
            {/* Admin Link/User Menu */}
            {user && user.isAdmin && (
              <Link href="/admin">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-primary/50 text-white hover:bg-primary/20"
                >
                  Admin Dashboard
                </Button>
              </Link>
            )}
            
            {/* Logout Button (only shown if user is logged in) */}
            {user && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="border-primary/50 text-white hover:bg-primary/20"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 relative z-50 flex items-center justify-center">
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-[#7d0910] text-white p-0 border-l border-secondary/30">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between p-5 border-b border-secondary/30 bg-[#7d0910]/80">
                    <div className="flex items-center">
                      <img src={logoPath} alt="Andy's Grillhouse" className="h-12" />
                    </div>
                  </div>
                  
                  <nav className="flex-1 p-4">
                    {/* Reserve button */}
                    <div className="mb-6">
                      <Link 
                        href="/reservation" 
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Button variant="default" className="w-full font-medium bg-primary hover:bg-primary/90 text-white">
                          Reserve Your Seat
                        </Button>
                      </Link>
                    </div>
                    
                    {/* User info if logged in */}
                    {user && (
                      <div className="mb-6 p-3 bg-primary/10 rounded-lg">
                        <div className="flex items-center mb-2">
                          <UserCircle className="h-5 w-5 mr-2 text-secondary" />
                          <span className="text-white font-medium">{user.username}</span>
                          {user.isAdmin && (
                            <span className="bg-primary/80 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                              Admin
                            </span>
                          )}
                        </div>
                        {user.isAdmin && (
                          <Link 
                            href="/admin" 
                            onClick={() => setMobileMenuOpen(false)}
                            className="block mb-2"
                          >
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full border-primary/50 text-white hover:bg-primary/20"
                            >
                              Admin Dashboard
                            </Button>
                          </Link>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            logoutMutation.mutate();
                            setMobileMenuOpen(false);
                          }}
                          disabled={logoutMutation.isPending}
                          className="w-full border-primary/50 text-white hover:bg-primary/20"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </Button>
                      </div>
                    )}
                    
                    <ul className="space-y-4">
                      {navLinks.map((link) => {
                        // Skip admin links if user is not admin
                        if (link.requiresAdmin && (!user || !user.isAdmin)) return null;
                        // Skip reservation link as we show it at the top
                        if (link.href === "/reservation") return null;
                        
                        return (
                          <li key={link.href}>
                            {link.isExternal ? (
                              <a 
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block py-3 px-4 rounded-lg text-lg font-medium text-white hover:bg-white/10 hover:border-l-4 hover:border-secondary/50"
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                {link.label}
                              </a>
                            ) : link.href.includes('#') ? (
                              <a 
                                href={link.href}
                                className={`block py-3 px-4 rounded-lg text-lg font-medium ${
                                  isActive(link.href) 
                                    ? 'bg-white/20 text-secondary font-semibold border-l-4 border-secondary' 
                                    : 'text-white hover:bg-white/10 hover:border-l-4 hover:border-secondary/50'
                                }`}
                                onClick={(e) => {
                                  scrollToSection(e, link.href.split('#')[1]);
                                  setMobileMenuOpen(false);
                                }}
                              >
                                {link.label}
                              </a>
                            ) : link.href === "/" && location === "/" ? (
                              <a 
                                href="/"
                                className={`block py-3 px-4 rounded-lg text-lg font-medium ${
                                  isActive(link.href) 
                                    ? 'bg-white/20 text-secondary font-semibold border-l-4 border-secondary' 
                                    : 'text-white hover:bg-white/10 hover:border-l-4 hover:border-secondary/50'
                                }`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                  setMobileMenuOpen(false);
                                }}
                              >
                                {link.label}
                              </a>
                            ) : (
                              <Link 
                                href={link.href}
                                className={`block py-3 px-4 rounded-lg text-lg font-medium ${
                                  isActive(link.href) 
                                    ? 'bg-white/20 text-secondary font-semibold border-l-4 border-secondary' 
                                    : 'text-white hover:bg-white/10 hover:border-l-4 hover:border-secondary/50'
                                }`}
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                {link.label}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                      
                      {/* Login link if not logged in */}
                      {!user && (
                        <li>
                          <Link 
                            href="/auth"
                            className="block py-3 px-4 rounded-lg text-lg font-medium bg-secondary text-white"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            Login
                          </Link>
                        </li>
                      )}
                    </ul>
                  </nav>
                  
                  <div className="p-4 border-t border-secondary/30">
                    <div className="text-sm flex items-center justify-center text-white">
                      <Phone className="h-4 w-4 mr-2 text-secondary" />
                      <span>{RESTAURANT_INFO.phone}</span>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
