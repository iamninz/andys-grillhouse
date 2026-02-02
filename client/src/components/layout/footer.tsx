import { Link } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { Facebook, Instagram, Twitter, Globe } from "lucide-react";
import logoFooterPath from "@/assets/agh-logo-footer.png";
export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-[#f3eed9] text-foreground py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Restaurant Info */}
          <div>
            <div className="mb-6">
              <Link href="/" className="flex items-center">
                <img 
                  src={logoFooterPath} 
                  alt="Andy's Grillhouse" 
                  className={`transition-all duration-300 h-14 md:h-20`} 
                />
              </Link>
            </div>
            <p className="mb-6">
              Experience the art of grilling in a warm, inviting atmosphere. 
              Our commitment to quality and service ensures an unforgettable dining experience.
            </p>
            <div className="flex space-x-4">
              <a href={RESTAURANT_INFO.social.facebook} className="text-primary hover:text-secondary transition duration-300" aria-label="Facebook">
                <Facebook />
              </a>
              <a href={RESTAURANT_INFO.social.instagram} className="text-primary hover:text-secondary transition duration-300" aria-label="Instagram">
                <Instagram />
              </a>
              {/* <a href={RESTAURANT_INFO.social.twitter} className="text-primary hover:text-secondary transition duration-300" aria-label="Twitter">
                <Twitter />
              </a>
              <a href={RESTAURANT_INFO.social.yelp} className="text-primary hover:text-secondary transition duration-300" aria-label="Yelp">
                <Globe />
              </a> */}
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-6 text-primary">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-foreground hover:text-primary transition duration-300">Home</Link></li>
              <li><Link href="/menu" className="text-foreground hover:text-primary transition duration-300">Menu</Link></li>
              <li><Link href="/#about" className="text-foreground hover:text-primary transition duration-300">About Us</Link></li>
              <li><Link href="/reservation" className="text-foreground hover:text-primary transition duration-300">Reservations</Link></li>
              <li><Link href="/#contact" className="text-foreground hover:text-primary transition duration-300">Contact</Link></li>
              {/* <li><Link href="/admin" className="text-foreground hover:text-primary transition duration-300">Admin</Link></li> */}
            </ul>
          </div>
          
          {/* Contact Information */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-6 text-primary">Contact Us</h3>
            <div className="space-y-4">
              <p className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{RESTAURANT_INFO.address}</span>
              </p>
              
              <div>
                <h4 className="font-heading text-lg font-bold mb-2">Hours</h4>
                <div className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="mb-1"> Monday: {RESTAURANT_INFO.hours.monday} </p>
                    <p className="mb-1">Tuesday - Friday: {RESTAURANT_INFO.hours.tuesday}</p>
                    <p className="mb-1">Saturday: {RESTAURANT_INFO.hours.saturday}</p>
                    <p>Sunday: {RESTAURANT_INFO.hours.sunday}</p>
                  </div>
                </div>
              </div>
              
              <p className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{RESTAURANT_INFO.phone}</span>
              </p>
              
              <p className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>{RESTAURANT_INFO.email}</span>
              </p>
            </div>
          </div>
        </div>
        
        <div className="border-t border-primary/20 mt-8 pt-8 text-center text-sm text-foreground/70">
          <p>&copy; {currentYear} {RESTAURANT_INFO.name}. All Rights Reserved. Made by <a href="https://mymarketingassistant.com.au" target="_blank">My Marketing Assistant</a></p>
        </div>
      </div>
    </footer>
  );
}
