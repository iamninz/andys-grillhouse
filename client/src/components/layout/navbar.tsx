import { useState } from "react";
import { Link, useLocation } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";
import { Moon, Sun, Menu, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Navbar() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/reservation", label: "Reservations" },
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Contact" },
    { href: "/admin", label: "Admin", isAdmin: true }
  ];

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <nav className="bg-neutral-dark text-white shadow-md py-3">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center">
              <span className="font-brand text-3xl text-accent">Andy's</span>
              <span className="font-heading font-bold ml-2 text-xl">Grillhouse</span>
            </a>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <ul className="flex space-x-8">
              {navLinks.map((link) => (
                !link.isAdmin ? (
                  <li key={link.href}>
                    <Link href={link.href}>
                      <a className={`nav-link ${isActive(link.href) ? 'text-accent' : 'text-white hover:text-accent'}`}>
                        {link.label}
                      </a>
                    </Link>
                  </li>
                ) : null
              ))}
            </ul>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle theme"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="text-white hover:text-accent"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
              
              <Link href="/admin">
                <a className="text-accent hover:text-white transition-colors nav-link">
                  Admin
                </a>
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="mr-2 text-white hover:text-accent"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-neutral-dark text-white p-0">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between p-4 border-b border-slate-700">
                    <div className="flex items-center">
                      <span className="font-brand text-2xl text-accent">Andy's</span>
                      <span className="font-heading font-bold ml-2">Grillhouse</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <nav className="flex-1 p-4">
                    <ul className="space-y-4">
                      {navLinks.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href}>
                            <a 
                              className={`block py-2 px-4 rounded-lg ${
                                isActive(link.href) 
                                  ? 'bg-primary/20 text-accent' 
                                  : 'text-white hover:bg-primary/10'
                              }`}
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {link.label}
                            </a>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  
                  <div className="p-4 border-t border-slate-700">
                    <div className="text-sm text-slate-400">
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
