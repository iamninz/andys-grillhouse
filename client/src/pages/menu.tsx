import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuCategory, MenuItem } from "@shared/schema";
import { cn } from "@/lib/utils";
import { MenuItemWithFormattedPrice } from "@/lib/types";
import { Button } from "@/components/ui/button";
import MenuCategories from "@/components/menu/menu-categories";
import MenuItemCard from "@/components/menu/menu-item";

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  
  // Fetch menu categories
  const { data: categories = [], isLoading: isLoadingCategories } = useQuery<MenuCategory[]>({
    queryKey: ['/api/menu/categories'],
  });
  
  // Fetch menu items
  const { data: items = [], isLoading: isLoadingItems } = useQuery<MenuItem[]>({
    queryKey: ['/api/menu/items'],
  });
  
  // Format price and add to menu items
  const menuItemsWithFormattedPrice: MenuItemWithFormattedPrice[] = items.map(item => ({
    ...item,
    formattedPrice: `$${(item.price / 100).toFixed(2)}`
  }));
  
  // Filter menu items by category
  const filteredItems = activeCategory === "all" 
    ? menuItemsWithFormattedPrice
    : menuItemsWithFormattedPrice.filter(item => {
        const category = categories.find(cat => cat.id === item.categoryId);
        return category?.slug === activeCategory;
      });
  
  const isLoading = isLoadingCategories || isLoadingItems;
  
  return (
    <div>
      {/* Menu Hero */}
      <section className="bg-primary text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-5xl font-bold mb-4">Our Menu</h1>
          <p className="max-w-2xl mx-auto text-lg">
            Discover our selection of grilled specialties, crafted with care and the finest ingredients
          </p>
        </div>
      </section>
      
      {/* Menu Content */}
      <section className="py-16 bg-neutral-light">
        <div className="container mx-auto px-4">
          {/* Menu Categories */}
          <MenuCategories 
            categories={categories} 
            activeCategory={activeCategory} 
            setActiveCategory={setActiveCategory} 
            isLoading={isLoading}
          />
          
          {/* Menu Items */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-white rounded-lg overflow-hidden shadow-lg animate-pulse">
                  <div className="w-full h-56 bg-gray-300"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-300 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-5/6"></div>
                  </div>
                </div>
              ))
            ) : filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <MenuItemCard key={item.id} item={item} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <h3 className="font-heading text-xl font-bold mb-2">No menu items found</h3>
                <p className="text-gray-600 mb-4">There are no items in this category yet.</p>
                <Button 
                  variant="outline" 
                  onClick={() => setActiveCategory("all")}
                >
                  View All Menu Items
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
