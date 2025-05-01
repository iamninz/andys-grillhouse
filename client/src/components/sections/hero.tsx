import { Link } from "wouter";
import { RESTAURANT_INFO } from "@/lib/constants";
import videoBackground from "@/assets/0_Steak_Grilling_3840x2020.mp4";
import mobileBackground from "@assets/image_1746072168898.png";
import desktopBackground from "@assets/image_1746069649396.png";

export default function Hero() {
  return (
    <section className="relative h-[700px] overflow-hidden">
      {/* Video background with overlay */}
      <div className="absolute inset-0 bg-black opacity-50 z-10"></div>
      {/* Video for desktop */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover hidden md:block"
        poster={desktopBackground}
      >
        <source src={videoBackground} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Static image background for mobile */}
      <img 
        src={mobileBackground}
        alt="Grilling background"
        className="absolute inset-0 w-full h-full object-cover md:hidden"
      />
      
      {/* Fallback static background for desktop */}
      <img 
        src={desktopBackground}
        alt="Grilling background desktop" 
        className="absolute inset-0 w-full h-full object-cover hidden"
        style={{ display: 'none' }}
        onError={(e) => {
          const videoEl = e.currentTarget.previousElementSibling?.previousElementSibling as HTMLVideoElement;
          if (videoEl && videoEl.tagName === 'VIDEO') {
            videoEl.style.display = 'none';
            e.currentTarget.style.display = 'block';
          }
        }}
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
              target="_blank" href="/assets/AGH Menu.pdf"  className="bg-primary hover:bg-secondary text-white font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg">
            View Menu
          </a>
          <Link href="/reservation" className="bg-transparent hover:bg-primary text-white border-2 border-white hover:border-primary font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg">
            Reserve a Table
          </Link>
        </div>
      </div>
    </section>
  );
}
