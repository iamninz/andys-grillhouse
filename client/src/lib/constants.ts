// Restaurant Information
export const RESTAURANT_INFO = {
  name: "Andy's Grillhouse",
  tagline: "Experience the finest grilled cuisine in an atmosphere of rustic elegance",
  address: "105 Victoria Street, Seddon, VIC 3011",
  phone: "03 9379 2907",
  email: "andysgrillhouse@yahoo.com",
  hours: {
    monday: "Closed",
    tuesday: "5:00 PM - 10:00 PM",
    wednesday: "5:00 PM - 10:00 PM",
    thursday: "5:00 PM - 10:00 PM",
    friday: "5:00 PM - 10:00 PM",
    saturday: "12:00 PM - 10:00 PM",
    sunday: "12:00 PM - 9:00 PM"
  },
  social: {
    facebook: "https://www.facebook.com/andysgrillhouseseddon",
    instagram: "https://www.instagram.com/agh_seddon/",
    twitter: "https://twitter.com/andysgrillhouse",
    yelp: "https://yelp.com/andysgrillhouse"
  },
  founded: 2010,
  founderName: "Andy",
  founderTitle: "Founder",
  founderImage: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80"
};

// Reservation time slots
export const TIME_SLOTS = [
  "17:00", "17:30", "18:00", "18:30", 
  "19:00", "19:30", "20:00", "20:45"
];

// Special time slots for December 25 (Christmas Day) starting at 11am
export const CHRISTMAS_TIME_SLOTS = [
  "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00", "20:45"
];

// Reservation status options
export const RESERVATION_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  SEATED: "seated",
  COMPLETED: "completed",
  CANCELLED: "cancelled"
};

// Hero Images
export const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1514933651103-005eec06c04b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
];

// About section images
export const ABOUT_IMAGES = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1516097300981-866c042f8c98?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
];

// Default table sizes by capacity
export const TABLE_SIZES = {
  2: { width: 50, height: 50, shape: "circle" },
  3: { width: 60, height: 60, shape: "circle" },
  4: { width: 70, height: 50, shape: "rectangle" },
  6: { width: 90, height: 50, shape: "rectangle" }
};

// Table zones for grouping
export const TABLE_ZONES = [
  "Bar",
  "Front Dining Area",
  "Outside"
];

// Zone colors for visual differentiation
export const ZONE_COLORS = {
  "Bar": "text-amber-800", 
  "Front Dining Area": "text-emerald-800",
  "Outside": "text-sky-800"
};
