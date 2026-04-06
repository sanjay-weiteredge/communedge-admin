// Mock data for admin dashboard

export interface Industry {
  id: string;
  name: string;
  description: string;
  startupCount: number;
  icon: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface VCFirm {
  id: string;
  name: string;
  logoUrl: string;
  website: string;
  focus: string[];
  status: "active" | "inactive";
  createdAt: string;
}

export interface Mentor {
  id: string;
  name: string;
  title: string;
  company: string;
  expertise: string[];
  avatarUrl: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface CarouselImage {
  id: string;
  title: string;
  imageUrl: string;
  link: string;
  order: number;
  status: "active" | "inactive";
  createdAt: string;
}

export interface TrendingItem {
  id: string;
  name: string;
  category: string;
  description: string;
  rank: number;
  approvalStatus: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface FeaturedItem {
  id: string;
  name: string;
  category: string;
  description: string;
  approvalStatus: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: "founder" | "mentor" | "investor" | "admin";
  status: "active" | "suspended";
  joinedAt: string;
  lastLogin: string;
}

export const mockIndustries: Industry[] = [
  { id: "1", name: "AI & Machine Learning", description: "Build intelligent systems that learn from data", startupCount: 24, icon: "🤖", status: "active", createdAt: "2024-01-15" },
  { id: "2", name: "Climate Tech", description: "Drive sustainability with renewable energy", startupCount: 18, icon: "🌱", status: "active", createdAt: "2024-01-20" },
  { id: "3", name: "HealthTech", description: "Enhance healthcare with telemedicine and data", startupCount: 20, icon: "🏥", status: "active", createdAt: "2024-02-01" },
  { id: "4", name: "Fintech", description: "Transform financial services with digital payments", startupCount: 27, icon: "💳", status: "active", createdAt: "2024-02-10" },
  { id: "5", name: "EdTech", description: "Reimagine learning through digital education", startupCount: 15, icon: "📚", status: "inactive", createdAt: "2024-03-05" },
  { id: "6", name: "E-commerce & D2C", description: "Create digital-first brands with seamless experiences", startupCount: 31, icon: "🛒", status: "active", createdAt: "2024-03-12" },
];

export const mockVCFirms: VCFirm[] = [
  { id: "1", name: "Sequoia Capital", logoUrl: "", website: "https://sequoiacap.com", focus: ["AI", "SaaS"], status: "active", createdAt: "2024-01-10" },
  { id: "2", name: "Andreessen Horowitz", logoUrl: "", website: "https://a16z.com", focus: ["Web3", "AI"], status: "active", createdAt: "2024-01-12" },
  { id: "3", name: "Accel Partners", logoUrl: "", website: "https://accel.com", focus: ["SaaS", "Fintech"], status: "active", createdAt: "2024-01-15" },
  { id: "4", name: "Lightspeed Ventures", logoUrl: "", website: "https://lsvp.com", focus: ["Enterprise", "Consumer"], status: "active", createdAt: "2024-02-01" },
  { id: "5", name: "Tiger Global", logoUrl: "", website: "https://tigerglobal.com", focus: ["Growth", "Late Stage"], status: "inactive", createdAt: "2024-02-15" },
];

export const mockMentors: Mentor[] = [
  { id: "1", name: "Sarah Chen", title: "CTO", company: "TechCorp", expertise: ["AI", "Engineering"], avatarUrl: "", status: "active", createdAt: "2024-01-20" },
  { id: "2", name: "David Park", title: "CEO", company: "ScaleUp Inc", expertise: ["Growth", "Fundraising"], avatarUrl: "", status: "active", createdAt: "2024-02-01" },
  { id: "3", name: "Lisa Johnson", title: "VP Product", company: "MegaApp", expertise: ["Product", "UX"], avatarUrl: "", status: "active", createdAt: "2024-02-15" },
  { id: "4", name: "Raj Patel", title: "Founder", company: "InnoTech", expertise: ["Startups", "Strategy"], avatarUrl: "", status: "inactive", createdAt: "2024-03-01" },
];

export const mockServices: Service[] = [
  { id: "1", name: "Pitch Deck Review", description: "Expert review and feedback on your pitch deck", category: "Fundraising", price: "$299", status: "active", createdAt: "2024-01-10" },
  { id: "2", name: "Mentor Session", description: "1-on-1 mentoring with industry experts", category: "Mentorship", price: "$149/hr", status: "active", createdAt: "2024-01-15" },
  { id: "3", name: "Market Research", description: "In-depth market analysis and competitor review", category: "Research", price: "$499", status: "active", createdAt: "2024-02-01" },
  { id: "4", name: "Legal Consultation", description: "Startup legal structure and compliance review", category: "Legal", price: "$399", status: "inactive", createdAt: "2024-02-20" },
];

export const mockCarouselImages: CarouselImage[] = [
  { id: "1", title: "Launch Week 2024", imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800", link: "/events", order: 1, status: "active", createdAt: "2024-03-01" },
  { id: "2", title: "Submit Your Startup", imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800", link: "/submit", order: 2, status: "active", createdAt: "2024-03-05" },
  { id: "3", title: "Mentor Spotlight", imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800", link: "/mentors", order: 3, status: "inactive", createdAt: "2024-03-10" },
];

export const mockTrendingItems: TrendingItem[] = [
  { id: "1", name: "NeuralForge AI", category: "AI & ML", description: "Raised $12M Series A for autonomous code generation", rank: 1, approvalStatus: "approved", submittedAt: "2024-03-20" },
  { id: "2", name: "GreenPulse Energy", category: "Climate Tech", description: "Launched revolutionary solar micro-grid", rank: 2, approvalStatus: "approved", submittedAt: "2024-03-19" },
  { id: "3", name: "MedFlow Health", category: "HealthTech", description: "FDA approval for AI diagnostic tool", rank: 3, approvalStatus: "pending", submittedAt: "2024-03-22" },
  { id: "4", name: "FinStack", category: "Fintech", description: "Crossed 1M users on embedded banking platform", rank: 4, approvalStatus: "pending", submittedAt: "2024-03-21" },
  { id: "5", name: "EduSpark", category: "EdTech", description: "Launched AI tutoring in 5 new countries", rank: 5, approvalStatus: "rejected", submittedAt: "2024-03-18" },
];

export const mockFeaturedItems: FeaturedItem[] = [
  { id: "1", name: "NeuralForge AI", category: "AI & ML", description: "Autonomous code generation for enterprises", approvalStatus: "approved", submittedAt: "2024-03-20" },
  { id: "2", name: "GreenPulse Energy", category: "Climate Tech", description: "Solar micro-grids powering rural communities", approvalStatus: "approved", submittedAt: "2024-03-19" },
  { id: "3", name: "MedFlow Health", category: "HealthTech", description: "AI-driven diagnostics for early cancer detection", approvalStatus: "pending", submittedAt: "2024-03-22" },
  { id: "4", name: "CryptoVault", category: "Web3", description: "Decentralized custody for institutional assets", approvalStatus: "pending", submittedAt: "2024-03-21" },
];

export const mockUsers: UserInfo[] = [
  { id: "1", name: "John Doe", email: "john@startup.com", role: "founder", status: "active", joinedAt: "2024-01-15", lastLogin: "2024-03-22" },
  { id: "2", name: "Jane Smith", email: "jane@vc.com", role: "investor", status: "active", joinedAt: "2024-01-20", lastLogin: "2024-03-21" },
  { id: "3", name: "Sarah Chen", email: "sarah@tech.com", role: "mentor", status: "active", joinedAt: "2024-02-01", lastLogin: "2024-03-20" },
  { id: "4", name: "Mike Johnson", email: "mike@startup.io", role: "founder", status: "suspended", joinedAt: "2024-02-15", lastLogin: "2024-03-10" },
  { id: "5", name: "Admin User", email: "admin@communedge.com", role: "admin", status: "active", joinedAt: "2024-01-01", lastLogin: "2024-03-22" },
  { id: "6", name: "Lisa Wong", email: "lisa@design.co", role: "founder", status: "active", joinedAt: "2024-03-01", lastLogin: "2024-03-22" },
];

export const dashboardStats = {
  totalUsers: 1247,
  totalStartups: 156,
  totalMentors: 42,
  totalVCFirms: 28,
  pendingApprovals: 7,
  activeIndustries: 8,
};
