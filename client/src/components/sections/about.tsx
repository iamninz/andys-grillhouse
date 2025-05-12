import { RESTAURANT_INFO } from "@/lib/constants";
import aboutImg1 from "@/assets/about/about-img-1.jpg";
import aboutImg2 from "@/assets/about/about-img-2.jpg";
import aboutImg3 from "@/assets/about/about-img-3.jpg";
import aboutImg4 from "@/assets/about/about-img-8.jpg";
import aboutImg5 from "@/assets/about/about-img-9.jpg";
import aboutImg6 from "@/assets/about/about-img-10.jpg";

export default function About() {
  // Define our new custom images array with all 6 images
  const aboutImages = [
    { src: aboutImg1, alt: "Chef cooking with flames" },
    { src: aboutImg2, alt: "Steaks on the grill with flames" },
    { src: aboutImg3, alt: "Chef cooking with fire" },
    { src: aboutImg4, alt: "Chef cutting meat" },
    { src: aboutImg5, alt: "Perfectly plated steak dish" },
    { src: aboutImg6, alt: "Grilled meat with sides" }
  ];
  
  return (
    <section id="about" className="py-16 bg-neutral-light">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg shadow-sm">
          <div className="flex flex-wrap items-center">
            <div className="w-full lg:w-1/2 mb-8 lg:mb-0">
              <div className="lg:pr-12">
                <h2 className="font-heading text-4xl font-bold mb-6 text-primary">About {RESTAURANT_INFO.name}</h2>
                <p className="text-foreground text-lg mb-6">
                  {RESTAURANT_INFO.name} is where premium grilling meets refined dining, delivering high-quality, expertly cooked dishes in an inviting yet elevated setting. Every dish is crafted over an open flame, bringing out bold, rich flavors that set us apart.
                </p>
                <p className="text-foreground text-lg mb-6">
                  Founded by Andy, a seasoned chef with deep roots in Williamstown and the West, Andy's Grillhouse brings his expertise from top pubs to a new level of dining in Seddon. Our menu is built around the essence of the grill—steaks, seafood, and flame-kissed specialties—all served with the finesse of a high-end establishment but without the extravagant price tag.
                </p>
                <p className="text-foreground text-lg mb-8">
                  Andy's Grillhouse isn't just a meal—it's an experience. Whether it's a casual night out or a special occasion, our warm atmosphere and exceptional food make it the perfect place to celebrate, indulge, and enjoy.
                </p>
              </div>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="grid grid-cols-2 gap-4">
                {/* First row */}
                <div className="space-y-4">
                  <img 
                    src={aboutImg1} 
                    alt="Chef cooking with flames" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                  <img 
                    src={aboutImg3} 
                    alt="Chef cooking with fire" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                  <img 
                    src={aboutImg5} 
                    alt="Perfectly plated steak dish" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                </div>
                
                {/* Second row */}
                <div className="space-y-4">
                  <img 
                    src={aboutImg2} 
                    alt="Steaks on the grill with flames" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                  <img 
                    src={aboutImg4} 
                    alt="Chef cutting meat" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                  <img 
                    src={aboutImg6} 
                    alt="Grilled meat with sides" 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10 hover:transform hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}