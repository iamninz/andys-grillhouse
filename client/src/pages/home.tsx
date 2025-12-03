import Hero from "@/components/sections/hero";
import Features from "@/components/sections/features";
import About from "@/components/sections/about";
import Contact from "@/components/sections/contact";
import WeeklySpecials from "@/components/sections/weekly-specials";
import InstagramFeed from "@/components/sections/instagram-feed";
import meatLoverImg from "@/assets/meat lover.jpg";
export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <WeeklySpecials />
      
      {/* Popular Menu Items */}
      <section id="popular-menu" className="py-16 bg-[#f3eed9]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-4xl font-bold mb-4 text-[#7d0910]">Our Popular Dishes</h2>
            <p className="text-xl text-foreground max-w-2xl mx-auto">
              Discover our chef's selection of signature dishes, crafted with the finest ingredients
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Menu Item 1 */}
            <div className="bg-white rounded-lg overflow-hidden shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1558030006-450675393462?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" 
                alt="Grilled Ribeye Steak" 
                className="w-full h-56 object-cover"
              />
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-heading text-xl font-bold text-[#7d0910]">Rib Eye</h3>
                  <span className="font-bold text-[#7d0910]">$58.90</span>
                </div>
                <p className="text-sm text-foreground mb-4">
                  300gm Riverina Angus Grassfed MB3+
                </p>
                <div className="flex items-center text-sm text-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-secondary mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                  </svg>
                  <span>Butcher's Special</span>
                </div>
              </div>
            </div>
            
            {/* Menu Item 2 */}
            <div className="bg-white rounded-lg overflow-hidden shadow-lg">
              <img 
                src={meatLoverImg}
                alt="Cedar Plank Salmon" 
                className="w-full h-56 object-cover"
              />
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-heading text-xl font-bold text-[#7d0910]">Meat Lover</h3>
                  <span className="font-bold text-[#7d0910]">$53.90</span>
                </div>
                <p className="text-sm text-foreground mb-4">
                  Grill house slow cooked lamb & pork ribs, fried
                  chicken ribs, smoky bbq pulled beef sliders, coleslaw,
                  grilled corn & chipotle mayo
                </p>
                <div className="flex items-center text-sm text-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-success mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  <span>Gluten-Free</span>
                </div>
              </div>
            </div>
            
            {/* Menu Item 3 */}
            <div className="bg-white rounded-lg overflow-hidden shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" 
                alt="BBQ Ribs" 
                className="w-full h-56 object-cover"
              />
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-heading text-xl font-bold text-[#7d0910]">Signature Pork Ribs</h3>
                  <span className="font-bold text-[#7d0910]">$37.90</span>
                </div>
                <p className="text-sm text-foreground mb-4">
                  Slow cooked ribs in sticky glaze served with chips, appleslaw & corn
                </p>
                <div className="flex items-center text-sm text-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-accent mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>House Favorite</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <a 
              href="/assets/AGH Menu V1.pdf" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-block bg-secondary hover:bg-primary text-white font-bold py-3 px-8 rounded-lg transition duration-300 shadow-lg"
            >
              View Full Menu
            </a>
          </div>
        </div>
      </section>
      
      {/* About Section */}
      <section id="about" className="py-16 bg-neutral-light">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <About />
          </div>
        </div>
      </section>
      
      {/* Instagram Feed Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <InstagramFeed />
          </div>
        </div>
      </section>
      
      <Contact />
    </>
  );
}
