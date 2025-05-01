import { Link } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { ZONE_COLORS, TABLE_ZONES } from "@/lib/constants";
import floorPlanImage from "@assets/image_1746075162491.png";

export default function Hero() {
  return (
    <section className="relative h-[700px] overflow-hidden">
      {/* Floor plan background with overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/40 to-black/60 z-10"></div>
      
      {/* Fixed background image with floor plan */}
      <img 
        src={floorPlanImage}
        alt="Restaurant floor plan"
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* Content overlay */}
      <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center max-w-6xl">
        <h1 className="font-brand text-6xl md:text-7xl mb-4 text-white drop-shadow-lg">
          Taste the Thrill of the Grill
        </h1>
        <p className="font-heading text-xl md:text-2xl mb-8 text-white max-w-2xl drop-shadow-md">
          {RESTAURANT_INFO.tagline}
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <a 
            target="_blank" 
            href="/assets/AGH Menu.pdf"  
            className="bg-primary hover:bg-secondary text-white font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg"
          >
            View Menu
          </a>
          <Link 
            href="/reservation" 
            className="bg-transparent hover:bg-primary text-white border-2 border-white hover:border-primary font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg"
          >
            Reserve a Table
          </Link>
        </div>
      </div>
    </section>
  );
}
