import { Instagram } from "lucide-react";

export default function InstagramFeed() {
  // ============================================================================
  // 📸 EASY INSTAGRAM FEED UPDATE INSTRUCTIONS
  // ============================================================================
  // 
  // To update your Instagram feed with your latest posts:
  // 
  // 1. Go to https://www.instagram.com/agh_seddon/ on your computer
  // 2. Click on a post you want to display
  // 3. Right-click on the image and select "Copy Image Address" or "Copy Image URL"
  // 4. Copy the post URL from your browser's address bar
  // 5. Paste both URLs below in the appropriate fields
  // 
  // Repeat for up to 6 of your recent posts!
  // ============================================================================

  const instagramHandle = "agh_seddon";
  const instagramUrl = `https://www.instagram.com/${instagramHandle}`;
  
  // 👇 UPDATE YOUR POSTS HERE - Replace the URLs below with your actual Instagram posts
  const instagramPosts = [
    {
      id: 1,
      // Replace with your image URL (right-click image → Copy Image Address)
      imageUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=400&fit=crop",
      // Replace with your post URL (e.g., https://www.instagram.com/p/ABC123/)
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Sizzling steaks on the grill"
    },
    {
      id: 2,
      imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=400&fit=crop",
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Our famous BBQ ribs"
    },
    {
      id: 3,
      imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop",
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Delicious burger night"
    },
    {
      id: 4,
      imageUrl: "https://images.unsplash.com/photo-1534938665420-4193effeacc4?w=400&h=400&fit=crop",
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Grilled salmon perfection"
    },
    {
      id: 5,
      imageUrl: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&h=400&fit=crop",
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Sunday roast special"
    },
    {
      id: 6,
      imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=400&fit=crop",
      permalink: "https://www.instagram.com/agh_seddon/",
      caption: "Premium cuts cooked to perfection"
    }
  ];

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
            <img
              src={post.imageUrl}
              alt={post.caption}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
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
