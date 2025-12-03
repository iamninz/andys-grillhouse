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
    price: "$20",
    description: "Gourmet burgers with all the trimmings"
  },
  {
    id: 2,
    name: "Mixed Grill",
    day: "Wednesday",
    image: mixedGrillImg,
    price: "$30",
    description: "Selection of premium meats, all grilled to perfection"
  },
  {
    id: 3,
    name: "Steak Night",
    day: "Thursday",
    image: steakNightImg,
    price: "$29.90",
    description: "Premium cuts cooked exactly how you like it"
  },
  {
    id: 4,
    name: "Rib Night",
    day: "Friday",
    image: ribNightImg,
    price: "$35",
    description: "Choice of succulent pork or beef ribs"
  },
  // {
  //   id: 5,
  //   name: "Mussels All Day",
  //   day: "Saturday",
  //   image: musselsImg,
  //   price: "$25",
  //   description: "Fresh mussels served in a variety of styles"
  // },
  {
    id: 6,
    name: "Local Night",
    day: "Sunday",
    image: roastImg,
    price: "15% discount",
    description: "Traditional Sunday roast with all the trimmings"
  }
];

// Get the day number for today that matches our weeklySpecials array
const getCurrentDayNumber = () => {
  const day = new Date().getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  
  // Map JavaScript's day numbers to our weekly specials index
  // Our array: 0 = Tuesday, 1 = Wednesday, 2 = Thursday, 3 = Friday, 4 = Sunday
  const dayMapping: Record<number, number | null> = {
    0: 4, // Sunday is at index 4
    1: null, // Monday - no special
    2: 0, // Tuesday is at index 0
    3: 1, // Wednesday is at index 1
    4: 2, // Thursday is at index 2
    5: 3, // Friday is at index 3
    6: null, // Saturday - no special (commented out)
  };
  
  // If there's no special today, default to the first one
  const mappedDay = dayMapping[day];
  return mappedDay !== null ? mappedDay : 0;
};

export default function WeeklySpecials() {
  // Always initialize with the current day
  const todayDayNumber = getCurrentDayNumber();
  const [currentIndex, setCurrentIndex] = useState(todayDayNumber);
  const itemsToShow = 3;

  // Automatically scroll to today's special on initial load
  useEffect(() => {
    setCurrentIndex(todayDayNumber);
  }, []);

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

  // Check if the current center item is today's special
  const isShowingTodaysSpecial = currentIndex === todayDayNumber;

  const handleNext = () => setCurrentIndex((prev: number) => (prev + 1) % weeklySpecials.length);
  const handlePrev = () => setCurrentIndex((prev: number) => (prev - 1 + weeklySpecials.length) % weeklySpecials.length);
  
  // Button to directly show today's special
  const showTodaysSpecial = () => setCurrentIndex(todayDayNumber);

  return (
    <section id="specials" className="py-16 bg-primary bg-opacity-5">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="font-heading text-4xl font-bold mb-4 text-primary">Weekly Specials</h2>
          <p className="text-lg text-foreground mb-4">
            Join us for our incredible daily specials. Quality food at great value every day of the week.
          </p>
          
          {!isShowingTodaysSpecial && (
            <button
              onClick={showTodaysSpecial}
              className="mt-2 px-6 py-2 bg-primary text-white rounded-full font-medium hover:bg-secondary transition-colors inline-flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Show Today's Special
            </button>
          )}
          
          {isShowingTodaysSpecial && (
            <div className="mt-2 px-6 py-2 bg-green-600 text-white rounded-full font-medium inline-flex items-center animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Today's Special
            </div>
          )}
        </div>

        <div className="relative max-w-6xl mx-auto px-12">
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
            {visibleSpecials.map((special, index) => {
              const isCenter = index === Math.floor(itemsToShow / 2);
              const isTodaysSpecial = special.id === weeklySpecials[todayDayNumber].id;
              
              return (
                <motion.div
                  key={special.id}
                  className={`bg-white rounded-lg shadow-xl overflow-hidden transform transition-all duration-300 ${
                    isCenter 
                      ? 'md:scale-110 z-10 relative md:min-w-[340px]' 
                      : 'md:scale-95 opacity-80'
                  } ${
                    isTodaysSpecial && isCenter 
                      ? 'ring-4 ring-primary shadow-2xl' 
                      : ''
                  }`}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="flex flex-col h-full relative">
                    {/* Today's special badge - positioned absolutely on top */}
                    {isTodaysSpecial && isCenter && (
                      <div className="absolute top-0 left-0 right-0 bg-primary text-white py-2 text-center font-bold z-10">
                        TODAY'S SPECIAL
                      </div>
                    )}
                    
                    {/* Full-size image container - no padding so image fills entire space */}
                    <div className="flex-1 overflow-hidden" style={{ maxHeight: '450px' }}>
                      <img 
                        src={special.image} 
                        alt={special.name} 
                        className="w-full h-full object-fill"
                      />
                    </div>
                    
                    <div className="p-4 bg-white border-t border-neutral-200 text-center">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-primary">{special.day}</span>
                        <span className="font-bold text-xl">{special.price}</span>
                      </div>
                      <p className="text-sm text-gray-600">{special.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          {/* Dot indicators */}
          <div className="flex justify-center mt-6 space-x-2">
            {weeklySpecials.map((special, idx) => (
              <button
                key={special.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                  currentIndex === idx 
                    ? 'bg-primary' 
                    : 'bg-gray-300 hover:bg-gray-400'
                } ${special.id === weeklySpecials[todayDayNumber].id ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
                aria-label={`View ${special.day} special`}
              />
            ))}
          </div>
        </div>
        
        <div className="mt-10 text-center space-x-4">
          <a 
            href="/reservation" 
            className="inline-block bg-primary text-white font-bold py-3 px-8 rounded-lg hover:bg-secondary transition-colors duration-300 shadow-lg"
          >
            Reserve for a Special
          </a>
          <a 
            href="/assets/AGH Menu.pdf?v=2" 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-secondary text-white font-bold py-3 px-8 rounded-lg hover:bg-primary transition-colors duration-300 shadow-lg"
          >
            View Full Menu
          </a>
        </div>
      </div>
    </section>
  );
}