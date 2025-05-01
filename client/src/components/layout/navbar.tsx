import { useState } from "react";
import { Link, useLocation } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, UserCircle } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import logoPath from "@/assets/logo.png";

export default function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logoutMutation } = useAuth();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/reservation", label: "Reservations", requiresAuth: true },
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Contact" },
    { href: "/admin", label: "Admin", requiresAdmin: true }
  ];

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <nav className="bg-neutral-dark shadow-md py-3">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <img src={logoPath} alt="Andy's Grillhouse" className="h-12" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <ul className="flex space-x-8">
              {navLinks.map((link) => {
                // Skip admin links if user is not admin
                if (link.requiresAdmin && (!user || !user.isAdmin)) return null;
                // Skip auth-required links if user is not logged in
                if (link.requiresAuth && !user) return null;
                
                return (
                  <li key={link.href}>
                    <Link 
                      href={link.href} 
                      className={`nav-link ${isActive(link.href) ? 'text-primary' : 'text-white hover:text-secondary'}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <div className="text-white px-3 py-1">
                    <span className="text-secondary mr-2">
                      <UserCircle className="inline-block mr-1 h-4 w-4" />
                      {user.username}
                    </span>
                    {user.isAdmin && (
                      <span className="bg-primary/80 text-white text-xs px-2 py-0.5 rounded-full ml-1">
                        Admin
                      </span>
                    )}
                  </div>
                  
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
                </>
              ) : (
                <Link href="/auth">
                  <Button variant="secondary" size="sm">
                    Login / Register
                  </Button>
                </Link>
              )}
            </div>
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
                        // Skip auth-required links if user is not logged in
                        if (link.requiresAuth && !user) return null;
                        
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
                            Login / Register
                          </Link>
                        </li>
                      )}
                    </ul>
                  </nav>
                  
                  <div className="p-4 border-t border-secondary/30">
                    <div className="text-sm text-secondary">
                      <p className="mb-1">{RESTAURANT_INFO.phone}</p>
                      <p>{RESTAURANT_INFO.email}</p>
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
