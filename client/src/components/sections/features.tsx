import { Utensils, ChefHat, GlassWater } from "lucide-react";

export default function Features() {
  const features = [
    {
      icon: <Utensils className="h-8 w-8 text-white" />,
      title: "Premium Grilled Dishes",
      description: "Our expert chefs prepare the finest cuts of meat and fresh ingredients over open flame."
    },
    {
      icon: <ChefHat className="h-8 w-8 text-white" />,
      title: "Easy Table Reservations",
      description: "Choose your preferred table with our interactive reservation system."
    },
    {
      icon: <GlassWater className="h-8 w-8 text-white" />,
      title: "Warm Atmosphere",
      description: "Enjoy your meal in our carefully designed rustic space with modern comforts."
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 bg-primary text-white rounded-lg shadow-md">
                <div className="inline-block p-4 bg-[#f89c42] rounded-full mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-heading text-xl font-bold mb-4 text-white">{feature.title}</h3>
                <p className="text-white font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
