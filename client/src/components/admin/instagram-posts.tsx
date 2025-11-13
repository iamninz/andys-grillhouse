import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Instagram, Plus, Trash2, Edit, Save, X, MoveUp, MoveDown } from "lucide-react";
import type { InstagramPost } from "@shared/schema";

// Helper function to proxy Instagram images through our server
function getProxiedImageUrl(imageUrl: string): string {
  if (!imageUrl) return "";
  return `/api/instagram-image-proxy?url=${encodeURIComponent(imageUrl)}`;
}

export default function InstagramPostsManager() {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isFetchingImage, setIsFetchingImage] = useState(false);
  const [formData, setFormData] = useState({
    imageUrl: "",
    permalink: "",
    caption: "",
    mediaType: "image" as "image" | "video",
    order: 0,
    isActive: true
  });

  const { data: posts = [], isLoading } = useQuery<InstagramPost[]>({
    queryKey: ["/api/instagram-posts"]
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/instagram-posts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram-posts"] });
      toast({ title: "Instagram post added successfully" });
      setIsAdding(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to add Instagram post", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<typeof formData> }) =>
      apiRequest("PUT", `/api/instagram-posts/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram-posts"] });
      toast({ title: "Instagram post updated successfully" });
      setEditingId(null);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update Instagram post", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/instagram-posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram-posts"] });
      toast({ title: "Instagram post deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete Instagram post", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData({
      imageUrl: "",
      permalink: "",
      caption: "",
      mediaType: "image" as "image" | "video",
      order: posts.length,
      isActive: true
    });
  };

  const handleEdit = (post: InstagramPost) => {
    setEditingId(post.id);
    setFormData({
      imageUrl: post.imageUrl,
      permalink: post.permalink,
      caption: post.caption,
      mediaType: (post.mediaType as "image" | "video") || "image",
      order: post.order,
      isActive: post.isActive
    });
  };

  const handleSave = () => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setIsFetchingImage(false);
    resetForm();
  };

  const handleFetchImage = async (postUrl: string) => {
    if (!postUrl || !postUrl.includes('instagram.com')) {
      return;
    }

    setIsFetchingImage(true);
    try {
      const response = await apiRequest("POST", "/api/instagram-posts/extract-image", { postUrl });
      const data = await response.json();
      
      if (data.imageUrl) {
        const mediaType = data.mediaType || "image";
        setFormData(prev => ({ 
          ...prev, 
          imageUrl: data.imageUrl,
          mediaType: mediaType as "image" | "video"
        }));
        toast({ title: `${mediaType === 'video' ? 'Video' : 'Image'} URL extracted successfully!` });
      }
    } catch (error) {
      console.error("Failed to extract media:", error);
      toast({ 
        title: "Could not extract media automatically", 
        description: "Please paste the media URL manually below",
        variant: "destructive" 
      });
    } finally {
      setIsFetchingImage(false);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this Instagram post?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleReorder = (id: number, direction: 'up' | 'down') => {
    const sortedPosts = [...posts].sort((a, b) => a.order - b.order);
    const currentIndex = sortedPosts.findIndex(p => p.id === id);
    
    if (currentIndex === -1) return;
    
    // Check boundaries
    if (direction === 'up' && currentIndex === 0) return;
    if (direction === 'down' && currentIndex === sortedPosts.length - 1) return;
    
    const currentPost = sortedPosts[currentIndex];
    const adjacentIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const adjacentPost = sortedPosts[adjacentIndex];
    
    // Swap order values
    const tempOrder = currentPost.order;
    updateMutation.mutate({ id: currentPost.id, data: { order: adjacentPost.order } });
    updateMutation.mutate({ id: adjacentPost.id, data: { order: tempOrder } });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading Instagram posts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
            <Instagram className="h-6 w-6" />
            Instagram Feed Management
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage the Instagram posts displayed on your website's homepage
          </p>
        </div>
        <Button
          onClick={() => {
            setIsAdding(true);
            resetForm();
          }}
          className="flex items-center gap-2"
          disabled={isAdding || editingId !== null}
          data-testid="button-add-instagram-post"
        >
          <Plus className="h-4 w-4" />
          Add New Post
        </Button>
      </div>

      {/* Add/Edit Form */}
      {(isAdding || editingId !== null) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit Instagram Post" : "Add New Instagram Post"}</CardTitle>
            <CardDescription>
              Paste the Instagram post URL below and we'll automatically fetch the image or video
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="permalink">Instagram Post URL</Label>
              <div className="flex gap-2">
                <Input
                  id="permalink"
                  type="url"
                  placeholder="https://www.instagram.com/p/ABC123/"
                  value={formData.permalink}
                  onChange={(e) => {
                    setFormData({ ...formData, permalink: e.target.value });
                  }}
                  data-testid="input-permalink"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={() => handleFetchImage(formData.permalink)}
                  disabled={!formData.permalink || isFetchingImage}
                  variant="outline"
                  data-testid="button-fetch-image"
                >
                  {isFetchingImage ? "Fetching..." : "Get Image"}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Example: https://www.instagram.com/p/ABC123/
              </p>
            </div>

            {formData.imageUrl && (
              <div className="space-y-2">
                <Label>{formData.mediaType === 'video' ? 'Video' : 'Image'} Preview</Label>
                <div className="relative aspect-square w-48 overflow-hidden rounded-lg border">
                  {formData.mediaType === 'video' ? (
                    <video
                      src={getProxiedImageUrl(formData.imageUrl)}
                      controls
                      muted
                      loop
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={getProxiedImageUrl(formData.imageUrl)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="imageUrl">Media URL (Optional - auto-filled)</Label>
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://scontent.cdninstagram.com/..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                data-testid="input-image-url"
              />
              <p className="text-xs text-gray-500">
                Click "Get Image" to auto-fill, or paste manually if needed
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caption">Caption</Label>
              <Input
                id="caption"
                placeholder="Description of the post"
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                data-testid="input-caption"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={!formData.imageUrl || !formData.permalink || !formData.caption}
                data-testid="button-save-instagram-post"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingId ? "Update" : "Add"} Post
              </Button>
              <Button variant="outline" onClick={handleCancel} data-testid="button-cancel">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts
          .sort((a, b) => a.order - b.order)
          .map((post, index, sortedArray) => (
            <Card key={post.id} className={!post.isActive ? "opacity-50" : ""}>
              <CardContent className="p-4">
                <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100">
                  {post.mediaType === 'video' ? (
                    <video
                      src={getProxiedImageUrl(post.imageUrl)}
                      controls
                      muted
                      loop
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={getProxiedImageUrl(post.imageUrl)}
                      alt={post.caption}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <p className="text-sm text-gray-700 mb-3 line-clamp-2">{post.caption}</p>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(post)}
                    disabled={editingId !== null || isAdding}
                    data-testid={`button-edit-${post.id}`}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReorder(post.id, 'up')}
                    disabled={index === 0 || updateMutation.isPending}
                    data-testid={`button-move-up-${post.id}`}
                  >
                    <MoveUp className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReorder(post.id, 'down')}
                    disabled={index === sortedArray.length - 1 || updateMutation.isPending}
                    data-testid={`button-move-down-${post.id}`}
                  >
                    <MoveDown className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(post.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-${post.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {posts.length === 0 && !isAdding && (
        <Card>
          <CardContent className="text-center py-12">
            <Instagram className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="font-heading text-xl font-bold mb-2">No Instagram Posts Yet</h3>
            <p className="text-gray-600 mb-4">
              Add your first Instagram post to display on your website
            </p>
            <Button onClick={() => setIsAdding(true)} data-testid="button-add-first-post">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Post
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
