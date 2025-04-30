import { MenuCategory } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuCategoriesProps {
  categories: MenuCategory[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  isLoading: boolean;
}

export default function MenuCategories({ 
  categories, 
  activeCategory, 
  setActiveCategory,
  isLoading
}: MenuCategoriesProps) {
  
  if (isLoading) {
    return (
      <div className="flex justify-center flex-wrap mb-12">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-24 rounded-full m-2" />
        ))}
      </div>
    );
  }
  
  // Sort categories by order
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);
  
  return (
    <div className="flex justify-center flex-wrap mb-12">
      <Button
        variant={activeCategory === "all" ? "default" : "outline"}
        className={cn(
          "m-2 rounded-full px-6",
          activeCategory === "all" ? "bg-primary text-white" : "bg-neutral-dark text-white"
        )}
        onClick={() => setActiveCategory("all")}
      >
        All
      </Button>
      
      {sortedCategories.map((category) => (
        <Button
          key={category.id}
          variant={activeCategory === category.slug ? "default" : "outline"}
          className={cn(
            "m-2 rounded-full px-6",
            activeCategory === category.slug 
              ? "bg-primary text-white" 
              : "bg-neutral-dark text-white"
          )}
          onClick={() => setActiveCategory(category.slug)}
        >
          {category.name}
        </Button>
      ))}
    </div>
  );
}
