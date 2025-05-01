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
  const { user, logoutMutation } = useAuth();
  
  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/reservation", label: "Reservations" },
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Contact" },
    { href: "/admin", label: "Admin", requiresAdmin: true }
  ];

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  // Use transparent navbar only on home page, colored navbar elsewhere
  const isHomePage = location === "/";
  
  return (
    <nav className={`${isHomePage && !scrolled ? 'bg-transparent' : 'bg-[#7d0910]'} py-3 fixed w-full z-50 transition-colors duration-300`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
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
                    <Link 
                      href={link.href} 
                      className={`nav-link font-medium ${isActive(link.href) ? 'text-primary' : 'text-white hover:text-secondary'}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          
          {/* Logo (Center) */}
          <div className="flex justify-center">
            <Link href="/" className="flex items-center">
              <img src={logoPath} alt="Andy's Grillhouse" className="h-16" />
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
            
            {/* Login/Logout Button */}
            {user ? (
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
            ) : (
              <Link href="/auth">
                <Button variant="ghost" size="sm" className="text-white">
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-neutral-dark text-white p-0">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between p-4 border-b border-secondary/30">
                    <div className="flex items-center">
                      <img src={logoPath} alt="Andy's Grillhouse" className="h-8" />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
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
                            <Link 
                              href={link.href}
                              className={`block py-2 px-4 rounded-lg ${
                                isActive(link.href) 
                                  ? 'bg-primary/20 text-secondary' 
                                  : 'text-white hover:bg-primary/10'
                              }`}
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {link.label}
                            </Link>
                          </li>
                        );
                      })}
                      
                      {/* Login link if not logged in */}
                      {!user && (
                        <li>
                          <Link 
                            href="/auth"
                            className="block py-2 px-4 rounded-lg bg-secondary text-white font-medium"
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
