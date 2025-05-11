import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// Import images
import steakNightImg from "@/assets/specials/STEAK NIGHT.png";
import burgerNightImg from "@/assets/specials/BURGER NIGHT.png";
import mixedGrillImg from "@/assets/specials/MIXED GRILL.png";
import ribNightImg from "@/assets/specials/RIB NIGHT.png";
import musselsImg from "@/assets/specials/MUSSELS.png";
import roastImg from "@/assets/specials/ROAST-OF-THE-DAY.png";

const weeklySpecials = [
  {
    id: 1,
    name: "Burger Night",
    day: "Tuesday",
    image: burgerNightImg,
    price: "$18",
    description: "Gourmet burgers with all the trimmings"
  },
  {
    id: 2,
    name: "Mixed Grill",
    day: "Wednesday",
    image: mixedGrillImg,
    price: "$25",
    description: "Selection of premium meats, all grilled to perfection"
  },
  {
    id: 3,
    name: "Steak Night",
    day: "Thursday",
    image: steakNightImg,
    price: "$25",
    description: "Premium cuts cooked exactly how you like it"
  },
  {
    id: 4,
    name: "Rib Night",
    day: "Friday",
    image: ribNightImg,
    price: "$30",
    description: "Choice of succulent pork or beef ribs"
  },
  {
    id: 5,
    name: "Mussels All Day",
    day: "Saturday",
    image: musselsImg,
    price: "$25",
    description: "Fresh mussels served in a variety of styles"
  },
  {
    id: 6,
    name: "Roast of the Day",
    day: "Sunday",
    image: roastImg,
    price: "$25",
    description: "Traditional Sunday roast with all the trimmings"
  }
];

// Get the day number for today
const getCurrentDayNumber = () => {
  const day = new Date().getDay();
  // Convert from Sunday=0 to Tuesday=1, Wednesday=2, etc.
  return day === 0 ? 6 : day - 1;
};

export default function WeeklySpecials() {
  const [currentIndex, setCurrentIndex] = useState(getCurrentDayNumber());
  const itemsToShow = 3;

  // Helper to get correct index with wrapping
  const getItemAtIndex = (baseIndex: number, offset: number) => {
    const totalItems = weeklySpecials.length;
    return weeklySpecials[(baseIndex + offset + totalItems) % totalItems];
  };

  // Get current special for display
  const visibleSpecials = Array.from({ length: itemsToShow }, (_, i) => {
    const offset = i - Math.floor(itemsToShow / 2);
    return getItemAtIndex(currentIndex, offset);
  });

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % weeklySpecials.length);
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + weeklySpecials.length) % weeklySpecials.length);

  return (
    <section id="specials" className="py-16 bg-primary bg-opacity-5">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-heading text-4xl font-bold mb-4 text-primary">Weekly Specials</h2>
          <p className="text-lg text-foreground">
            Join us for our incredible daily specials. Quality food at great value every day of the week.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto px-12">
          {/* Navigation arrows */}
          <button 
            onClick={handlePrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md text-primary hover:bg-primary hover:text-white transition-colors z-20"
            aria-label="Previous special"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button 
            onClick={handleNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md text-primary hover:bg-primary hover:text-white transition-colors z-20"
            aria-label="Next special"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Carousel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleSpecials.map((special, index) => (
              <motion.div
                key={special.id}
                className={`bg-white rounded-lg shadow-xl overflow-hidden transform transition-all duration-300 ${
                  index === Math.floor(itemsToShow / 2) 
                    ? 'md:scale-110 z-10' 
                    : 'md:scale-95 opacity-80'
                }`}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="flex flex-col h-full">
                  <div className="p-2 flex-1">
                    <img 
                      src={special.image} 
                      alt={special.name} 
                      className="w-full h-auto object-contain rounded"
                    />
                  </div>
                  {/* <div className="p-4 bg-white border-t border-neutral-200 text-center">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-primary">{special.day}</span>
                      <span className="font-bold text-xl">{special.price}</span>
                    </div>
                    <p className="text-sm text-gray-600">{special.description}</p>
                  </div> */}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
        <div className="mt-10 text-center">
          <a 
            href="/reservation" 
            className="inline-block bg-primary text-white font-bold py-3 px-8 rounded-lg hover:bg-secondary transition-colors duration-300 shadow-lg"
          >
            Reserve for a Special
          </a>
        </div>
      </div>
    </section>
  );
}