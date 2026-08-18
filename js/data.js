/**
 * DoGoodDaily — Initial Data, Countries & Kindness Prompts
 */

const COUNTRIES_LIST = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "KE", name: "Kenya", flag: "🇰🇪" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "NO", name: "Norway", flag: "🇳🇴" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "CL", name: "Chile", flag: "🇨🇱" },
  { code: "CO", name: "Colombia", flag: "🇨🇴" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳" },
  { code: "TH", name: "Thailand", flag: "🇹🇭" },
  { code: "IE", name: "Ireland", flag: "🇮🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "AT", name: "Austria", flag: "🇦🇹" },
  { code: "BE", name: "Belgium", flag: "🇧🇪" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "PT", name: "Portugal", flag: "🇵🇹" },
  { code: "DK", name: "Denmark", flag: "🇩🇰" },
  { code: "FI", name: "Finland", flag: "🇫🇮" },
  { code: "GR", name: "Greece", flag: "🇬🇷" }
];

const INITIAL_SEEDS = [
  {
    id: "seed-1",
    name: "Hana",
    country: "Japan",
    countryFlag: "🇯🇵",
    category: "Community",
    description: "Helped an elderly couple carry heavy grocery bags up three flights of stairs at the train station and shared a warm tea with them.",
    timestamp: Date.now() - 1000 * 60 * 12, // 12 mins ago
    reactions: { love: 14, highfive: 8, star: 5 }
  },
  {
    id: "seed-2",
    name: "Marcus",
    country: "Germany",
    countryFlag: "🇩🇪",
    category: "Environment",
    description: "Spent 45 minutes this morning cleaning up discarded plastic bottles and wrappers around our local riverbank trail.",
    timestamp: Date.now() - 1000 * 60 * 48, // 48 mins ago
    reactions: { love: 22, highfive: 19, star: 9 }
  },
  {
    id: "seed-3",
    name: "Elena",
    country: "Brazil",
    countryFlag: "🇧🇷",
    category: "Kindness",
    description: "Paid for the breakfast of a young student studying hard behind me in line at the bakery. Left a note wishing them good luck on exams!",
    timestamp: Date.now() - 1000 * 60 * 115, // ~2 hours ago
    reactions: { love: 35, highfive: 12, star: 18 }
  },
  {
    id: "seed-4",
    name: "Amina",
    country: "Kenya",
    countryFlag: "🇰🇪",
    category: "Helping Hand",
    description: "Shared extra solar lamp lanterns with neighboring families so the kids could finish their school homework comfortably during the power cut.",
    timestamp: Date.now() - 1000 * 60 * 240, // ~4 hours ago
    reactions: { love: 41, highfive: 26, star: 30 }
  },
  {
    id: "seed-5",
    name: "Sam & Liam",
    country: "Canada",
    countryFlag: "🇨🇦",
    category: "Everyday Hero",
    description: "Shoveled the snowy driveway of our retired neighbor before heading to work so she could safely walk her dog.",
    timestamp: Date.now() - 1000 * 60 * 420, // ~7 hours ago
    reactions: { love: 28, highfive: 31, star: 14 }
  }
];

const KINDNESS_PROMPTS = [
  "Leave an encouraging sticky note for a coworker or family member today.",
  "Send a random text to a friend you haven't spoken to in a while to say you appreciate them.",
  "Pick up 3 pieces of litter on your walk today.",
  "Let someone merge ahead of you in heavy traffic with a smile.",
  "Pay for the coffee or tea of the person behind you in line.",
  "Leave a generous tip and write a short thank-you note on the receipt.",
  "Compliment a stranger on their outfit, smile, or energy.",
  "Offer to return a stranger's shopping cart at the supermarket.",
  "Donate a book you loved to a little free library or local community center.",
  "Water a neighborhood plant or tree that looks thirsty.",
  "Check in on an elderly neighbor or friend living alone."
];

// Helper to get initials and avatar color
const AVATAR_COLORS = [
  "#059669", "#2563eb", "#7c3aed", "#db2777", "#d97706", "#0891b2", "#4f46e5", "#0d9488"
];

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name) {
  if (!name) return "🌱";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
