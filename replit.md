# Andy's Grillhouse Restaurant Management System

## Overview

Andy's Grillhouse is a full-stack restaurant management application that handles table reservations, floor plan management, and customer engagement. The system is designed as a modern web application with a React frontend and Express.js backend, supporting both PostgreSQL and MySQL databases for flexible deployment options.

The application serves a real restaurant located at 105 Victoria Street, Seddon, VIC 3011, with features tailored for managing reservations, table layouts, menu items, and customer communications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with **React** using **TypeScript** and follows a component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: Tailwind CSS with custom color scheme matching Andy's Grillhouse branding (deep red #7d0910, salmon #bc8379)
- **Component Library**: Radix UI primitives wrapped with shadcn/ui components for consistent, accessible UI elements
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation

**Design Decisions**:
- Component library chosen for accessibility and customizability
- TanStack Query selected to eliminate manual cache management and provide optimistic updates
- Wouter chosen over React Router for smaller bundle size
- Theme provider included but dark mode disabled per client preference

### Backend Architecture

The backend uses **Express.js** with a flexible database layer:

- **Framework**: Express.js with TypeScript
- **ORM**: Drizzle ORM for type-safe database queries
- **Session Management**: Express-session with database-backed session stores
- **Authentication**: Passport.js with local strategy using scrypt for password hashing
- **Email**: Nodemailer with Gmail integration for reservation confirmations
- **Build Tool**: Vite for frontend bundling, esbuild for backend

**Key Features**:
- Admin authentication system with protected routes
- RESTful API endpoints for tables, reservations, menu items, and blocked dates
- Session persistence across server restarts using database-backed sessions
- Email notifications for reservation confirmations and customer inquiries

**Database Abstraction Layer** (`server/unified-db.ts`):
- Unified interface supporting both PostgreSQL and MySQL
- Environment variable (`DATABASE_TYPE`) determines active database
- Automatic session store configuration based on database type
- Single codebase works with either database without code changes

### Data Storage Solutions

The application supports **dual database backends**:

#### PostgreSQL (Default)
- Uses Neon serverless PostgreSQL via WebSocket connections
- Configured via `DATABASE_URL` environment variable
- Default for Replit deployments
- Uses `connect-pg-simple` for session storage

#### MySQL (cPanel Alternative)
- Supports traditional MySQL servers (typical for cPanel hosting)
- Configured via individual environment variables (MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE)
- Uses `express-mysql-session` for session storage
- Migration scripts provided to transfer data from PostgreSQL to MySQL

**Schema Structure** (identical across both databases):
- **users**: Authentication with admin flags
- **tables**: Restaurant floor plan with positions, shapes, zones, and capacity
- **reservations**: Customer bookings with status tracking (pending, confirmed, seated, completed, cancelled)
- **menuCategories**: Menu section organization
- **menuItems**: Individual menu items with pricing and descriptions
- **blockedDates**: Date blocking for closures or private events
- **instagramPosts**: Instagram feed management with media URLs (images and videos), permalinks, captions, mediaType field, creation timestamps, and active/inactive status
- **sessions**: Server-side session storage for authentication

**Rationale**: Dual database support allows deployment on Replit (PostgreSQL) or traditional cPanel hosting (MySQL) without code changes.

### Instagram Feed Management

The application includes an admin-managed Instagram feed displayed on the homepage:

**Key Features**:
- Admin panel interface for adding, editing, and deleting Instagram posts
- **Automatic media extraction** from Instagram post URLs supporting both **images and videos**
- Automatic detection of media type (image vs video) using Open Graph meta tags
- Posts include media URL, post permalink, caption, and media type
- **Automatic chronological ordering** - newest posts display first (no manual reordering needed)
- Active/inactive toggle to show/hide posts without deleting them
- Public homepage displays only active posts, sorted by creation date (newest first), limited to 6 posts
- Fallback to placeholder images when no active posts exist
- Videos display with autoplay-on-hover, muted, and loop attributes for engaging previews

**Admin Workflow**:
1. Admin navigates to "Instagram Feed" tab in admin dashboard
2. Click "Add New Post" to add an Instagram post
3. Paste Instagram post URL from browser address bar (e.g., https://www.instagram.com/p/ABC123/)
4. Click "Get Image" button to automatically extract the media URL (works for both images and videos)
5. System automatically detects media type and fetches the appropriate media URL
6. System displays media preview (image or video player with controls)
7. Enter caption and save
8. New posts automatically appear first in the feed (sorted by creation date)
9. Posts display immediately on public homepage with appropriate rendering (img tag for images, video tag for videos)

**Technical Implementation**:
- Database-backed storage in `instagram_posts` table with `mediaType` field ("image" or "video")
- RESTful API endpoints for CRUD operations
- **Automatic chronological sorting** by `createdAt` timestamp (newest first)
- **Instagram GraphQL API Integration** for reliable media extraction:
  - Uses Instagram's internal GraphQL endpoint (`/api/graphql`)
  - Extracts `display_url` for images and `video_url` for videos
  - Works without cookies or authentication
  - Bypasses Instagram's bot detection that blocks HTML scraping
  - Automatically detects media type (image vs video) from response
- **Automatic Background Refresh Scheduler** (`server/instagram-refresh.ts`):
  - Runs automatically every 24 hours to refresh expired CDN URLs
  - Uses same GraphQL API for reliable extraction
  - Logs success/failure counts for monitoring
  - Manual refresh available via admin "Refresh All Images" button
- Server-side CORS proxy (`/api/instagram-image-proxy`) to bypass Instagram CDN restrictions:
  - Validates HTTPS-only URLs from whitelisted Instagram CDN domains (cdninstagram.com, fbcdn.net)
  - Handles both image/* and video/* content types
  - Includes Accept-Ranges header for video buffering support
  - SSRF mitigation via domain whitelisting and suspicious request logging
- Admin routes protected with authentication middleware
- Public endpoint (`/api/instagram-posts`) filters for active posts and sorts by creation date (newest first)
- Frontend uses TanStack Query for real-time updates and optimistic UI
- Conditional rendering: `<video>` tags for videos with controls/muted/loop, `<img>` tags for images
- Video autoplay on hover for engaging user experience
- Fallback manual media URL input available if automatic extraction fails

### Authentication and Authorization

- **Strategy**: Local authentication using username/password
- **Password Security**: Scrypt algorithm with random salts for hashing
- **Session Management**: Server-side sessions stored in database
- **Admin Protection**: Middleware checks for admin privileges on protected routes
- **Session Duration**: 7-day cookie expiration with secure flag in production

**Security Considerations**:
- Passwords never stored in plaintext
- Timing-safe comparison prevents timing attacks
- Session secrets generated randomly if not provided
- Trust proxy enabled for proper secure cookie handling behind reverse proxies

### External Dependencies

#### Third-Party Services

**Email Service (SendGrid/Gmail)**:
- Primary: SendGrid API for transactional emails
- Fallback: Gmail SMTP via Nodemailer
- Environment variables: `GMAIL_EMAIL`, `GMAIL_APP_PASSWORD`
- Used for: Reservation confirmations, contact form submissions

**Database Providers**:
- Neon (PostgreSQL): Serverless PostgreSQL with WebSocket support
- cPanel MySQL: Traditional MySQL hosting

#### API Integrations

**PHP API Bridge** (optional):
- Allows hybrid Node.js/PHP deployment
- PHP scripts in `php-api` folder can access MySQL directly
- Node.js can call PHP endpoints instead of direct database access
- Useful for legacy hosting environments requiring PHP

**Frontend Dependencies**:
- Radix UI: Accessible component primitives
- TanStack Query: Server state management
- React Hook Form: Form state and validation
- Zod: Runtime type validation
- Wouter: Client-side routing
- Lucide React: Icon library

**Backend Dependencies**:
- Drizzle ORM: Type-safe database queries
- Passport.js: Authentication middleware
- Express-session: Session management
- Nodemailer: Email delivery
- mysql2: MySQL driver (when using MySQL)
- @neondatabase/serverless: PostgreSQL driver (when using PostgreSQL)

**Build Tools**:
- Vite: Frontend development and bundling
- esbuild: Backend bundling for production
- TypeScript: Type checking across entire stack
- Tailwind CSS: Utility-first styling