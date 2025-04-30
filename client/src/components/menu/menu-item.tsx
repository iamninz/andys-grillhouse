import { MenuItemWithFormattedPrice } from "@/lib/types";
import { Leaf, Flame, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MenuItemProps {
  item: MenuItemWithFormattedPrice;
}

export default function MenuItemCard({ item }: MenuItemProps) {
  // Determine badge based on tags
  const getBadge = () => {
    if (item.tags?.includes("Chef's Special")) {
      return {
        icon: <Flame className="h-4 w-4 text-secondary mr-2" />,
        label: "Chef's Special"
      };
    }
    
    if (item.tags?.includes("Gluten-Free")) {
      return {
        icon: <Leaf className="h-4 w-4 text-success mr-2" />,
        label: "Gluten-Free"
      };
    }
    
    if (item.tags?.includes("House Favorite")) {
      return {
        icon: <Star className="h-4 w-4 text-accent mr-2" />,
        label: "House Favorite"
      };
    }
    
    return null;
  };
  
  const badge = getBadge();
  
  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      {item.image && (
        <div className="relative h-56 overflow-hidden">
          <img 
            src={item.image} 
            alt={item.name} 
            className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
          />
          {item.isSpecial && (
            <div className="absolute top-2 right-2 bg-secondary text-white text-xs font-bold px-2 py-1 rounded">
              Special
            </div>
          )}
        </div>
      )}
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-heading text-xl font-bold">{item.name}</h3>
          <span className="font-bold text-primary">{item.formattedPrice}</span>
        </div>
        
        <p className="text-sm text-neutral-dark mb-4 line-clamp-3">
          {item.description}
        </p>
        
        {badge && (
          <div className="flex items-center text-sm text-neutral-dark">
            {badge.icon}
            <span>{badge.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
