export interface CelestialProfile {
  id: string;
  name: string;
  username: string;
  avatar: string;
  title: string;
  rank: string;
  rating: number; // 0.0 to 10.0
  orbitalCoordinates: string;
  vesselName: string;
  citizenship: string; // e.g. "Class I Celestial", "Mars Syndicate Viceroy"
  streak: number;
  bookmarks: string[]; // item IDs
  spaceYachtSpecs?: {
    model: string;
    hyperdriveRating: string;
  };
}

export interface SpacePost {
  id: string;
  author: {
    name: string;
    username: string;
    avatar: string;
    citizenship: string;
    badgeColor: string; // gold, cyan, silver
  };
  content: string;
  timestamp: string;
  likes: number;
  reposts: number;
  comments: SpaceComment[];
  isLikedByUser?: boolean;
  isRepostedByUser?: boolean;
  category: "Orbital" | "DeepSpace" | "AsteroidMining" | "Quantum";
  mediaUrl?: string;
  galaxySeed?: string;
}

export interface SpaceComment {
  id: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
}

export interface SpaceReel {
  id: string;
  title: string;
  creator: {
    name: string;
    avatar: string;
    coordinates: string;
  };
  visualTheme: string; // 'Nebula', 'Blackhole', 'Supernova', 'RingDust', 'SalarGrid'
  likes: number;
  commentsCount: number;
  shares: number;
  duration: number;
  description: string;
  ambientSound: string;
  isSparked?: boolean;
}

export interface DiscoveryBreakthrough {
  id: string;
  title: string;
  coordinates: string;
  category: "Anomaly" | "Biosignatures" | "Astrophysics" | "Xenology" | "Resource";
  techUnlock: string;
  status: "Verified" | "Under Investigation" | "Exploited";
  description: string;
  dateStr: string;
  quantumSignatures: string;
  valueEstimation?: string; // e.g., "$4.2 Quintillion Gold"
  imagePrompt?: string;
}

export interface SubSpaceDM {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface StarContact {
  id: string;
  name: string;
  avatar: string;
  status: "Suborbital" | "DeepSleep" | "HyperJump" | "Docked";
  lastActive: string;
  rankDescription: string;
  unreadCount: number;
  messages: SubSpaceDM[];
}
