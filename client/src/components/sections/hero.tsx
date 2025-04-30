import { Link } from "wouter";
import { HERO_IMAGES, RESTAURANT_INFO } from "@/lib/constants";

export default function Hero() {
  return (
    <section className="relative h-[600px] overflow-hidden">
      <div className="absolute inset-0 bg-black opacity-50 z-10"></div>
      <img 
        src={HERO_IMAGES[0]} 
        alt="Andy's Grillhouse interior" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
        <h1 className="font-brand text-6xl md:text-7xl mb-4 text-white">
          {RESTAURANT_INFO.name}
        </h1>
        <p className="font-heading text-xl md:text-2xl mb-8 text-neutral-light max-w-2xl">
          {RESTAURANT_INFO.tagline}
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <Link href="/menu">
            <a className="bg-accent hover:bg-primary text-neutral-dark font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg">
              View Menu
            </a>
          </Link>
          <Link href="/reservation">
            <a className="bg-transparent hover:bg-accent text-white hover:text-neutral-dark border-2 border-white hover:border-accent font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg">
              Reserve a Table
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
}
