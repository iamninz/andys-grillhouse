import { Instagram } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { InstagramPost } from "@shared/schema";

// Helper function to proxy Instagram images through our server
function getProxiedImageUrl(imageUrl: string): string {
  if (!imageUrl) return "";
  // Only proxy Instagram CDN URLs, not Unsplash fallback images
  if (imageUrl.includes('cdninstagram.com') || imageUrl.includes('fbcdn.net')) {
    return `/api/instagram-image-proxy?url=${encodeURIComponent(imageUrl)}`;
  }
  return imageUrl;
}

export default function InstagramFeed() {
  const instagramHandle = "agh_seddon";
  const instagramUrl = `https://www.instagram.com/${instagramHandle}`;
  
  const { data: posts = [], isLoading } = useQuery<InstagramPost[]>({
    queryKey: ["/api/instagram-posts"]
  });

  const fallbackPosts = [
    {
      id: 1,
      imageUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Sizzling steaks on the grill",
      mediaType: "image" as "image" | "video",
      order: 0,
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 2,
      imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Our famous BBQ ribs",
      mediaType: "image" as "image" | "video",
      order: 1,
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 3,
      imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Delicious burger night",
      mediaType: "image" as "image" | "video",
      order: 2,
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 4,
      imageUrl: "https://images.unsplash.com/photo-1534938665420-4193effeacc4?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Grilled salmon perfection",
      mediaType: "image" as "image" | "video",
      order: 3,
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 5,
      imageUrl: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Sunday roast special",
      mediaType: "image" as "image" | "video",
      order: 4,
      isActive: true,
      createdAt: new Date()
    },
    {
      id: 6,
      imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=400&fit=crop",
      permalink: instagramUrl,
      caption: "Premium cuts cooked to perfection",
      mediaType: "image" as "image" | "video",
      order: 5,
      isActive: true,
      createdAt: new Date()
    }
  ];

  // Filter for active posts and sort by order
  const activePosts = posts
    .filter(post => post.isActive)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6); // Limit to 6 posts for the grid
  
  const instagramPosts = activePosts.length > 0 ? activePosts : fallbackPosts;

  return (
    <div className="bg-white p-8 rounded-lg shadow-sm h-full">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-3xl font-bold text-primary flex items-center">
            <Instagram className="mr-3 h-8 w-8" />
            Follow Us
          </h2>
          <a 
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-secondary transition-colors duration-300 font-semibold"
            data-testid="link-instagram-profile"
          >
            @{instagramHandle}
          </a>
        </div>
        <p className="text-foreground text-lg mb-4">
          See what's cooking at Andy's Grillhouse! Follow us for daily specials, behind-the-scenes, and mouthwatering dishes.
        </p>
      </div>

      {/* Instagram Grid */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {instagramPosts.map((post) => (
          <a
            key={post.id}
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square overflow-hidden rounded-lg group cursor-pointer"
            data-testid={`instagram-post-${post.id}`}
          >
            {post.mediaType === 'video' ? (
              <video
                src={getProxiedImageUrl(post.imageUrl)}
                muted
                loop
                playsInline
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                onMouseEnter={(e) => e.currentTarget.play()}
                onMouseLeave={(e) => e.currentTarget.pause()}
              />
            ) : (
              <img
                src={getProxiedImageUrl(post.imageUrl)}
                alt={post.caption}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            )}
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <Instagram className="text-white h-8 w-8" />
            </div>
          </a>
        ))}
      </div>

      {/* Follow Button */}
      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 text-center shadow-lg"
        data-testid="button-follow-instagram"
      >
        <Instagram className="inline-block mr-2 h-5 w-5" />
        Follow on Instagram
      </a>
    </div>
  );
}
