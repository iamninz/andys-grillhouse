import { Link } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import { ZONE_COLORS, TABLE_ZONES } from "@/lib/constants";
import floorPlanImage from "@assets/image_1746075162491.png";
import videoBackground from "@/assets/0_Steak_Grilling_3840x2020.mp4";
import steakBackground from "@/assets/fried-beef-steak-wooden-board.jpg";

export default function Hero() {
  return (
    <section className="relative h-[700px] overflow-hidden">
      {/* Background overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/50 to-black/70 z-10"></div>
      
      {/* Video for desktop */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover hidden md:block"
        poster={floorPlanImage}
      >
        <source src={videoBackground} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Desktop fallback - steak image if video fails */}
      <img 
        src={steakBackground}
        alt="Steak background"
        className="absolute inset-0 w-full h-full object-cover hidden"
        style={{ display: 'none' }}
        onError={(e) => {
          const videoEl = e.currentTarget.previousElementSibling as HTMLVideoElement;
          if (videoEl && videoEl.tagName === 'VIDEO') {
            videoEl.style.display = 'none';
            e.currentTarget.style.display = 'block';
          }
        }}
      />
      
      {/* Mobile background - steak image */}
      <img 
        src={steakBackground}
        alt="Steak background"
        className="absolute inset-0 w-full h-full object-cover block md:hidden"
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
