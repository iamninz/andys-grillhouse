import { ABOUT_IMAGES, RESTAURANT_INFO } from "@/lib/constants";

export default function About() {
  return (
    <section id="about" className="py-16 bg-neutral-light">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg shadow-sm">
          <div className="flex flex-wrap items-center">
            <div className="w-full lg:w-1/2 mb-8 lg:mb-0">
              <div className="lg:pr-12">
                <h2 className="font-heading text-4xl font-bold mb-6 text-primary">About {RESTAURANT_INFO.name}</h2>
                <p className="text-foreground text-lg mb-6">
                  Founded in {RESTAURANT_INFO.founded}, {RESTAURANT_INFO.name} has been serving the finest grilled cuisine 
                  with a commitment to quality and exceptional dining experiences.
                </p>
                <p className="text-foreground text-lg mb-6">
                  Our passionate team of chefs combines traditional grilling techniques with innovative flavors 
                  to create dishes that delight our guests.
                </p>
                <p className="text-foreground text-lg mb-8">
                  We source our ingredients from local farmers and suppliers whenever possible, 
                  ensuring freshness and supporting our community.
                </p>
                <div className="flex items-center p-4 bg-neutral-light rounded-lg">
                  <img 
                    src={RESTAURANT_INFO.founderImage} 
                    alt={RESTAURANT_INFO.founderName} 
                    className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-primary"
                  />
                  <div>
                    <p className="font-heading font-bold text-primary">{RESTAURANT_INFO.founderName}</p>
                    <p className="text-sm text-foreground">{RESTAURANT_INFO.founderTitle}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="grid grid-cols-2 gap-4">
                {ABOUT_IMAGES.map((image, index) => (
                  <img 
                    key={index}
                    src={image} 
                    alt={`Restaurant interior ${index + 1}`} 
                    className="rounded-lg shadow-lg w-full h-48 object-cover border border-neutral-dark/10"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
