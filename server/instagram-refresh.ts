import { storage } from "./storage";

const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const X_IG_APP_ID = '936619743392459';

function getPostIdFromUrl(url: string): string | null {
  const regex = /instagram.com\/(?:[A-Za-z0-9_.]+\/)?(p|reels|reel|stories)\/([A-Za-z0-9-_]+)/;
  const match = url.match(regex);
  return match && match[2] ? match[2] : null;
}

async function extractMediaViaGraphQL(permalink: string): Promise<{ imageUrl: string; mediaType: 'image' | 'video' } | null> {
  try {
    const shortcode = getPostIdFromUrl(permalink);
    if (!shortcode) {
      console.log(`[Instagram Refresh] Could not extract shortcode from ${permalink}`);
      return null;
    }
    
    console.log(`[Instagram Refresh] GraphQL fetching shortcode: ${shortcode}`);
    
    const graphqlUrl = new URL('https://www.instagram.com/api/graphql');
    graphqlUrl.searchParams.set('variables', JSON.stringify({ shortcode }));
    graphqlUrl.searchParams.set('doc_id', '10015901848480474');
    graphqlUrl.searchParams.set('lsd', 'AVqbxe3J_YA');
    
    const response = await fetch(graphqlUrl.toString(), {
      method: 'POST',
      headers: {
        'User-Agent': USER_AGENT,
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-IG-App-ID': X_IG_APP_ID,
        'X-FB-LSD': 'AVqbxe3J_YA',
        'X-ASBD-ID': '129477',
        'Sec-Fetch-Site': 'same-origin'
      }
    });
    
    console.log(`[Instagram Refresh] GraphQL response status: ${response.status}`);
    
    if (!response.ok) {
      console.log(`[Instagram Refresh] GraphQL request failed with status ${response.status}`);
      return null;
    }
    
    const json = await response.json();
    const items = json?.data?.xdt_shortcode_media;
    
    if (!items) {
      console.log(`[Instagram Refresh] No media data found in GraphQL response`);
      return null;
    }
    
    const isVideo = items.is_video || items.product_type === 'clips';
    let mediaUrl: string | null = null;
    let mediaType: 'image' | 'video' = 'image';
    
    if (isVideo && items.video_url) {
      mediaUrl = items.video_url;
      mediaType = 'video';
      console.log(`[Instagram Refresh] Found video_url in GraphQL response`);
    } else if (items.display_url) {
      mediaUrl = items.display_url;
      mediaType = 'image';
      console.log(`[Instagram Refresh] Found display_url in GraphQL response`);
    } else if (items.thumbnail_src) {
      mediaUrl = items.thumbnail_src;
      mediaType = 'image';
      console.log(`[Instagram Refresh] Found thumbnail_src in GraphQL response`);
    }
    
    if (mediaUrl) {
      console.log(`[Instagram Refresh] Successfully extracted via GraphQL: ${mediaUrl.substring(0, 80)}...`);
      return { imageUrl: mediaUrl, mediaType };
    }
    
    return null;
  } catch (error) {
    console.error(`[Instagram Refresh] GraphQL error:`, error);
    return null;
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function extractMediaFromPermalink(permalink: string): Promise<{ imageUrl: string; mediaType: 'image' | 'video' } | null> {
  const graphqlResult = await extractMediaViaGraphQL(permalink);
  if (graphqlResult) {
    return graphqlResult;
  }
  
  console.log(`[Instagram Refresh] GraphQL failed, trying HTML scraping...`);
  
  try {
    const pageResponse = await fetch(permalink, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });

    if (!pageResponse.ok) {
      console.log(`[Instagram Refresh] Failed to fetch ${permalink}: ${pageResponse.status}`);
      return null;
    }

    const html = await pageResponse.text();
    let mediaUrl: string | null = null;
    let mediaType: 'image' | 'video' = 'image';

    const ogTypeMatch = html.match(/<meta property="og:type" content="([^"]+)"/);
    const isVideo = ogTypeMatch && ogTypeMatch[1] === 'video.other';

    if (isVideo) {
      const ogVideoMatch = html.match(/<meta property="og:video" content="([^"]+)"/);
      if (ogVideoMatch && ogVideoMatch[1]) {
        mediaUrl = decodeHtmlEntities(ogVideoMatch[1]);
        mediaType = 'video';
      }
    }

    if (!mediaUrl) {
      const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
      if (ogImageMatch && ogImageMatch[1]) {
        mediaUrl = decodeHtmlEntities(ogImageMatch[1]);
        mediaType = 'image';
      }
    }

    if (!mediaUrl) {
      const displayUrlMatch = html.match(/"display_url"\s*:\s*"([^"]+)"/);
      if (displayUrlMatch && displayUrlMatch[1]) {
        mediaUrl = displayUrlMatch[1].replace(/\\u0026/g, '&').replace(/\\\//g, '/');
      }
    }

    if (mediaUrl) {
      return { imageUrl: mediaUrl, mediaType };
    }
    
    console.log('[Instagram Refresh] All extraction methods failed');
    return null;
  } catch (error) {
    console.error(`Error extracting media from ${permalink}:`, error);
    return null;
  }
}

export async function refreshAllInstagramImages(): Promise<{ success: number; failed: number }> {
  console.log('[Instagram Refresh] Starting automatic refresh of Instagram images...');
  
  try {
    const allPosts = await storage.getAllInstagramPosts();
    let successCount = 0;
    let failCount = 0;

    for (const post of allPosts) {
      const result = await extractMediaFromPermalink(post.permalink);
      
      if (result) {
        await storage.updateInstagramPost(post.id, { 
          imageUrl: result.imageUrl, 
          mediaType: result.mediaType 
        });
        successCount++;
        console.log(`[Instagram Refresh] Updated post ${post.id}`);
      } else {
        failCount++;
        console.log(`[Instagram Refresh] Failed to refresh post ${post.id}`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    console.log(`[Instagram Refresh] Completed: ${successCount} succeeded, ${failCount} failed`);
    return { success: successCount, failed: failCount };
  } catch (error) {
    console.error('[Instagram Refresh] Error during refresh:', error);
    return { success: 0, failed: 0 };
  }
}

let refreshInterval: NodeJS.Timeout | null = null;

export function startInstagramRefreshScheduler() {
  console.log('[Instagram Refresh] Starting scheduler - will refresh images every 24 hours');
  
  setTimeout(() => {
    refreshAllInstagramImages();
  }, 5000);
  
  refreshInterval = setInterval(() => {
    refreshAllInstagramImages();
  }, REFRESH_INTERVAL_MS);
}

export function stopInstagramRefreshScheduler() {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
    console.log('[Instagram Refresh] Scheduler stopped');
  }
}
