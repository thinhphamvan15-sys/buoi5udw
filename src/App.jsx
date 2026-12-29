import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  CornerDownRight,
  Flame,
  Globe,
  GraduationCap,
  Hash,
  Heart,
  Home,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  Map as MapIcon,
  MapPin,
  Navigation,
  MessageCircle,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  Smile,
  Sun,
  Moon,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from "lucide-react";
import AuthPage from "./components/AuthPage";
import CommunityMap, { MiniLocationMap } from "./components/CommunityMap";
import MemberProfilePage from "./components/MemberProfilePage";
import {
  DEFAULT_USER_LOCATION,
  LOCATION_PRESETS,
  calculateDistanceKm,
  findLocationPreset,
  formatDistance,
} from "./data/locations";
import Footer from "./components/Footer";
import { initialPosts, POST_TOPICS } from "./data/posts";
import { publicAssetUrl } from "./utils/publicAssets";
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from "./services/auth";
import {
  getSocialState,
  sendSocialMessage,
  updateFriendship,
} from "./services/social";

const POSTS_STORAGE_KEY = "letters-social-posts";
const SOCIAL_STORAGE_KEY = "letters-social-extra-v2";

const SAFE_TOPICS =
  Array.isArray(POST_TOPICS) && POST_TOPICS.length > 0
    ? POST_TOPICS
    : ["Học tập", "Dự án", "Chia sẻ", "Sự kiện"];

const REACTIONS = [
  { key: "like", label: "Thích", emoji: "👍", color: "text-blue-600 dark:text-blue-400" },
  { key: "love", label: "Yêu thích", emoji: "❤️", color: "text-rose-500" },
  { key: "haha", label: "Haha", emoji: "😂", color: "text-amber-500" },
  { key: "wow", label: "Wow", emoji: "😮", color: "text-amber-500" },
  { key: "sad", label: "Buồn", emoji: "😢", color: "text-sky-500" },
  { key: "angry", label: "Phẫn nộ", emoji: "😡", color: "text-orange-600" },
];

const FEELINGS = [
  { key: "happy", label: "Vui vẻ", emoji: "😊" },
  { key: "excited", label: "Hào hứng", emoji: "🤩" },
  { key: "studying", label: "Đang học", emoji: "📚" },
  { key: "coding", label: "Đang code", emoji: "💻" },
  { key: "chill", label: "Thư giãn", emoji: "☕" },
  { key: "sleepy", label: "Buồn ngủ", emoji: "😴" },
];

const PRIVACY_OPTIONS = [
  { key: "public", label: "Công khai", icon: Globe },
  { key: "friends", label: "Bạn bè", icon: Users },
  { key: "onlyme", label: "Chỉ mình tôi", icon: Lock },
];

const STORY_GRADIENTS = [
  "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
  "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
  "linear-gradient(135deg, #e11d48 0%, #f97316 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
  "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
  "linear-gradient(135deg, #0284c7 0%, #22d3ee 100%)",
];

const QUICK_EMOJIS = ["😄", "❤️", "👍", "🔥", "🎉", "😂", "👏", "🤔", "☕", "💻", "✨", "🙌"];

const SEED_PEOPLE = [
  {
    id: "u_minh",
    name: "Minh Anh",
    role: "Lớp Ứng dụng Web · K23",
    mutual: 8,
    online: true,
    color: "from-sky-500 to-indigo-600",
    coverGradient: "from-sky-600 via-blue-600 to-indigo-700",
    initials: "MA",
    status: "friend",
    bio: "Thích React, UI sạch và cà phê sữa đá buổi sáng.",
    location: "Quận 3, TP. Hồ Chí Minh",
    district: "Quận 3",
    city: "TP. Hồ Chí Minh",
    hometown: "Bình Dương",
    joinedDate: "01/2025",
    lat: 10.7844,
    lng: 106.6844,
    interests: ["React", "UI/UX", "Cà phê", "Chụp ảnh"],
  },
  {
    id: "u_khang",
    name: "Gia Khang",
    role: "Nhóm Frontend · Vite",
    mutual: 12,
    online: true,
    color: "from-emerald-500 to-teal-600",
    coverGradient: "from-emerald-600 via-teal-600 to-cyan-600",
    initials: "GK",
    status: "friend",
    bio: "Code React buổi tối, đá banh cuối tuần.",
    location: "Bình Thạnh, TP. Hồ Chí Minh",
    district: "Bình Thạnh",
    city: "TP. Hồ Chí Minh",
    hometown: "Đồng Nai",
    joinedDate: "09/2024",
    lat: 10.8031,
    lng: 106.7144,
    interests: ["Frontend", "Bóng đá", "Tailwind", "Âm nhạc"],
  },
  {
    id: "u_nhi",
    name: "Thảo Nhi",
    role: "Thiết kế UI/UX",
    mutual: 5,
    online: false,
    color: "from-rose-500 to-pink-600",
    coverGradient: "from-rose-500 via-pink-500 to-fuchsia-600",
    initials: "TN",
    status: "pending_in",
    bio: "Figma enthusiast & mê chụp ảnh phố.",
    location: "Quận 10, TP. Hồ Chí Minh",
    district: "Quận 10",
    city: "TP. Hồ Chí Minh",
    hometown: "Đà Lạt",
    joinedDate: "02/2025",
    lat: 10.7726,
    lng: 106.6679,
    interests: ["Figma", "Thiết kế", "Du lịch", "Trà sữa"],
  },
  {
    id: "u_huy",
    name: "Quốc Huy",
    role: "Backend & PHP",
    mutual: 6,
    online: true,
    color: "from-amber-500 to-orange-600",
    coverGradient: "from-amber-500 via-orange-500 to-rose-600",
    initials: "QH",
    status: "pending_in",
    bio: "Đang vật lộn với API và đồ án môn chuyên đề.",
    location: "TP. Thủ Đức, TP. Hồ Chí Minh",
    district: "TP. Thủ Đức",
    city: "TP. Hồ Chí Minh",
    hometown: "Quảng Ngãi",
    joinedDate: "11/2024",
    lat: 10.8494,
    lng: 106.7716,
    interests: ["Node.js", "PHP", "SQLite", "Game"],
  },
  {
    id: "u_linh",
    name: "Khánh Linh",
    role: "CLB Truyền thông",
    mutual: 4,
    online: false,
    color: "from-violet-500 to-purple-600",
    coverGradient: "from-violet-600 via-purple-600 to-indigo-700",
    initials: "KL",
    status: "none",
    bio: "Ghi lại mọi khoảnh khắc đáng nhớ của lớp.",
    location: "Quận 7, TP. Hồ Chí Minh",
    district: "Quận 7",
    city: "TP. Hồ Chí Minh",
    hometown: "Cần Thơ",
    joinedDate: "03/2025",
    lat: 10.734,
    lng: 106.7218,
    interests: ["Truyền thông", "Video", "K-pop", "Sách"],
  },
  {
    id: "u_nam",
    name: "Hoàng Nam",
    role: "Lớp Ứng dụng Web · K23",
    mutual: 9,
    online: true,
    color: "from-cyan-500 to-blue-600",
    coverGradient: "from-cyan-600 via-blue-600 to-indigo-600",
    initials: "HN",
    status: "none",
    bio: "Fullstack tập sự, sẵn sàng debug cùng anh em.",
    location: "Phú Nhuận, TP. Hồ Chí Minh",
    district: "Phú Nhuận",
    city: "TP. Hồ Chí Minh",
    hometown: "Nha Trang",
    joinedDate: "10/2024",
    lat: 10.7992,
    lng: 106.6803,
    interests: ["Fullstack", "TypeScript", "Chạy bộ", "Cafe"],
  },
  {
    id: "u_bao",
    name: "Trần Quốc Bảo",
    role: "Lớp Ứng dụng Web · K23",
    mutual: 7,
    online: true,
    color: "from-teal-500 to-emerald-600",
    coverGradient: "from-teal-600 via-emerald-600 to-green-700",
    initials: "QB",
    status: "friend",
    bio: "Thích xây dựng component gọn gàng và chia sẻ ghi chú học tập.",
    location: "Tân Bình, TP. Hồ Chí Minh",
    district: "Tân Bình",
    city: "TP. Hồ Chí Minh",
    hometown: "Tiền Giang",
    joinedDate: "08/2024",
    lat: 10.8015,
    lng: 106.6526,
    interests: ["React", "CSS", "Cờ vua"],
  },
  {
    id: "u_thuha",
    name: "Phạm Thu Hà",
    role: "Nhóm UI & Motion",
    mutual: 6,
    online: false,
    color: "from-fuchsia-500 to-rose-500",
    coverGradient: "from-fuchsia-600 via-pink-600 to-rose-500",
    initials: "TH",
    status: "none",
    bio: "Đam mê animation trên web và đang làm việc từ xa ở Đà Nẵng.",
    location: "Hải Châu, Đà Nẵng",
    district: "Hải Châu",
    city: "Đà Nẵng",
    hometown: "Đà Nẵng",
    joinedDate: "01/2025",
    lat: 16.0544,
    lng: 108.2022,
    interests: ["CSS Motion", "Thiết kế", "Biển"],
  },
  {
    id: "u_giahuy",
    name: "Võ Gia Huy",
    role: "Cộng đồng React VN",
    mutual: 3,
    online: true,
    color: "from-indigo-500 to-blue-700",
    coverGradient: "from-indigo-700 via-blue-700 to-sky-600",
    initials: "GH",
    status: "none",
    bio: "Đang thực tập tại Hà Nội, hay chia sẻ kinh nghiệm học web.",
    location: "Cầu Giấy, Hà Nội",
    district: "Cầu Giấy",
    city: "Hà Nội",
    hometown: "Hà Nội",
    joinedDate: "12/2024",
    lat: 21.0285,
    lng: 105.8542,
    interests: ["Next.js", "Open Source", "Nhiếp ảnh"],
  },
];

const SEED_GROUPS = [
  {
    id: "g_web",
    name: "Lớp Ứng dụng Web",
    category: "Học tập",
    members: 48,
    joined: true,
    gradient: "from-blue-600 to-indigo-700",
    description: "Trao đổi bài tập React, Vite, REST API và thông báo lịch học hằng tuần.",
  },
  {
    id: "g_react",
    name: "Cộng đồng React & UI",
    category: "Lập trình",
    members: 132,
    joined: true,
    gradient: "from-emerald-600 to-teal-600",
    description: "Chia sẻ component đẹp, mẹo tối ưu state, Tailwind CSS và thư viện hữu ích.",
  },
  {
    id: "g_php",
    name: "Góc Chuyên đề PHP",
    category: "Học tập",
    members: 36,
    joined: false,
    gradient: "from-violet-600 to-fuchsia-600",
    description: "Hỗ trợ nhau làm đồ án, thiết kế CSDL MySQL và fix lỗi deploy.",
  },
  {
    id: "g_chill",
    name: "Chill & Game Sau Giờ Học",
    category: "Giải trí",
    members: 74,
    joined: false,
    gradient: "from-orange-500 to-rose-600",
    description: "Rủ nhau chơi game, ăn uống, chia sẻ meme và âm nhạc xả stress sau deadline.",
  },
];

const SEED_STORIES = [
  {
    id: "st_1",
    authorId: "u_minh",
    authorName: "Minh Anh",
    initials: "MA",
    avatarColor: "from-sky-500 to-indigo-600",
    time: "18 phút trước",
    type: "text",
    bg: STORY_GRADIENTS[0],
    text: "Ai xong bài tập buổi 5 chưa? Mình vừa nâng cấp xong giao diện tối nhìn xịn cực!",
    caption: "",
    image: "",
    isMine: false,
    reactions: 6,
  },
  {
    id: "st_2",
    authorId: "u_khang",
    authorName: "Gia Khang",
    initials: "GK",
    avatarColor: "from-emerald-500 to-teal-600",
    time: "1 giờ trước",
    type: "image",
    bg: STORY_GRADIENTS[1],
    image: "/post-react.svg",
    text: "",
    caption: "Note nhanh về React Component buổi sáng nay",
    isMine: false,
    reactions: 11,
  },
  {
    id: "st_3",
    authorId: "u_nhi",
    authorName: "Thảo Nhi",
    initials: "TN",
    avatarColor: "from-rose-500 to-pink-600",
    time: "2 giờ trước",
    type: "text",
    bg: STORY_GRADIENTS[2],
    text: "Chiều nay lớp mình làm ly trà sữa không mọi người ơi?",
    caption: "",
    image: "",
    isMine: false,
    reactions: 9,
  },
  {
    id: "st_4",
    authorId: "u_huy",
    authorName: "Quốc Huy",
    initials: "QH",
    avatarColor: "from-amber-500 to-orange-600",
    time: "4 giờ trước",
    type: "image",
    bg: STORY_GRADIENTS[4],
    image: "/post-state.svg",
    text: "",
    caption: "Quản lý state không còn rối nữa!",
    isMine: false,
    reactions: 4,
  },
];

const SEED_CONVERSATIONS = {
  u_minh: [
    {
      id: "m_1",
      fromMe: false,
      text: "Ê, bài buổi 5 bạn làm xong chưa?",
      time: "08:15",
    },
    {
      id: "m_2",
      fromMe: true,
      text: "Đang nâng cấp thành mạng xã hội full tính năng luôn nè!",
      time: "08:17",
    },
    {
      id: "m_3",
      fromMe: false,
      text: "Xịn quá, xong nhớ share mình xem thử nha 🔥",
      time: "08:18",
    },
  ],
  u_khang: [
    {
      id: "m_4",
      fromMe: false,
      text: "Tailwind với lucide-react chạy ngon trên Vite chưa bạn?",
      time: "Hôm qua",
    },
  ],
};

const SEED_NOTIFICATIONS = [
  {
    id: "n_1",
    type: "friend",
    text: "Thảo Nhi đã gửi cho bạn lời mời kết bạn.",
    time: "12 phút trước",
    read: false,
    targetPage: "friends",
  },
  {
    id: "n_2",
    type: "friend",
    text: "Quốc Huy đã gửi cho bạn lời mời kết bạn.",
    time: "38 phút trước",
    read: false,
    targetPage: "friends",
  },
  {
    id: "n_3",
    type: "message",
    text: "Minh Anh đã nhắn tin cho bạn.",
    time: "1 giờ trước",
    read: false,
    targetPage: "messages",
  },
  {
    id: "n_4",
    type: "group",
    text: "Có 2 bài thảo luận mới trong nhóm Lớp Ứng dụng Web.",
    time: "3 giờ trước",
    read: true,
    targetPage: "groups",
  },
];

const EXTRA_SAMPLE_POSTS = [
  {
    id: 900101,
    author: "Minh Anh",
    time: "15 phút trước",
    topic: SAFE_TOPICS[0],
    privacy: "public",
    feeling: "coding",
    hashtags: ["React", "LopWeb", "Buoi5"],
    content:
      "Hôm nay cả nhóm vừa hoàn thiện luồng bình luận lồng nhau và thả 6 loại cảm xúc cho bảng tin lớp. Mọi người thử bấm nút phản hồi hoặc lọc theo #React nhé!",
    image: "/post-components.svg",
    imageAlt: "Sơ đồ component React",
    likes: 18,
    liked: false,
    reaction: "",
    reactions: { like: 11, love: 5, haha: 2 },
    shares: 3,
    saved: false,
    comments: [
      {
        id: 7001,
        author: "Gia Khang",
        content: "Giao diện mượt quá trời luôn!",
        time: "10 phút trước",
        likes: 2,
        liked: false,
        replies: [
          {
            id: 7002,
            author: "Minh Anh",
            content: "Cảm ơn Khang nha, tí mình push lên repo lớp.",
            time: "7 phút trước",
            likes: 1,
            liked: false,
          },
        ],
      },
    ],
  },
];

function resolveAsset(path) {
  if (!path || typeof path !== "string") return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  return publicAssetUrl(path);
}

function getInitials(name = "?") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatTimeNow() {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeComment(comment) {
  return {
    id: comment?.id ?? Date.now() + Math.random(),
    author: typeof comment?.author === "string" ? comment.author : "Thành viên",
    content: typeof comment?.content === "string" ? comment.content : "",
    time: typeof comment?.time === "string" ? comment.time : "Vừa xong",
    likes: Number.isFinite(comment?.likes) ? comment.likes : 0,
    liked: Boolean(comment?.liked),
    replies: Array.isArray(comment?.replies)
      ? comment.replies.map((r) => ({
          id: r?.id ?? Date.now() + Math.random(),
          author: typeof r?.author === "string" ? r.author : "Thành viên",
          content: typeof r?.content === "string" ? r.content : "",
          time: typeof r?.time === "string" ? r.time : "Vừa xong",
          likes: Number.isFinite(r?.likes) ? r.likes : 0,
          liked: Boolean(r?.liked),
        }))
      : [],
  };
}

function normalizePost(post) {
  const sample = initialPosts.find((p) => p.id === post?.id);
  const rawReactions =
    post?.reactions && typeof post.reactions === "object" ? { ...post.reactions } : {};
  const likesCount = Number.isFinite(post?.likes) ? post.likes : 0;
  if (Object.keys(rawReactions).length === 0 && likesCount > 0) {
    rawReactions.like = likesCount;
  }
  const activeReaction =
    typeof post?.reaction === "string" && post.reaction
      ? post.reaction
      : post?.liked
        ? "like"
        : "";
  return {
    id: post?.id ?? Date.now() + Math.random(),
    author: typeof post?.author === "string" ? post.author : sample?.author || "Bạn học",
    time: typeof post?.time === "string" ? post.time : sample?.time || "Vừa xong",
    content: typeof post?.content === "string" ? post.content : sample?.content || "",
    topic: SAFE_TOPICS.includes(post?.topic)
      ? post.topic
      : sample?.topic || SAFE_TOPICS[0],
    likes: likesCount,
    liked: Boolean(post?.liked || activeReaction === "like"),
    reaction: activeReaction,
    reactions: rawReactions,
    shares: Number.isFinite(post?.shares) ? post.shares : 0,
    saved: Boolean(post?.saved),
    privacy: ["public", "friends", "onlyme"].includes(post?.privacy)
      ? post.privacy
      : "public",
    feeling: typeof post?.feeling === "string" ? post.feeling : "",
    hashtags: Array.isArray(post?.hashtags)
      ? post.hashtags.filter((t) => typeof t === "string" && t.trim())
      : [],
    image: typeof post?.image === "string" ? post.image : sample?.image || "",
    imageAlt:
      typeof post?.imageAlt === "string"
        ? post.imageAlt
        : sample?.imageAlt || "Ảnh bài viết",
    location: typeof post?.location === "string" ? post.location : "",
    comments: Array.isArray(post?.comments) ? post.comments.map(normalizeComment) : [],
  };
}

function getDefaultPosts() {
  const base = Array.isArray(initialPosts) ? initialPosts : [];
  const merged = [...EXTRA_SAMPLE_POSTS, ...base];
  return merged.map(normalizePost);
}

function loadUserPosts(userId) {
  try {
    const key = `${POSTS_STORAGE_KEY}:${userId}`;
    let raw = window.localStorage.getItem(key);
    if (!raw) {
      raw = window.localStorage.getItem(POSTS_STORAGE_KEY);
      if (raw) {
        window.localStorage.setItem(key, raw);
        window.localStorage.removeItem(POSTS_STORAGE_KEY);
      }
    }
    if (!raw) return getDefaultPosts();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return getDefaultPosts();
    return parsed.map(normalizePost);
  } catch (err) {
    console.error("Không thể đọc bài viết đã lưu:", err);
    return getDefaultPosts();
  }
}

function getDefaultSocial() {
  return {
    darkMode: false,
    bio: "Học viên Lớp Ứng dụng Web. Yêu thích xây dựng giao diện mượt mà và chia sẻ kiến thức cùng mọi người.",
    school: "Lớp Ứng dụng Web",
    location: DEFAULT_USER_LOCATION.label,
    userLat: DEFAULT_USER_LOCATION.lat,
    userLng: DEFAULT_USER_LOCATION.lng,
    customAvatar: "",
    customCover: "",
    stories: SEED_STORIES,
    people: SEED_PEOPLE,
    groups: SEED_GROUPS,
    conversations: SEED_CONVERSATIONS,
    unread: { u_minh: 1, u_khang: 1 },
    notifications: SEED_NOTIFICATIONS,
  };
}

function loadUserSocial(userId) {
  const defaults = getDefaultSocial();
  try {
    const raw = window.localStorage.getItem(`${SOCIAL_STORAGE_KEY}:${userId}`);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      stories: Array.isArray(parsed.stories) ? parsed.stories : defaults.stories,
      people: Array.isArray(parsed.people)
        ? (() => {
            const byId = new Map(
              parsed.people.map((p) => {
                const seed = SEED_PEOPLE.find((s) => s.id === p.id);
                return [
                  p.id,
                  seed
                    ? {
                        ...seed,
                        ...p,
                        location: p.location || seed.location,
                        district: p.district || seed.district,
                        city: p.city || seed.city,
                        lat: Number.isFinite(p.lat) ? p.lat : seed.lat,
                        lng: Number.isFinite(p.lng) ? p.lng : seed.lng,
                        hometown: p.hometown || seed.hometown,
                        coverGradient: p.coverGradient || seed.coverGradient,
                        interests: Array.isArray(p.interests) && p.interests.length ? p.interests : seed.interests,
                      }
                    : p,
                ];
              }),
            );
            for (const s of SEED_PEOPLE) {
              if (!byId.has(s.id)) byId.set(s.id, s);
            }
            return Array.from(byId.values());
          })()
        : defaults.people,
      groups: Array.isArray(parsed.groups) ? parsed.groups : defaults.groups,
      conversations:
        parsed.conversations && typeof parsed.conversations === "object"
          ? parsed.conversations
          : defaults.conversations,
      unread:
        parsed.unread && typeof parsed.unread === "object"
          ? parsed.unread
          : defaults.unread,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : defaults.notifications,
    };
  } catch (err) {
    console.error("Không thể đọc dữ liệu xã hội:", err);
    return defaults;
  }
}

function extractHashtags(text = "") {
  const matches = text.match(/#([A-Za-zÀ-ỹ0-9_]+)/g) || [];
  return [...new Set(matches.map((m) => m.slice(1)))];
}

function totalReactionsCount(post) {
  const map = post.reactions || {};
  const sum = Object.values(map).reduce((acc, val) => acc + (Number(val) || 0), 0);
  return Math.max(sum, Number(post.likes) || 0);
}

function totalCommentsCount(post) {
  return (post.comments || []).reduce(
    (acc, c) => acc + 1 + (Array.isArray(c.replies) ? c.replies.length : 0),
    0,
  );
}

function topReactionEmojis(post) {
  return Object.entries(post.reactions || {})
    .filter(([, count]) => Number(count) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3)
    .map(([key]) => REACTIONS.find((r) => r.key === key)?.emoji)
    .filter(Boolean);
}

function PersonAvatar({ person, src, name, size = "md", online = false }) {
  const sizeClass =
    size === "sm"
      ? "w-8 h-8 text-xs"
      : size === "lg"
        ? "w-14 h-14 text-lg"
        : size === "xl"
          ? "w-24 h-24 text-2xl"
          : "w-10 h-10 text-sm";

  return (
    <div className={`relative shrink-0 ${sizeClass}`}>
      {src ? (
        <img
          src={resolveAsset(src)}
          alt={name || person?.name || "Avatar"}
          className="w-full h-full rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
        />
      ) : (
        <div
          className={`w-full h-full rounded-full bg-gradient-to-br ${
            person?.color || "from-blue-500 to-indigo-600"
          } text-white font-semibold flex items-center justify-center select-none`}
        >
          {person?.initials || getInitials(name || "?")}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
      )}
    </div>
  );
}

function HighlightedContent({ text, onTagClick }) {
  if (!text) return null;
  const parts = text.split(/(#[A-Za-zÀ-ỹ0-9_]+)/g);
  return (
    <p className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words">
      {parts.map((part, idx) =>
        part.startsWith("#") && part.length > 1 ? (
          <button
            key={idx}
            type="button"
            onClick={() => onTagClick(part.slice(1))}
            className="text-blue-600 dark:text-blue-400 font-medium hover:underline inline"
          >
            {part}
          </button>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </p>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [posts, setPosts] = useState([]);
  const [postsUserId, setPostsUserId] = useState("");
  const [social, setSocial] = useState(getDefaultSocial);
  const [storageError, setStorageError] = useState(false);

  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash.startsWith("member/")) return "member";
    return ["home", "friends", "groups", "messages", "map", "profile"].includes(hash)
      ? hash
      : "home";
  });
  const [selectedMemberId, setSelectedMemberId] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return hash.startsWith("member/") ? hash.slice(7) : null;
  });
  const [mapFocusId, setMapFocusId] = useState(null);
  const [draftLocation, setDraftLocation] = useState("");

  // Feed filters
  const [feedTab, setFeedTab] = useState("latest");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [activeTag, setActiveTag] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Composer state
  const [draft, setDraft] = useState("");
  const [draftTopic, setDraftTopic] = useState(SAFE_TOPICS[0]);
  const [draftPrivacy, setDraftPrivacy] = useState("public");
  const [draftFeeling, setDraftFeeling] = useState("");
  const [draftImage, setDraftImage] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [showEmojiComposer, setShowEmojiComposer] = useState(false);

  // Post interactions UI
  const [openReactionPostId, setOpenReactionPostId] = useState(null);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [openMenuPostId, setOpenMenuPostId] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  // Header dropdowns
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Stories UI
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [storyPaused, setStoryPaused] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [storyForm, setStoryForm] = useState({
    type: "text",
    text: "",
    bg: STORY_GRADIENTS[0],
    image: "",
    caption: "",
  });

  // Friends / Groups / Messages / Profile UI
  const [friendsTab, setFriendsTab] = useState("requests");
  const [friendSearch, setFriendSearch] = useState("");
  const [groupsTab, setGroupsTab] = useState("all");
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupForm, setGroupForm] = useState({
    name: "",
    category: "Học tập",
    description: "",
  });
  const [activeChatId, setActiveChatId] = useState("u_minh");
  const [chatDraft, setChatDraft] = useState("");
  const [chatImage, setChatImage] = useState("");
  const [chatSearch, setChatSearch] = useState("");
  const [showChatEmoji, setShowChatEmoji] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const [profileTab, setProfileTab] = useState("posts");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ bio: "", school: "", location: "" });

  // Confirmation modal & toast
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const replyTimerRef = useRef(null);
  const chatEndRef = useRef(null);
  const chatScrollRef = useRef(null);
  const fileInputPostRef = useRef(null);
  const fileInputStoryRef = useRef(null);
  const fileInputChatRef = useRef(null);
  const fileInputAvatarRef = useRef(null);
  const fileInputCoverRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  const persistPosts = useCallback(
    (nextPosts) => {
      setPosts(nextPosts);
      if (!user) return;
      try {
        window.localStorage.setItem(
          `${POSTS_STORAGE_KEY}:${user.id}`,
          JSON.stringify(nextPosts),
        );
        setStorageError(false);
      } catch (err) {
        console.error("Không thể lưu bài viết:", err);
        setStorageError(true);
        showToast("Bộ nhớ trình duyệt đầy, hãy dùng ảnh nhẹ hơn!", "error");
      }
    },
    [user, showToast],
  );

  const persistSocial = useCallback(
    (updater) => {
      setSocial((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        if (user) {
          try {
            window.localStorage.setItem(
              `${SOCIAL_STORAGE_KEY}:${user.id}`,
              JSON.stringify(next),
            );
            setStorageError(false);
          } catch (err) {
            console.error("Không thể lưu dữ liệu:", err);
            setStorageError(true);
          }
        }
        return next;
      });
    },
    [user],
  );

  const pushNotification = useCallback(
    (type, text, targetPage = "home") => {
      persistSocial((prev) => ({
        ...prev,
        notifications: [
          {
            id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type,
            text,
            time: formatTimeNow(),
            read: false,
            targetPage,
          },
          ...prev.notifications,
        ].slice(0, 30),
      }));
    },
    [persistSocial],
  );

  const setAuthenticatedUser = useCallback((nextUser) => {
    if (nextUser) {
      setPosts(loadUserPosts(nextUser.id));
      setSocial(loadUserSocial(nextUser.id));
      setPostsUserId(nextUser.id);
      setStorageError(false);
    } else {
      setPosts([]);
      setPostsUserId("");
    }
    setUser(nextUser);
  }, []);

  const restoreSession = useCallback(
    async (isRetry = false) => {
      if (isRetry) {
        setAuthLoading(true);
        setAuthError("");
      }
      try {
        setAuthenticatedUser(await getCurrentUser());
      } catch (error) {
        setAuthError(
          error.message || "Không thể kết nối máy chủ. Hãy kiểm tra backend đang chạy.",
        );
      } finally {
        setAuthLoading(false);
      }
    },
    [setAuthenticatedUser],
  );

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((restoredUser) => {
        if (active) {
          setAuthenticatedUser(restoredUser);
          setAuthError("");
        }
      })
      .catch((error) => {
        if (active) {
          setAuthError(
            error.message || "Không thể kết nối máy chủ. Hãy kiểm tra backend đang chạy.",
          );
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setAuthenticatedUser]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    async function syncSocialState() {
      try {
        const state = await getSocialState();
        if (!active) return;
        const serverPeople = Array.isArray(state.people) ? state.people : [];
        const serverConversations =
          state.conversations && typeof state.conversations === "object"
            ? state.conversations
            : {};
        setSocial((prev) => ({
          ...prev,
          people: [
            ...prev.people.filter((person) => person.id.startsWith("u_")),
            ...serverPeople,
          ],
          conversations: {
            ...prev.conversations,
            ...serverConversations,
          },
        }));
      } catch (error) {
        console.error("Không thể đồng bộ dữ liệu xã hội:", error);
      }
    }

    syncSocialState();
    const timer = window.setInterval(syncSocialState, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

  // Dark mode sync on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", Boolean(social.darkMode));
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [social.darkMode]);

  // Sync page with hash
  useEffect(() => {
    function onHashChange() {
      const hash = window.location.hash.replace("#", "");
      if (hash.startsWith("member/")) {
        setSelectedMemberId(hash.slice(7));
        setCurrentPage("member");
      } else if (["home", "friends", "groups", "messages", "map", "profile"].includes(hash)) {
        setCurrentPage(hash);
      }
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Close overlays with Escape
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        setActiveStoryIndex(null);
        setShowCreateStory(false);
        setShowCreateGroup(false);
        setShowEditProfile(false);
        setEditingPost(null);
        setLightboxImage(null);
        setConfirmState(null);
        setShowNotifMenu(false);
        setShowUserMenu(false);
        setOpenMenuPostId(null);
        setOpenReactionPostId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auto-advance Story Viewer
  useEffect(() => {
    if (activeStoryIndex === null || storyPaused) return;
    const interval = window.setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          if (activeStoryIndex < social.stories.length - 1) {
            setActiveStoryIndex(activeStoryIndex + 1);
            return 0;
          }
          setActiveStoryIndex(null);
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [activeStoryIndex, storyPaused, social.stories.length]);

  // Scroll chat to bottom
  useEffect(() => {
    if (currentPage === "messages") {
      const pane = chatScrollRef.current;
      if (pane) pane.scrollTop = pane.scrollHeight;
    }
  }, [currentPage, activeChatId, social.conversations]);

  // Document title
  useEffect(() => {
    const titles = {
      home: "Bảng tin - Letters Social",
      friends: "Bạn bè - Letters Social",
      groups: "Nhóm - Letters Social",
      messages: "Tin nhắn - Letters Social",
      map: "Bản đồ cộng đồng - Letters Social",
      member: "Trang cá nhân - Letters Social",
      profile: `${user?.name || "Hồ sơ"} - Letters Social`,
    };
    document.title = !user ? "Đăng nhập - Letters Social" : titles[currentPage] || "Letters Social";
  }, [currentPage, user]);

  function navigateTo(page) {
    setCurrentPage(page);
    setShowNotifMenu(false);
    setShowUserMenu(false);
    setOpenMenuPostId(null);
    window.location.hash = page === "member" && selectedMemberId ? `member/${selectedMemberId}` : page;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function findPersonByRef(ref) {
    if (!ref) return null;
    if (typeof ref === "object" && ref.id) return ref;
    const raw = String(ref).trim().toLowerCase();
    return (
      social.people.find((p) => p.id === ref) ||
      social.people.find((p) => p.name.toLowerCase() === raw) ||
      social.people.find(
        (p) =>
          raw.endsWith(` ${p.name.toLowerCase()}`) ||
          p.name.toLowerCase().endsWith(` ${raw}`),
      ) ||
      null
    );
  }

  function viewMemberProfile(personOrNameOrId) {
    if (!personOrNameOrId) return;
    if (user && typeof personOrNameOrId === "string" && personOrNameOrId.trim() === user.name) {
      navigateTo("profile");
      return;
    }
    const found = findPersonByRef(personOrNameOrId);
    if (!found) return;
    setSelectedMemberId(found.id);
    setCurrentPage("member");
    setShowNotifMenu(false);
    setShowUserMenu(false);
    setOpenMenuPostId(null);
    window.location.hash = `member/${found.id}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMapWithFocus(personId = null) {
    setMapFocusId(personId);
    navigateTo("map");
  }

  async function handleLogin(credentials) {
    const signedInUser = await loginAccount(credentials);
    setAuthenticatedUser(signedInUser);
    setAuthError("");
  }

  async function handleRegister(credentials) {
    const signedInUser = await registerAccount(credentials);
    setAuthenticatedUser(signedInUser);
    setAuthError("");
  }

  async function handleLogout() {
    setLoggingOut(true);
    setSessionError("");
    try {
      await logoutAccount();
      setAuthenticatedUser(null);
    } catch (error) {
      setSessionError(error.message || "Không thể đăng xuất. Vui lòng thử lại.");
    } finally {
      setLoggingOut(false);
    }
  }

  function handleReadImageFile(file, onLoaded) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Vui lòng chọn đúng file hình ảnh.", "error");
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      showToast("Ảnh lớn hơn 1.8MB, hãy chọn ảnh nhẹ hơn để lưu ổn định.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onLoaded(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  // Post Actions
  function handleCreatePost(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content && !draftImage.trim()) return;

    const newPost = {
      id: Date.now(),
      author: user.name,
      time: formatTimeNow(),
      content,
      topic: draftTopic,
      privacy: draftPrivacy,
      feeling: draftFeeling,
      hashtags: extractHashtags(content),
      image: draftImage.trim(),
      imageAlt: `Ảnh từ ${user.name}`,
      location: draftLocation || social.location,
      likes: 0,
      liked: false,
      reaction: "",
      reactions: {},
      shares: 0,
      saved: false,
      comments: [],
    };
    persistPosts([newPost, ...posts]);
    setDraft("");
    setDraftImage("");
    setDraftFeeling("");
    setDraftLocation("");
    setShowImageInput(false);
    setShowFeelingPicker(false);
    setShowEmojiComposer(false);
    pushNotification("post", "Bạn đã đăng một bài viết mới lên bảng tin.", "home");
    showToast("Đã đăng bài viết!");
  }

  function handleReaction(postId, reactionKey) {
    setOpenReactionPostId(null);
    const nextPosts = posts.map((post) => {
      if (post.id !== postId) return post;
      const prev = post.reaction || "";
      const map = { ...(post.reactions || {}) };
      if (prev) {
        map[prev] = Math.max(0, (Number(map[prev]) || 0) - 1);
      }
      if (prev === reactionKey) {
        return {
          ...post,
          reaction: "",
          liked: false,
          likes: Math.max(0, post.likes - 1),
          reactions: map,
        };
      }
      map[reactionKey] = (Number(map[reactionKey]) || 0) + 1;
      return {
        ...post,
        reaction: reactionKey,
        liked: reactionKey === "like",
        likes: prev ? post.likes : post.likes + 1,
        reactions: map,
      };
    });
    persistPosts(nextPosts);
  }

  function handleToggleSave(postId) {
    let savedNow = false;
    persistPosts(
      posts.map((post) => {
        if (post.id !== postId) return post;
        savedNow = !post.saved;
        return { ...post, saved: savedNow };
      }),
    );
    setOpenMenuPostId(null);
    showToast(savedNow ? "Đã lưu bài viết." : "Đã bỏ lưu bài viết.");
  }

  function handleShare(post) {
    persistPosts(
      posts.map((p) =>
        p.id === post.id ? { ...p, shares: (Number(p.shares) || 0) + 1 } : p,
      ),
    );
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(`${post.author}: ${post.content}`)
        .catch(() => {});
    }
    showToast("Đã chia sẻ và sao chép nội dung bài viết!");
  }

  function handleCopyPost(post) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(`${post.author}: ${post.content}`)
        .then(() => showToast("Đã sao chép nội dung!"))
        .catch(() => showToast("Không thể sao chép trên trình duyệt này.", "error"));
    } else {
      showToast("Đã sao chép nội dung!");
    }
    setOpenMenuPostId(null);
  }

  function handleSaveEditPost(e) {
    e.preventDefault();
    if (!editingPost) return;
    const text = editingPost.content.trim();
    if (!text) return;
    persistPosts(
      posts.map((p) =>
        p.id === editingPost.id
          ? {
              ...p,
              content: text,
              topic: editingPost.topic,
              privacy: editingPost.privacy,
              hashtags: extractHashtags(text),
            }
          : p,
      ),
    );
    setEditingPost(null);
    showToast("Đã cập nhật bài viết!");
  }

  function requestDeletePost(postId) {
    setOpenMenuPostId(null);
    setConfirmState({
      title: "Xóa bài viết này?",
      message: "Bài viết sẽ bị xóa khỏi bảng tin và không thể hoàn tác.",
      confirmLabel: "Xóa bài",
      danger: true,
      onConfirm: () => {
        persistPosts(posts.filter((p) => p.id !== postId));
        setConfirmState(null);
        showToast("Đã xóa bài viết.");
      },
    });
  }

  function handleAddComment(postId) {
    const content = (commentDrafts[postId] || "").trim();
    if (!content) return;
    persistPosts(
      posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...(post.comments || []),
                {
                  id: Date.now(),
                  author: user.name,
                  content,
                  time: formatTimeNow(),
                  likes: 0,
                  liked: false,
                  replies: [],
                },
              ],
            }
          : post,
      ),
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    showToast("Đã gửi bình luận!");
  }

  function handleAddReply(postId, commentId) {
    const text = replyDraft.trim();
    if (!text) return;
    persistPosts(
      posts.map((post) =>
        post.id !== postId
          ? post
          : {
              ...post,
              comments: (post.comments || []).map((c) =>
                c.id !== commentId
                  ? c
                  : {
                      ...c,
                      replies: [
                        ...(c.replies || []),
                        {
                          id: Date.now(),
                          author: user.name,
                          content: text,
                          time: formatTimeNow(),
                          likes: 0,
                          liked: false,
                        },
                      ],
                    },
              ),
            },
      ),
    );
    setReplyingTo(null);
    setReplyDraft("");
    showToast("Đã trả lời bình luận!");
  }

  function handleLikeComment(postId, commentId, replyId = null) {
    persistPosts(
      posts.map((post) =>
        post.id !== postId
          ? post
          : {
              ...post,
              comments: (post.comments || []).map((c) => {
                if (c.id !== commentId) return c;
                if (replyId === null) {
                  const liked = !c.liked;
                  return {
                    ...c,
                    liked,
                    likes: Math.max(0, (c.likes || 0) + (liked ? 1 : -1)),
                  };
                }
                return {
                  ...c,
                  replies: (c.replies || []).map((r) => {
                    if (r.id !== replyId) return r;
                    const liked = !r.liked;
                    return {
                      ...r,
                      liked,
                      likes: Math.max(0, (r.likes || 0) + (liked ? 1 : -1)),
                    };
                  }),
                };
              }),
            },
      ),
    );
  }

  function handleDeleteComment(postId, commentId, replyId = null) {
    persistPosts(
      posts.map((post) =>
        post.id !== postId
          ? post
          : {
              ...post,
              comments:
                replyId === null
                  ? (post.comments || []).filter((c) => c.id !== commentId)
                  : (post.comments || []).map((c) =>
                      c.id !== commentId
                        ? c
                        : {
                            ...c,
                            replies: (c.replies || []).filter((r) => r.id !== replyId),
                          },
                    ),
            },
      ),
    );
    showToast("Đã xóa bình luận.");
  }

  // Stories Actions
  function handleCreateStory(e) {
    e.preventDefault();
    if (storyForm.type === "text" && !storyForm.text.trim()) return;
    if (storyForm.type === "image" && !storyForm.image.trim()) return;
    const newStory = {
      id: `st_${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      initials: getInitials(user.name),
      avatarColor: "from-blue-600 to-indigo-600",
      time: "Vừa xong",
      type: storyForm.type,
      bg: storyForm.bg,
      text: storyForm.text.trim(),
      image: storyForm.image.trim(),
      caption: storyForm.caption.trim(),
      isMine: true,
      reactions: 0,
    };
    persistSocial((prev) => ({ ...prev, stories: [newStory, ...prev.stories] }));
    setStoryForm({
      type: "text",
      text: "",
      bg: STORY_GRADIENTS[0],
      image: "",
      caption: "",
    });
    setShowCreateStory(false);
    showToast("Đã đăng tin mới!");
  }

  function handleReactStory(storyId) {
    persistSocial((prev) => ({
      ...prev,
      stories: prev.stories.map((st) =>
        st.id === storyId ? { ...st, reactions: (st.reactions || 0) + 1 } : st,
      ),
    }));
    showToast("Đã thả tim tin!");
  }

  function handleDeleteStory(storyId) {
    persistSocial((prev) => ({
      ...prev,
      stories: prev.stories.filter((st) => st.id !== storyId),
    }));
    setActiveStoryIndex(null);
    showToast("Đã xóa tin.");
  }

  // Friends Actions
  async function updateFriendStatus(personId, nextStatus, toastMsg, notifText) {
    const person = social.people.find((p) => p.id === personId);
    const isServerPerson = person && !person.id.startsWith("u_");
    if (isServerPerson) {
      try {
        let action = "request";
        if (nextStatus === "none") {
          if (person.status === "pending_out") action = "cancel";
          else if (person.status === "pending_in") action = "reject";
          else if (person.status === "friend") action = "remove";
        }
        await updateFriendship(personId, action);
        const state = await getSocialState();
        const serverPeople = Array.isArray(state.people) ? state.people : [];
        setSocial((prev) => ({
          ...prev,
          people: [
            ...prev.people.filter((p) => p.id.startsWith("u_")),
            ...serverPeople,
          ],
          conversations: {
            ...prev.conversations,
            ...(state.conversations || {}),
          },
        }));
      } catch (error) {
        showToast(error.message || "Không thể cập nhật bạn bè.", "error");
        return;
      }
    }
    persistSocial((prev) => ({
      ...prev,
      people: prev.people.map((p) =>
        p.id === personId ? { ...p, status: nextStatus } : p,
      ),
    }));
    if (notifText) pushNotification("friend", notifText, "friends");
    if (toastMsg) showToast(toastMsg);
  }

  function openChatWith(personId) {
    setActiveChatId(personId);
    setMobileChatOpen(true);
    persistSocial((prev) => ({
      ...prev,
      unread: { ...prev.unread, [personId]: 0 },
    }));
    navigateTo("messages");
  }

  // Groups Actions
  function handleToggleGroup(groupId) {
    let joinedNow = false;
    let groupName = "";
    persistSocial((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        joinedNow = !g.joined;
        groupName = g.name;
        return {
          ...g,
          joined: joinedNow,
          members: Math.max(1, g.members + (joinedNow ? 1 : -1)),
        };
      }),
    }));
    if (joinedNow) {
      pushNotification("group", `Bạn đã tham gia nhóm ${groupName}.`, "groups");
      showToast(`Đã tham gia ${groupName}!`);
    } else {
      showToast(`Đã rời nhóm ${groupName}.`);
    }
  }

  function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupForm.name.trim()) return;
    const gradients = [
      "from-blue-600 to-cyan-600",
      "from-emerald-600 to-lime-600",
      "from-purple-600 to-pink-600",
      "from-amber-500 to-red-600",
    ];
    const newGroup = {
      id: `g_${Date.now()}`,
      name: groupForm.name.trim(),
      category: groupForm.category,
      description:
        groupForm.description.trim() || "Cộng đồng mới được tạo trên Letters Social.",
      members: 1,
      joined: true,
      gradient: gradients[Math.floor(Math.random() * gradients.length)],
    };
    persistSocial((prev) => ({ ...prev, groups: [newGroup, ...prev.groups] }));
    setGroupForm({ name: "", category: "Học tập", description: "" });
    setShowCreateGroup(false);
    pushNotification("group", `Bạn đã tạo nhóm mới: ${newGroup.name}.`, "groups");
    showToast("Đã tạo nhóm mới!");
  }

  // Messages Actions
  async function handleSendMessage(e) {
    if (e) e.preventDefault();
    const text = chatDraft.trim();
    const img = chatImage.trim();
    if (!text && !img) return;
    const targetPerson = social.people.find((p) => p.id === activeChatId);
    const targetId = activeChatId;

    if (targetPerson && !targetPerson.id.startsWith("u_")) {
      try {
        await sendSocialMessage(targetId, text, img);
        const state = await getSocialState();
        setSocial((prev) => ({
          ...prev,
          conversations: {
            ...prev.conversations,
            ...(state.conversations || {}),
          },
        }));
        setChatDraft("");
        setChatImage("");
        setShowChatEmoji(false);
        return;
      } catch (error) {
        showToast(error.message || "Không thể gửi tin nhắn.", "error");
        return;
      }
    }

    persistSocial((prev) => ({
      ...prev,
      conversations: {
        ...prev.conversations,
        [targetId]: [
          ...(prev.conversations[targetId] || []),
          {
            id: `m_${Date.now()}`,
            fromMe: true,
            text,
            image: img,
            time: formatTimeNow(),
          },
        ],
      },
      unread: { ...prev.unread, [targetId]: 0 },
    }));
    setChatDraft("");
    setChatImage("");
    setShowChatEmoji(false);

    if (targetPerson) {
      const autoReplies = [
        "Okela nha! Mình xem xong rồi trả lời bạn liền 👍",
        "Đỉnh quá bạn ơi, để mình thử theo cách đó!",
        "Chuẩn luôn, chiều nay rảnh trao đổi tiếp nhé 😄",
        "Cảm ơn bạn đã chia sẻ nha!",
      ];
      const chosen = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = window.setTimeout(() => {
        persistSocial((prev) => ({
          ...prev,
          conversations: {
            ...prev.conversations,
            [targetId]: [
              ...(prev.conversations[targetId] || []),
              {
                id: `m_reply_${Date.now()}`,
                fromMe: false,
                text: chosen,
                time: formatTimeNow(),
              },
            ],
          },
        }));
      }, 1200);
    }
  }

  // Reset Sample Data
  function requestResetData() {
    setShowUserMenu(false);
    setConfirmState({
      title: "Khôi phục dữ liệu mẫu?",
      message:
        "Toàn bộ bài viết, tin nhắn, bạn bè, nhóm và thông báo sẽ được đặt lại như ban đầu.",
      confirmLabel: "Khôi phục",
      danger: true,
      onConfirm: () => {
        persistPosts(getDefaultPosts());
        persistSocial(getDefaultSocial());
        setConfirmState(null);
        showToast("Đã khôi phục dữ liệu mẫu!");
      },
    });
  }

  // Derived data
  const userAvatarSrc = social.customAvatar || "/profile-avatar.svg";
  const userCoverSrc = social.customCover || "/profile-cover.svg";
  const friendNames = useMemo(
    () =>
      new Set(
        social.people.filter((p) => p.status === "friend").map((p) => p.name),
      ),
    [social.people],
  );
  const friendsCount = useMemo(
    () => social.people.filter((p) => p.status === "friend").length,
    [social.people],
  );
  const pendingInCount = useMemo(
    () => social.people.filter((p) => p.status === "pending_in").length,
    [social.people],
  );
  const unreadMessagesTotal = useMemo(
    () =>
      Object.values(social.unread || {}).reduce(
        (acc, v) => acc + (Number(v) || 0),
        0,
      ),
    [social.unread],
  );
  const unreadNotifCount = useMemo(
    () => social.notifications.filter((n) => !n.read).length,
    [social.notifications],
  );
  const totalLikesReceived = useMemo(
    () =>
      posts
        .filter((p) => p.author === user?.name)
        .reduce((acc, p) => acc + totalReactionsCount(p), 0),
    [posts, user?.name],
  );
  const trendingTags = useMemo(() => {
    const counts = {};
    posts.forEach((p) => {
      const tags = [...(p.hashtags || []), ...extractHashtags(p.content)];
      [...new Set(tags)].forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = posts.filter((post) => {
      if (selectedTopic !== "Tất cả" && post.topic !== selectedTopic) return false;
      if (activeTag) {
        const tags = [...(post.hashtags || []), ...extractHashtags(post.content)].map((t) =>
          t.toLowerCase(),
        );
        if (!tags.includes(activeTag.toLowerCase())) return false;
      }
      if (q) {
        const hay = `${post.author} ${post.content} ${post.topic} ${(post.hashtags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (feedTab === "friends") {
        return post.author === user?.name || friendNames.has(post.author);
      }
      if (feedTab === "mine") return post.author === user?.name;
      if (feedTab === "saved") return Boolean(post.saved);
      return true;
    });
    if (feedTab === "popular") {
      list = [...list].sort(
        (a, b) =>
          totalReactionsCount(b) +
          totalCommentsCount(b) * 2 -
          (totalReactionsCount(a) + totalCommentsCount(a) * 2),
      );
    }
    return list;
  }, [posts, selectedTopic, activeTag, searchQuery, feedTab, user?.name, friendNames]);

  const myPosts = useMemo(
    () => posts.filter((p) => p.author === user?.name),
    [posts, user?.name],
  );
  const savedPosts = useMemo(() => posts.filter((p) => p.saved), [posts]);
  const myImages = useMemo(
    () => myPosts.filter((p) => Boolean(p.image)),
    [myPosts],
  );

  // Loading & Auth screens (preserve original project classes)
  if (authLoading || (user && postsUserId !== user.id)) {
    return (
      <main className="auth-loading" role="status">
        Đang tải tài khoản...
      </main>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage
          onLogin={handleLogin}
          onRegister={handleRegister}
          serviceError={authError}
          onRetry={() => restoreSession(true)}
        />
        <Footer />
      </>
    );
  }

  function renderPostCard(post) {
    const isMine = post.author === user.name;
    const personObj = !isMine ? findPersonByRef(post.author) : null;
    const postLocationLabel = post.location || (isMine ? social.location : personObj?.location || "");
    const activeReactionObj = REACTIONS.find((r) => r.key === post.reaction);
    const feelingObj = FEELINGS.find((f) => f.key === post.feeling);
    const privacyObj =
      PRIVACY_OPTIONS.find((pr) => pr.key === post.privacy) || PRIVACY_OPTIONS[0];
    const PrivacyIcon = privacyObj.icon;
    const reactCount = totalReactionsCount(post);
    const commCount = totalCommentsCount(post);
    const topEmojis = topReactionEmojis(post);
    const isCommentsOpen = Boolean(expandedComments[post.id]);

    return (
      <article
        key={post.id}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-visible transition-colors"
      >
        {/* Header */}
        <div className="p-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (isMine ? navigateTo("profile") : viewMemberProfile(post.author))}
              className="shrink-0 rounded-full hover:opacity-90 transition-opacity"
              title={`Xem trang cá nhân của ${post.author}`}
            >
              <PersonAvatar
                person={personObj}
                src={isMine ? userAvatarSrc : ""}
                name={post.author}
                online={Boolean(personObj?.online)}
              />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => (isMine ? navigateTo("profile") : viewMemberProfile(post.author))}
                  className="font-semibold text-[15px] text-slate-900 dark:text-white truncate hover:text-blue-600 dark:hover:text-blue-400 hover:underline text-left"
                >
                  {post.author}
                </button>
                {feelingObj && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    đang cảm thấy {feelingObj.emoji} {feelingObj.label}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span>{post.time}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1" title={privacyObj.label}>
                  <PrivacyIcon className="w-3 h-3" />
                </span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-medium">
                  {post.topic}
                </span>
                {postLocationLabel && (
                  <>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() =>
                        personObj ? openMapWithFocus(personObj.id) : navigateTo("map")
                      }
                      className="inline-flex items-center gap-1 text-rose-500 hover:underline truncate max-w-[170px]"
                      title={`Xem ${postLocationLabel} trên bản đồ`}
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{postLocationLabel}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenuPostId((cur) => (cur === post.id ? null : post.id))
              }
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Tùy chọn bài viết"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {openMenuPostId === post.id && (
              <div className="absolute right-0 top-10 z-30 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 text-sm">
                <button
                  type="button"
                  onClick={() => handleToggleSave(post.id)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700/70"
                >
                  <Bookmark
                    className={`w-4 h-4 ${post.saved ? "fill-amber-500 text-amber-500" : ""}`}
                  />
                  <span>{post.saved ? "Bỏ lưu bài viết" : "Lưu bài viết"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyPost(post)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700/70"
                >
                  <Copy className="w-4 h-4" />
                  <span>Sao chép nội dung</span>
                </button>
                {isMine && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuPostId(null);
                        setEditingPost({
                          id: post.id,
                          content: post.content,
                          topic: post.topic,
                          privacy: post.privacy,
                        });
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700/70"
                    >
                      <Pencil className="w-4 h-4" />
                      <span>Chỉnh sửa bài viết</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeletePost(post.id)}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Xóa bài viết</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="px-4 pb-3 space-y-3">
          <HighlightedContent
            text={post.content}
            onTagClick={(tag) => {
              setActiveTag(tag);
              setCurrentPage("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          {post.image && (
            <button
              type="button"
              onClick={() => setLightboxImage({ src: resolveAsset(post.image), alt: post.imageAlt })}
              className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 block"
            >
              <img
                src={resolveAsset(post.image)}
                alt={post.imageAlt || "Ảnh bài viết"}
                className="w-full max-h-[460px] object-cover hover:scale-[1.01] transition-transform"
              />
            </button>
          )}
        </div>

        {/* Stats */}
        {(reactCount > 0 || commCount > 0 || post.shares > 0) && (
          <div className="px-4 py-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/70">
            <div className="flex items-center gap-1.5">
              {topEmojis.length > 0 && (
                <span className="flex -space-x-1">
                  {topEmojis.map((em, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-white dark:border-slate-900 text-[11px]"
                    >
                      {em}
                    </span>
                  ))}
                </span>
              )}
              {reactCount > 0 && <span>{reactCount} cảm xúc</span>}
            </div>
            <div className="flex items-center gap-3">
              {commCount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                  }
                  className="hover:underline"
                >
                  {commCount} bình luận
                </button>
              )}
              {post.shares > 0 && <span>{post.shares} lượt chia sẻ</span>}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="px-2 py-1.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-4 gap-1 relative">
          <div
            className="relative"
            onMouseEnter={() => setOpenReactionPostId(post.id)}
            onMouseLeave={() => setOpenReactionPostId(null)}
          >
            {openReactionPostId === post.id && (
              <div className="absolute -top-12 left-0 z-30 flex items-center gap-1 px-2 py-1.5 rounded-full bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700">
                {REACTIONS.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => handleReaction(post.id, r.key)}
                    title={r.label}
                    className="w-8 h-8 rounded-full hover:scale-125 transition-transform flex items-center justify-center text-lg"
                  >
                    {r.emoji}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => handleReaction(post.id, post.reaction || "like")}
              className={`w-full py-2 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium transition-colors ${
                activeReactionObj
                  ? `${activeReactionObj.color} bg-slate-50 dark:bg-slate-800/70`
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span className="text-base leading-none">
                {activeReactionObj ? activeReactionObj.emoji : "👍"}
              </span>
              <span className="hidden sm:inline">
                {activeReactionObj ? activeReactionObj.label : "Thích"}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
            }
            className="py-2 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Bình luận</span>
          </button>

          <button
            type="button"
            onClick={() => handleShare(post)}
            className="py-2 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Chia sẻ</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleSave(post.id)}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium ${
              post.saved
                ? "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${post.saved ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">{post.saved ? "Đã lưu" : "Lưu"}</span>
          </button>
        </div>

        {/* Comments section */}
        {isCommentsOpen && (
          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 rounded-b-2xl space-y-3">
            {/* Add comment */}
            <div className="flex items-start gap-2.5">
              <PersonAvatar src={userAvatarSrc} name={user.name} size="sm" />
              <div className="flex-1 flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2">
                <input
                  type="text"
                  value={commentDrafts[post.id] || ""}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment(post.id);
                    }
                  }}
                  placeholder="Viết bình luận của bạn..."
                  className="flex-1 text-sm outline-none bg-transparent text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => handleAddComment(post.id)}
                  disabled={!(commentDrafts[post.id] || "").trim()}
                  className="text-blue-600 dark:text-blue-400 disabled:opacity-40 p-1"
                  aria-label="Gửi bình luận"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Comments list */}
            {(post.comments || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-1">
                Chưa có bình luận nào. Hãy mở lời đầu tiên!
              </p>
            ) : (
              <div className="space-y-3">
                {post.comments.map((comment) => {
                  const isMyComment = comment.author === user.name;
                  const cPerson = social.people.find((p) => p.name === comment.author);
                  return (
                    <div key={comment.id} className="space-y-2">
                      <div className="flex items-start gap-2.5">
                        <PersonAvatar
                          person={cPerson}
                          src={isMyComment ? userAvatarSrc : ""}
                          name={comment.author}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="inline-block max-w-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl px-3 py-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                              {comment.author}
                            </span>
                            <p className="text-sm text-slate-800 dark:text-slate-200 break-words">
                              {comment.content}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 mt-1 px-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>{comment.time}</span>
                            <button
                              type="button"
                              onClick={() => handleLikeComment(post.id, comment.id)}
                              className={`font-semibold hover:underline ${
                                comment.liked ? "text-blue-600 dark:text-blue-400" : ""
                              }`}
                            >
                              Thích {comment.likes > 0 ? `(${comment.likes})` : ""}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingTo({ postId: post.id, commentId: comment.id });
                                setReplyDraft("");
                              }}
                              className="font-semibold hover:underline"
                            >
                              Trả lời
                            </button>
                            {isMyComment && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(post.id, comment.id)}
                                className="text-rose-500 hover:underline"
                              >
                                Xóa
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Replies */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="ml-10 space-y-2 pl-3 border-l-2 border-slate-200 dark:border-slate-700">
                          {comment.replies.map((reply) => {
                            const isMyReply = reply.author === user.name;
                            const rPerson = social.people.find((p) => p.name === reply.author);
                            return (
                              <div key={reply.id} className="flex items-start gap-2">
                                <PersonAvatar
                                  person={rPerson}
                                  src={isMyReply ? userAvatarSrc : ""}
                                  name={reply.author}
                                  size="sm"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="inline-block max-w-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl px-3 py-1.5">
                                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                                      {reply.author}
                                    </span>
                                    <p className="text-sm text-slate-800 dark:text-slate-200 break-words">
                                      {reply.content}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3 mt-0.5 px-2 text-xs text-slate-500 dark:text-slate-400">
                                    <span>{reply.time}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleLikeComment(post.id, comment.id, reply.id)
                                      }
                                      className={`font-semibold hover:underline ${
                                        reply.liked ? "text-blue-600 dark:text-blue-400" : ""
                                      }`}
                                    >
                                      Thích {reply.likes > 0 ? `(${reply.likes})` : ""}
                                    </button>
                                    {isMyReply && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteComment(post.id, comment.id, reply.id)
                                        }
                                        className="text-rose-500 hover:underline"
                                      >
                                        Xóa
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Reply input */}
                      {replyingTo?.postId === post.id &&
                        replyingTo?.commentId === comment.id && (
                          <div className="ml-10 flex items-center gap-2 bg-white dark:bg-slate-800 border border-blue-300 dark:border-blue-700 rounded-2xl px-3 py-1.5">
                            <CornerDownRight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <input
                              type="text"
                              autoFocus
                              value={replyDraft}
                              onChange={(e) => setReplyDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddReply(post.id, comment.id);
                                }
                              }}
                              placeholder={`Trả lời ${comment.author}...`}
                              className="flex-1 text-sm outline-none bg-transparent"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddReply(post.id, comment.id)}
                              className="text-blue-600 dark:text-blue-400 text-xs font-semibold px-2 py-1"
                            >
                              Gửi
                            </button>
                            <button
                              type="button"
                              onClick={() => setReplyingTo(null)}
                              className="text-slate-400 hover:text-slate-600 p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </article>
    );
  }

  function renderComposer() {
    const activeFeel = FEELINGS.find((f) => f.key === draftFeeling);
    return (
      <form
        onSubmit={handleCreatePost}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 space-y-3"
      >
        <div className="flex items-start gap-3">
          <PersonAvatar src={userAvatarSrc} name={user.name} />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm text-slate-900 dark:text-white">
                {user.name}
              </span>
              <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-medium">
                <MapPin className="w-3 h-3 shrink-0" />
                <select
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  className="bg-transparent outline-none max-w-[155px] cursor-pointer"
                  aria-label="Chọn vị trí check-in"
                >
                  <option value="">{social.location}</option>
                  {LOCATION_PRESETS.map((loc) => (
                    <option key={loc.id} value={loc.label} className="text-slate-900">
                      {loc.label}
                    </option>
                  ))}
                </select>
              </label>
              {activeFeel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-medium">
                  {activeFeel.emoji} {activeFeel.label}
                  <button
                    type="button"
                    onClick={() => setDraftFeeling("")}
                    className="hover:text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder={`${user.name} ơi, hôm nay có điều gì thú vị muốn chia sẻ?`}
              className="w-full resize-none bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3.5 py-2.5 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Image preview */}
        {showImageInput && (
          <div className="flex flex-col sm:flex-row gap-2 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <input
              type="text"
              value={draftImage}
              onChange={(e) => setDraftImage(e.target.value)}
              placeholder="Dán link ảnh https://... hoặc tải file từ máy"
              className="flex-1 text-sm bg-white dark:bg-slate-900 rounded-lg px-3 py-1.5 border border-slate-200 dark:border-slate-700 outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputPostRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 whitespace-nowrap"
              >
                Chọn ảnh
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowImageInput(false);
                  setDraftImage("");
                }}
                className="p-1.5 text-slate-500 hover:text-rose-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              ref={fileInputPostRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleReadImageFile(e.target.files?.[0], (url) => setDraftImage(url));
                e.target.value = "";
              }}
            />
          </div>
        )}

        {draftImage && (
          <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
            <img
              src={resolveAsset(draftImage)}
              alt="Xem trước ảnh"
              className="w-full max-h-60 object-cover"
            />
            <button
              type="button"
              onClick={() => setDraftImage("")}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {showFeelingPicker && (
          <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            {FEELINGS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setDraftFeeling(f.key);
                  setShowFeelingPicker(false);
                }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  draftFeeling === f.key
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {f.emoji} {f.label}
              </button>
            ))}
          </div>
        )}

        {showEmojiComposer && (
          <div className="flex flex-wrap gap-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((prev) => prev + em)}
                className="w-8 h-8 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-lg"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowImageInput((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              <ImageIcon className="w-4 h-4" />
              Ảnh
            </button>
            <button
              type="button"
              onClick={() => {
                setShowFeelingPicker((v) => !v);
                setShowEmojiComposer(false);
              }}
              className="px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
            >
              <Smile className="w-4 h-4" />
              Cảm xúc
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEmojiComposer((v) => !v);
                setShowFeelingPicker(false);
              }}
              className="px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40"
            >
              <Plus className="w-4 h-4" />
              Emoji
            </button>
            <select
              value={draftTopic}
              onChange={(e) => setDraftTopic(e.target.value)}
              className="text-xs font-medium px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 outline-none"
            >
              {SAFE_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={draftPrivacy}
              onChange={(e) => setDraftPrivacy(e.target.value)}
              className="text-xs font-medium px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 outline-none"
            >
              {PRIVACY_OPTIONS.map((pr) => (
                <option key={pr.key} value={pr.key}>
                  {pr.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-slate-400">{draft.length}/1000</span>
            <button
              type="submit"
              disabled={!draft.trim() && !draftImage.trim()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Đăng bài
            </button>
          </div>
        </div>
      </form>
    );
  }

  const activeChatPerson = social.people.find((p) => p.id === activeChatId);
  const activeMessages = social.conversations[activeChatId] || [];
  const filteredPeopleForChat = social.people.filter((p) =>
    p.name.toLowerCase().includes(chatSearch.trim().toLowerCase()),
  );
  const activeStory =
    activeStoryIndex !== null ? social.stories[activeStoryIndex] : null;

  return (
    <div className="ls-app min-h-screen flex flex-col bg-[#f0f2f5] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Brand + Search */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-sm">
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="flex items-center gap-2 shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                L
              </div>
              <span className="hidden lg:block font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                Letters<span className="text-blue-600 dark:text-blue-400">Social</span>
              </span>
            </button>
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentPage !== "home" && e.target.value.trim()) {
                    setCurrentPage("home");
                  }
                }}
                placeholder="Tìm bài viết, #hashtag..."
                className="w-full h-10 pl-9 pr-8 rounded-full bg-slate-100 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Center Nav (Desktop) */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: "home", label: "Bảng tin", icon: Home },
              { id: "friends", label: "Bạn bè", icon: Users, badge: pendingInCount },
              { id: "groups", label: "Nhóm", icon: Compass },
              { id: "map", label: "Bản đồ", icon: MapIcon },
              {
                id: "messages",
                label: "Tin nhắn",
                icon: MessageCircle,
                badge: unreadMessagesTotal,
              },
              { id: "profile", label: "Cá nhân", icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="hidden xl:inline">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                persistSocial((prev) => ({ ...prev, darkMode: !prev.darkMode }))
              }
              className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-amber-300"
              aria-label="Đổi giao diện sáng tối"
            >
              {social.darkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifMenu((v) => !v);
                  setShowUserMenu(false);
                }}
                className="relative w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
                aria-label="Thông báo"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 top-12 w-80 max-w-[90vw] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                  <div className="px-4 py-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-sm">Thông báo</h3>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          persistSocial((prev) => ({
                            ...prev,
                            notifications: prev.notifications.map((n) => ({
                              ...n,
                              read: true,
                            })),
                          }))
                        }
                        className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Đọc hết
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          persistSocial((prev) => ({ ...prev, notifications: [] }))
                        }
                        className="text-slate-400 hover:text-rose-500"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {social.notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-slate-500">
                        Chưa có thông báo mới.
                      </p>
                    ) : (
                      social.notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            persistSocial((prev) => ({
                              ...prev,
                              notifications: prev.notifications.map((item) =>
                                item.id === n.id ? { ...item, read: true } : item,
                              ),
                            }));
                            navigateTo(n.targetPage || "home");
                          }}
                          className={`w-full px-4 py-3 text-left flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                            !n.read ? "bg-blue-50/50 dark:bg-blue-950/30" : ""
                          }`}
                        >
                          <span
                            className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                              !n.read ? "bg-blue-600" : "bg-transparent"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                              {n.text}
                            </p>
                            <span className="text-xs text-slate-400">{n.time}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu((v) => !v);
                  setShowNotifMenu(false);
                }}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <PersonAvatar src={userAvatarSrc} name={user.name} size="sm" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-12 w-60 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{social.school}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo("profile")}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                  >
                    <User className="w-4 h-4" /> Trang cá nhân
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedTab("saved");
                      navigateTo("home");
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                  >
                    <Bookmark className="w-4 h-4" /> Bài viết đã lưu ({savedPosts.length})
                  </button>
                  <button
                    type="button"
                    onClick={requestResetData}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-amber-600 dark:text-amber-400"
                  >
                    <RotateCcw className="w-4 h-4" /> Khôi phục dữ liệu mẫu
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left text-rose-600 dark:text-rose-400 disabled:opacity-50"
                  >
                    <LogOut className="w-4 h-4" />{" "}
                    {loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Error Alerts */}
      {sessionError && (
        <div className="max-w-4xl mx-auto mt-3 px-4 w-full">
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{sessionError}</span>
          </div>
        </div>
      )}
      {storageError && (
        <div className="max-w-4xl mx-auto mt-3 px-4 w-full">
          <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Bộ nhớ trình duyệt không thể lưu thêm thay đổi.</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-5 pb-24 md:pb-8">
        {/* HOME PAGE */}
        {currentPage === "home" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-4">
                <button
                  type="button"
                  onClick={() => navigateTo("profile")}
                  className="w-full flex items-center gap-3 p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
                >
                  <PersonAvatar src={userAvatarSrc} name={user.name} size="md" online />
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {social.school}
                    </p>
                  </div>
                </button>
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <p className="font-bold text-sm">{myPosts.length}</p>
                    <p className="text-[11px] text-slate-500">Bài viết</p>
                  </div>
                  <div>
                    <p className="font-bold text-sm">{friendsCount}</p>
                    <p className="text-[11px] text-slate-500">Bạn bè</p>
                  </div>
                  <div>
                    <p className="font-bold text-sm">{totalLikesReceived}</p>
                    <p className="text-[11px] text-slate-500">Cảm xúc</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-2 shadow-sm space-y-0.5 text-sm">
                {[
                  { label: "Bảng tin", icon: Home, onClick: () => setFeedTab("latest") },
                  {
                    label: `Bạn bè (${friendsCount})`,
                    icon: Users,
                    onClick: () => navigateTo("friends"),
                  },
                  {
                    label: "Bản đồ cộng đồng",
                    icon: MapIcon,
                    onClick: () => navigateTo("map"),
                  },
                  {
                    label: "Nhóm cộng đồng",
                    icon: Compass,
                    onClick: () => navigateTo("groups"),
                  },
                  {
                    label: "Tin nhắn",
                    icon: MessageCircle,
                    onClick: () => navigateTo("messages"),
                  },
                  {
                    label: `Bài viết đã lưu (${savedPosts.length})`,
                    icon: Bookmark,
                    onClick: () => setFeedTab("saved"),
                  },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={link.onClick}
                      className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-left"
                    >
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Nhóm của bạn
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigateTo("groups")}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Xem tất cả
                  </button>
                </div>
                <div className="space-y-2">
                  {social.groups
                    .filter((g) => g.joined)
                    .map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => navigateTo("groups")}
                        className="w-full flex items-center gap-2.5 p-1.5 -mx-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
                      >
                        <div
                          className={`w-8 h-8 rounded-lg bg-gradient-to-br ${g.gradient} text-white flex items-center justify-center shrink-0`}
                        >
                          <Layers className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{g.name}</p>
                          <p className="text-[11px] text-slate-500">{g.members} thành viên</p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </aside>

            {/* Center Feed */}
            <section className="lg:col-span-6 space-y-4 min-w-0">
              {/* Home Welcome Hero */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white p-5 shadow-md">
                <div className="absolute -right-8 -top-10 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
                <div className="absolute right-12 -bottom-12 w-32 h-32 rounded-full bg-cyan-300/15 pointer-events-none" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm">
                      <MapPin className="w-3.5 h-3.5 text-rose-200" />
                      <span>{social.location}</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                      Chào {user.name}!
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-100">
                      Có <strong>{social.people.filter((p) => p.online).length}</strong> thành viên đang hoạt động quanh bạn. Bấm vào tên để xem hồ sơ hoặc mở bản đồ.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigateTo("map")}
                      className="px-3.5 py-2 rounded-xl bg-white text-blue-700 text-xs font-bold hover:bg-blue-50 inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <MapIcon className="w-4 h-4" /> Mở bản đồ
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("profile")}
                      className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-sm"
                    >
                      <User className="w-4 h-4" /> Hồ sơ của tôi
                    </button>
                  </div>
                </div>
              </div>

              {/* Stories Row */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-sm">
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {/* Create Story */}
                  <button
                    type="button"
                    onClick={() => setShowCreateStory(true)}
                    className="w-28 h-44 rounded-2xl shrink-0 overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col group"
                  >
                    <div className="flex-1 w-full overflow-hidden">
                      <img
                        src={resolveAsset(userAvatarSrc)}
                        alt={user.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="relative pt-5 pb-2 px-2 bg-white dark:bg-slate-900 text-center">
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 text-white border-4 border-white dark:border-slate-900 flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold">Tạo tin</span>
                    </div>
                  </button>

                  {/* Story Cards */}
                  {social.stories.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setActiveStoryIndex(idx);
                        setStoryProgress(0);
                        setStoryPaused(false);
                      }}
                      className="relative w-28 h-44 rounded-2xl shrink-0 overflow-hidden text-left group shadow-sm"
                      style={{ background: st.bg }}
                    >
                      {st.type === "image" && st.image ? (
                        <>
                          <img
                            src={resolveAsset(st.image)}
                            alt={st.caption || st.authorName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
                        </>
                      ) : (
                        <div className="absolute inset-0 p-2.5 flex items-center justify-center text-center">
                          <span className="text-white text-xs font-semibold line-clamp-5 leading-snug">
                            {st.text}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full ring-2 ring-blue-500 overflow-hidden">
                        <div
                          className={`w-full h-full bg-gradient-to-br ${st.avatarColor} text-white text-[11px] font-bold flex items-center justify-center`}
                        >
                          {st.initials}
                        </div>
                      </div>
                      <span className="absolute bottom-2 left-2 right-2 text-white text-xs font-semibold truncate drop-shadow">
                        {st.isMine ? "Tin của bạn" : st.authorName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Composer */}
              {renderComposer()}

              {/* Filter Bar */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "latest", label: "Mới nhất", icon: Clock },
                    { id: "popular", label: "Nổi bật", icon: Flame },
                    { id: "friends", label: "Bạn bè", icon: Users },
                    { id: "mine", label: "Của tôi", icon: User },
                    { id: "saved", label: "Đã lưu", icon: Bookmark },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = feedTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFeedTab(tab.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          active
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Chủ đề:</span>
                    <select
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none font-medium"
                    >
                      <option value="Tất cả">Tất cả</option>
                      {SAFE_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {activeTag && (
                      <button
                        type="button"
                        onClick={() => setActiveTag("")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold"
                      >
                        #{activeTag} <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {(selectedTopic !== "Tất cả" ||
                    activeTag ||
                    searchQuery ||
                    feedTab !== "latest") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTopic("Tất cả");
                        setActiveTag("");
                        setSearchQuery("");
                        setFeedTab("latest");
                      }}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      Xóa bộ lọc
                    </button>
                  )}
                </div>
              </div>

              {/* Feed Posts */}
              {filteredPosts.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Không tìm thấy bài viết phù hợp
                  </p>
                  <p className="text-sm text-slate-500">
                    Thử xóa bộ lọc hoặc chia sẻ một bài viết mới ngay phía trên nhé.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">{filteredPosts.map(renderPostCard)}</div>
              )}
            </section>

            {/* Right Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
              {/* Trending Hashtags */}
              {trendingTags.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" /> Xu hướng hôm nay
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {trendingTags.map(([tag, count]) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          activeTag === tag
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/60"
                        }`}
                      >
                        #{tag} <span className="opacity-60">({count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pending Requests */}
              {pendingInCount > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Lời mời kết bạn ({pendingInCount})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo("friends")}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Xem hết
                    </button>
                  </div>
                  <div className="space-y-3">
                    {social.people
                      .filter((p) => p.status === "pending_in")
                      .map((p) => (
                        <div key={p.id} className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <PersonAvatar person={p} size="sm" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">{p.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {p.mutual} bạn chung
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateFriendStatus(
                                  p.id,
                                  "friend",
                                  `Bạn và ${p.name} đã trở thành bạn bè!`,
                                  `Bạn đã chấp nhận lời mời của ${p.name}.`,
                                )
                              }
                              className="py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                            >
                              Xác nhận
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateFriendStatus(p.id, "none", "Đã từ chối lời mời.")
                              }
                              className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Nearby Friends */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    Thành viên gần bạn
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigateTo("map")}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    Bản đồ
                  </button>
                </div>
                <div className="space-y-1.5">
                  {social.people
                    .map((p) => ({
                      ...p,
                      distKm: calculateDistanceKm(
                        social.userLat ?? DEFAULT_USER_LOCATION.lat,
                        social.userLng ?? DEFAULT_USER_LOCATION.lng,
                        p.lat,
                        p.lng,
                      ),
                    }))
                    .sort((a, b) => (a.distKm ?? 9999) - (b.distKm ?? 9999))
                    .slice(0, 4)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-2.5 p-1.5 -mx-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <button
                          type="button"
                          onClick={() => viewMemberProfile(p.id)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <PersonAvatar person={p} size="sm" online={p.online} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate hover:text-blue-600 dark:hover:text-blue-400">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {p.district || p.location || "TP. Hồ Chí Minh"}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => openMapWithFocus(p.id)}
                          className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold shrink-0 hover:bg-blue-100"
                          title="Xem trên bản đồ"
                        >
                          {formatDistance(p.distKm)}
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              {/* Online Friends */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Bạn bè trực tuyến
                </h3>
                <div className="space-y-1">
                  {social.people
                    .filter((p) => p.status === "friend")
                    .map((p) => (
                      <div
                        key={p.id}
                        className="w-full flex items-center gap-2.5 p-2 -mx-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <button
                          type="button"
                          onClick={() => viewMemberProfile(p.id)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <PersonAvatar person={p} size="sm" online={p.online} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate hover:text-blue-600 dark:hover:text-blue-400">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.online ? "Đang hoạt động" : "Ngoại tuyến"}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => openChatWith(p.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white dark:hover:bg-slate-700"
                          title={`Nhắn tin cho ${p.name}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* FRIENDS PAGE */}
        {currentPage === "friends" && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold">Bạn bè</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Quản lý lời mời, tìm bạn học và trò chuyện ngay.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                  placeholder="Tìm theo tên hoặc email..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "requests", label: `Lời mời (${pendingInCount})` },
                {
                  id: "suggestions",
                  label: `Gợi ý (${
                    social.people.filter(
                      (p) => p.status === "none" || p.status === "pending_out",
                    ).length
                  })`,
                },
                { id: "all", label: `Bạn bè (${friendsCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFriendsTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                    friendsTab === t.id
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(() => {
                const visiblePeople = social.people
                .filter((p) => {
                  const query = friendSearch.trim().toLowerCase();
                  const match =
                    p.name.toLowerCase().includes(query) ||
                    (p.email || "").toLowerCase().includes(query);
                  if (!match) return false;
                  if (query) return true;
                  if (friendsTab === "requests") return p.status === "pending_in";
                  if (friendsTab === "suggestions")
                    return p.status === "none" || p.status === "pending_out";
                  return p.status === "friend";
                });
                if (visiblePeople.length === 0) {
                  return (
                    <div className="sm:col-span-2 lg:col-span-3 py-12 text-center text-sm text-slate-500">
                      {friendSearch.trim()
                        ? `Không tìm thấy tài khoản "${friendSearch.trim()}". Hãy kiểm tra tên hiển thị hoặc email đã đăng ký.`
                        : "Không có tài khoản phù hợp trong mục này."}
                    </div>
                  );
                }
                return visiblePeople.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => viewMemberProfile(p.id)}
                        className="flex items-center gap-3 min-w-0 text-left group"
                      >
                        <PersonAvatar person={p} size="lg" online={p.online} />
                        <div className="min-w-0">
                          <h3 className="font-bold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:underline">
                            {p.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {p.role}
                          </p>
                          {!p.id.startsWith("u_") && p.email && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {p.email}
                            </p>
                          )}
                          <p className="text-xs text-rose-500 font-medium flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{p.location || "TP. Hồ Chí Minh"}</span>
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openMapWithFocus(p.id)}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-500 hover:text-rose-500 shrink-0"
                        title={`Xem ${p.name} trên bản đồ`}
                      >
                        <MapIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        {p.mutual} bạn chung
                      </span>
                      <span>•</span>
                      <span>
                        Cách bạn ~{formatDistance(
                          calculateDistanceKm(
                            social.userLat ?? DEFAULT_USER_LOCATION.lat,
                            social.userLng ?? DEFAULT_USER_LOCATION.lng,
                            p.lat,
                            p.lng,
                          ),
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 flex-1">
                      {p.bio}
                    </p>
                    <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {p.status === "pending_in" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateFriendStatus(
                                p.id,
                                "friend",
                                `Bạn và ${p.name} đã trở thành bạn bè!`,
                                `Bạn đã chấp nhận lời mời của ${p.name}.`,
                              )
                            }
                            className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-1.5"
                          >
                            <UserCheck className="w-4 h-4" /> Chấp nhận
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateFriendStatus(p.id, "none", "Đã từ chối lời mời.")
                            }
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
                          >
                            Xóa
                          </button>
                        </>
                      )}
                      {p.status === "none" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateFriendStatus(
                              p.id,
                              "pending_out",
                              `Đã gửi lời mời kết bạn tới ${p.name}.`,
                              `Bạn đã gửi lời mời kết bạn tới ${p.name}.`,
                            )
                          }
                          className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-1.5"
                        >
                          <UserPlus className="w-4 h-4" /> Kết bạn
                        </button>
                      )}
                      {p.status === "pending_out" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateFriendStatus(p.id, "none", "Đã hủy lời mời kết bạn.")
                          }
                          className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
                        >
                          Hủy lời mời
                        </button>
                      )}
                      {p.status === "friend" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openChatWith(p.id)}
                            className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-4 h-4" /> Nhắn tin
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateFriendStatus(
                                p.id,
                                "none",
                                `Đã hủy kết bạn với ${p.name}.`,
                              )
                            }
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Hủy kết bạn"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        )}

        {/* GROUPS PAGE */}
        {currentPage === "groups" && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold">Nhóm & Cộng đồng</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Kết nối cùng các nhóm học tập, dự án và sở thích của lớp.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateGroup(true)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Tạo nhóm mới
              </button>
            </div>

            <div className="flex gap-2">
              {[
                { id: "all", label: `Khám phá (${social.groups.length})` },
                {
                  id: "joined",
                  label: `Đã tham gia (${social.groups.filter((g) => g.joined).length})`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setGroupsTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                    groupsTab === t.id
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {social.groups
                .filter((g) => (groupsTab === "joined" ? g.joined : true))
                .map((g) => (
                  <div
                    key={g.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div
                      className={`h-24 bg-gradient-to-r ${g.gradient} p-4 flex items-end justify-between`}
                    >
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur text-white text-xs font-medium">
                        {g.category}
                      </span>
                      <span className="text-white/90 text-xs font-medium">
                        {g.members} thành viên
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <h3 className="font-bold text-base">{g.name}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                          {g.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleGroup(g.id)}
                        className={`mt-auto py-2 rounded-xl text-sm font-semibold transition-colors ${
                          g.joined
                            ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                      >
                        {g.joined ? "Đã tham gia · Rời nhóm" : "Tham gia nhóm"}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* MESSAGES PAGE */}
        {currentPage === "messages" && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-140px)] min-h-[520px] max-h-[calc(100vh-140px)]">
            {/* Conversation List */}
            <div
              className={`md:col-span-4 border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0 ${
                mobileChatOpen ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
                <h1 className="font-bold text-lg">Tin nhắn</h1>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    placeholder="Tìm người trò chuyện..."
                    className="w-full pl-9 pr-3 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredPeopleForChat.map((p) => {
                  const msgs = social.conversations[p.id] || [];
                  const last = msgs[msgs.length - 1];
                  const unread = Number(social.unread[p.id]) || 0;
                  const active = activeChatId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openChatWith(p.id)}
                      className={`w-full p-3.5 flex items-center gap-3 text-left transition-colors ${
                        active
                          ? "bg-blue-50 dark:bg-blue-950/50"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      }`}
                    >
                      <PersonAvatar person={p} online={p.online} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm truncate">{p.name}</span>
                          {last && (
                            <span className="text-[11px] text-slate-400 shrink-0">
                              {last.time}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {last
                              ? last.fromMe
                                ? `Bạn: ${last.text || "[Ảnh]"}`
                                : last.text || "[Ảnh]"
                              : "Chưa có tin nhắn nào"}
                          </p>
                          {unread > 0 && (
                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                              {unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Chat Window */}
            <div
              className={`md:col-span-8 flex flex-col min-h-0 overflow-hidden ${
                mobileChatOpen ? "flex" : "hidden md:flex"
              }`}
            >
              {activeChatPerson ? (
                <>
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setMobileChatOpen(false)}
                        className="md:hidden p-1.5 -ml-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <PersonAvatar
                        person={activeChatPerson}
                        online={activeChatPerson.online}
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">
                          {activeChatPerson.name}
                        </p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                          {activeChatPerson.online ? "Đang hoạt động" : "Ngoại tuyến"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    ref={chatScrollRef}
                    className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/40"
                    style={{ WebkitOverflowScrolling: "touch" }}
                  >
                    {activeMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm text-center">
                        <MessageCircle className="w-10 h-10 mb-2 opacity-40" />
                        <p>Gửi lời chào tới {activeChatPerson.name} nhé!</p>
                      </div>
                    ) : (
                      activeMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.fromMe ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-3.5 py-2 space-y-1.5 shadow-sm ${
                              msg.fromMe
                                ? "bg-blue-600 text-white rounded-br-sm"
                                : "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm"
                            }`}
                          >
                            {msg.image && (
                              <img
                                src={resolveAsset(msg.image)}
                                alt="Ảnh tin nhắn"
                                className="rounded-xl max-h-56 object-cover cursor-pointer"
                                onClick={() =>
                                  setLightboxImage({
                                    src: resolveAsset(msg.image),
                                    alt: "Ảnh tin nhắn",
                                  })
                                }
                              />
                            )}
                            {msg.text && <p className="text-sm break-words">{msg.text}</p>}
                            <span
                              className={`text-[10px] block text-right ${
                                msg.fromMe ? "text-blue-100" : "text-slate-400"
                              }`}
                            >
                              {msg.time}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Chat input */}
                  <div className="shrink-0 p-3 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
                    {chatImage && (
                      <div className="relative inline-block">
                        <img
                          src={resolveAsset(chatImage)}
                          alt="Xem trước"
                          className="h-20 rounded-xl border border-slate-200 dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => setChatImage("")}
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {showChatEmoji && (
                      <div className="flex flex-wrap gap-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setChatDraft((prev) => prev + em)}
                            className="w-8 h-8 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-lg"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputChatRef.current?.click()}
                        className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Gửi ảnh"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </button>
                      <input
                        ref={fileInputChatRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          handleReadImageFile(e.target.files?.[0], (url) =>
                            setChatImage(url),
                          );
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowChatEmoji((v) => !v)}
                        className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Emoji"
                      >
                        <Smile className="w-5 h-5" />
                      </button>
                      <input
                        type="text"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        placeholder="Nhập tin nhắn..."
                        className="flex-1 px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-sm outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!chatDraft.trim() && !chatImage.trim()}
                        className="w-10 h-10 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                  Chọn một cuộc trò chuyện để bắt đầu.
                </div>
              )}
            </div>
          </div>
        )}

        {/* COMMUNITY MAP PAGE */}
        {currentPage === "map" && (
          <CommunityMap
            currentUser={user}
            userLocation={{
              label: social.location,
              lat: social.userLat ?? DEFAULT_USER_LOCATION.lat,
              lng: social.userLng ?? DEFAULT_USER_LOCATION.lng,
            }}
            people={social.people}
            darkMode={social.darkMode}
            initialFocusId={mapFocusId}
            onViewProfile={(id) => viewMemberProfile(id)}
            onOpenChat={(id) => openChatWith(id)}
          />
        )}

        {/* MEMBER PROFILE PAGE */}
        {currentPage === "member" && (
          <MemberProfilePage
            person={social.people.find((p) => p.id === selectedMemberId) || null}
            posts={posts}
            allPeople={social.people}
            userLocation={{
              label: social.location,
              lat: social.userLat ?? DEFAULT_USER_LOCATION.lat,
              lng: social.userLng ?? DEFAULT_USER_LOCATION.lng,
            }}
            darkMode={social.darkMode}
            onBack={() => navigateTo("home")}
            onOpenChat={(id) => openChatWith(id)}
            onOpenMapFocus={(id) => openMapWithFocus(id)}
            onUpdateFriendStatus={updateFriendStatus}
            onViewProfile={(id) => viewMemberProfile(id)}
            onLightboxImage={(img) => setLightboxImage(img)}
            renderPostCard={renderPostCard}
          />
        )}

        {/* PROFILE PAGE */}
        {currentPage === "profile" && (
          <div className="space-y-5">
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              {/* Cover */}
              <div className="relative h-48 sm:h-64 bg-slate-200 dark:bg-slate-800">
                <img
                  src={resolveAsset(userCoverSrc)}
                  alt="Ảnh bìa"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <button
                  type="button"
                  onClick={() => fileInputCoverRef.current?.click()}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-white"
                >
                  <Camera className="w-4 h-4" /> Đổi ảnh bìa
                </button>
                <input
                  ref={fileInputCoverRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleReadImageFile(e.target.files?.[0], (url) => {
                      persistSocial((prev) => ({ ...prev, customCover: url }));
                      showToast("Đã cập nhật ảnh bìa!");
                    });
                    e.target.value = "";
                  }}
                />
              </div>

              {/* Profile Header */}
              <div className="px-5 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                    <div className="relative w-28 h-28 rounded-full border-4 border-white dark:border-slate-900 overflow-hidden bg-slate-100 shadow-md shrink-0">
                      <img
                        src={resolveAsset(userAvatarSrc)}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputAvatarRef.current?.click()}
                        className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900"
                        title="Đổi ảnh đại diện"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                      <input
                        ref={fileInputAvatarRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          handleReadImageFile(e.target.files?.[0], (url) => {
                            persistSocial((prev) => ({ ...prev, customAvatar: url }));
                            showToast("Đã cập nhật ảnh đại diện!");
                          });
                          e.target.value = "";
                        }}
                      />
                    </div>
                    <div className="pb-1">
                      <h1 className="text-2xl font-bold">{user.name}</h1>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {social.school} · {friendsCount} bạn bè · {myPosts.length} bài viết
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileForm({
                        bio: social.bio,
                        school: social.school,
                        location: social.location,
                      });
                      setShowEditProfile(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Pencil className="w-4 h-4" /> Chỉnh sửa hồ sơ
                  </button>
                </div>

                {/* Profile Tabs */}
                <div className="flex flex-wrap gap-1 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {[
                    { id: "posts", label: "Bài viết" },
                    { id: "saved", label: `Đã lưu (${savedPosts.length})` },
                    { id: "photos", label: `Ảnh (${myImages.length})` },
                    { id: "friends", label: `Bạn bè (${friendsCount})` },
                    { id: "about", label: "Giới thiệu" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setProfileTab(t.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                        profileTab === t.id
                          ? "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Profile Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <aside className="lg:col-span-4 space-y-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
                  <h2 className="font-bold text-base">Giới thiệu</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {social.bio}
                  </p>
                  <div className="space-y-2 pt-2 text-sm text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-blue-500" />
                      <span>
                        Học tại <strong>{social.school}</strong>
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      <span>
                        Sống tại <strong>{social.location}</strong>
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-500" />
                      <span>Thành viên từ 2026</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Nơi ở của bạn
                      </p>
                      <h2 className="font-bold text-base mt-0.5">{social.location}</h2>
                    </div>
                    <MapPin className="w-5 h-5 text-rose-500 shrink-0" />
                  </div>
                  <MiniLocationMap
                    lat={social.userLat ?? DEFAULT_USER_LOCATION.lat}
                    lng={social.userLng ?? DEFAULT_USER_LOCATION.lng}
                    label={social.location}
                    name={user.name}
                    darkMode={social.darkMode}
                    onOpenFullMap={() => navigateTo("map")}
                  />
                </div>
              </aside>

              <section className="lg:col-span-8 space-y-4">
                {profileTab === "posts" && (
                  <>
                    {renderComposer()}
                    {myPosts.length === 0 ? (
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                        Bạn chưa đăng bài viết nào.
                      </div>
                    ) : (
                      myPosts.map(renderPostCard)
                    )}
                  </>
                )}

                {profileTab === "saved" &&
                  (savedPosts.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                      Chưa có bài viết nào được lưu.
                    </div>
                  ) : (
                    savedPosts.map(renderPostCard)
                  ))}

                {profileTab === "photos" && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                    {myImages.length === 0 ? (
                      <p className="text-center text-sm text-slate-500 py-8">
                        Chưa có ảnh nào trong bài viết của bạn.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {myImages.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: resolveAsset(p.image),
                                alt: p.imageAlt,
                              })
                            }
                            className="aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700"
                          >
                            <img
                              src={resolveAsset(p.image)}
                              alt={p.imageAlt}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {profileTab === "friends" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {social.people
                      .filter((p) => p.status === "friend")
                      .map((p) => (
                        <div
                          key={p.id}
                          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <PersonAvatar person={p} online={p.online} />
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate">{p.name}</p>
                              <p className="text-xs text-slate-500 truncate">{p.role}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openChatWith(p.id)}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-semibold"
                          >
                            Nhắn
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                {profileTab === "about" && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                      <p className="text-2xl font-bold text-blue-600">{myPosts.length}</p>
                      <p className="text-xs text-slate-500 mt-1">Bài viết đã đăng</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                      <p className="text-2xl font-bold text-emerald-600">{friendsCount}</p>
                      <p className="text-xs text-slate-500 mt-1">Bạn bè kết nối</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                      <p className="text-2xl font-bold text-rose-500">
                        {totalLikesReceived}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Lượt cảm xúc nhận được</p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-6">
        {[
          { id: "home", label: "Home", icon: Home },
          { id: "friends", label: "Bạn bè", icon: Users, badge: pendingInCount },
          { id: "map", label: "Bản đồ", icon: MapIcon },
          { id: "groups", label: "Nhóm", icon: Compass },
          { id: "messages", label: "Chat", icon: MessageCircle, badge: unreadMessagesTotal },
          { id: "profile", label: "Hồ sơ", icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute top-1.5 right-4 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* STORY VIEWER MODAL */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setActiveStoryIndex(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          {activeStoryIndex > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveStoryIndex(activeStoryIndex - 1);
                setStoryProgress(0);
              }}
              className="absolute left-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          {activeStoryIndex < social.stories.length - 1 && (
            <button
              type="button"
              onClick={() => {
                setActiveStoryIndex(activeStoryIndex + 1);
                setStoryProgress(0);
              }}
              className="absolute right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          <div
            className="relative w-full max-w-sm h-[78vh] max-h-[640px] rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            style={{ background: activeStory.bg }}
          >
            {/* Progress bars */}
            <div className="absolute top-3 left-3 right-3 z-20 flex gap-1">
              {social.stories.map((st, idx) => (
                <div key={st.id} className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-100"
                    style={{
                      width:
                        idx < activeStoryIndex
                          ? "100%"
                          : idx === activeStoryIndex
                            ? `${storyProgress}%`
                            : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Top Info */}
            <div className="absolute top-6 left-4 right-4 z-20 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${activeStory.avatarColor} flex items-center justify-center font-bold text-xs border border-white/50`}
                >
                  {activeStory.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">
                    {activeStory.isMine ? "Tin của bạn" : activeStory.authorName}
                  </p>
                  <p className="text-[11px] opacity-80">{activeStory.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setStoryPaused((v) => !v)}
                  className="p-2 rounded-full hover:bg-white/20"
                >
                  {storyPaused ? (
                    <Play className="w-4 h-4" />
                  ) : (
                    <Pause className="w-4 h-4" />
                  )}
                </button>
                {activeStory.isMine && (
                  <button
                    type="button"
                    onClick={() => handleDeleteStory(activeStory.id)}
                    className="p-2 rounded-full hover:bg-rose-500/80"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 flex items-center justify-center relative">
              {activeStory.type === "image" && activeStory.image ? (
                <>
                  <img
                    src={resolveAsset(activeStory.image)}
                    alt={activeStory.caption || "Story"}
                    className="w-full h-full object-contain bg-black"
                  />
                  {activeStory.caption && (
                    <p className="absolute bottom-20 left-4 right-4 text-white text-center text-sm bg-black/50 backdrop-blur px-3 py-2 rounded-xl">
                      {activeStory.caption}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-white text-xl font-bold text-center px-6 leading-snug">
                  {activeStory.text}
                </p>
              )}
            </div>

            {/* Bottom reaction */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-20">
              <span className="text-white/90 text-xs font-medium bg-black/30 px-3 py-1.5 rounded-full">
                ❤️ {activeStory.reactions || 0} lượt thích
              </span>
              <button
                type="button"
                onClick={() => handleReactStory(activeStory.id)}
                className="px-4 py-2 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold flex items-center gap-1.5"
              >
                <Heart className="w-4 h-4 fill-white" /> Thả tim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE STORY MODAL */}
      {showCreateStory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStory}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Tạo tin mới</h2>
              <button
                type="button"
                onClick={() => setShowCreateStory(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {["text", "image"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setStoryForm((prev) => ({ ...prev, type: t }))}
                  className={`py-2 rounded-xl text-sm font-semibold ${
                    storyForm.type === t
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  {t === "text" ? "Tin văn bản" : "Tin hình ảnh"}
                </button>
              ))}
            </div>

            {storyForm.type === "text" ? (
              <>
                <div
                  className="h-44 rounded-2xl p-4 flex items-center justify-center"
                  style={{ background: storyForm.bg }}
                >
                  <textarea
                    value={storyForm.text}
                    onChange={(e) =>
                      setStoryForm((prev) => ({ ...prev, text: e.target.value }))
                    }
                    placeholder="Nhập nội dung tin của bạn..."
                    rows={3}
                    maxLength={160}
                    className="w-full text-center text-white placeholder:text-white/70 font-bold text-lg bg-transparent outline-none resize-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  {STORY_GRADIENTS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setStoryForm((prev) => ({ ...prev, bg: g }))}
                      className={`w-8 h-8 rounded-full border-2 ${
                        storyForm.bg === g
                          ? "border-blue-600 scale-110"
                          : "border-transparent"
                      }`}
                      style={{ background: g }}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={storyForm.image}
                    onChange={(e) =>
                      setStoryForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    placeholder="Dán link ảnh..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputStoryRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    Tải ảnh
                  </button>
                  <input
                    ref={fileInputStoryRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleReadImageFile(e.target.files?.[0], (url) =>
                        setStoryForm((prev) => ({ ...prev, image: url })),
                      );
                      e.target.value = "";
                    }}
                  />
                </div>
                {storyForm.image && (
                  <img
                    src={resolveAsset(storyForm.image)}
                    alt="Xem trước story"
                    className="w-full h-44 object-cover rounded-xl"
                  />
                )}
                <input
                  type="text"
                  value={storyForm.caption}
                  onChange={(e) =>
                    setStoryForm((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  placeholder="Chú thích ngắn (không bắt buộc)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={
                storyForm.type === "text"
                  ? !storyForm.text.trim()
                  : !storyForm.image.trim()
              }
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-sm"
            >
              Đăng tin
            </button>
          </form>
        </div>
      )}

      {/* EDIT POST MODAL */}
      {editingPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditPost}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Chỉnh sửa bài viết</h2>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={editingPost.content}
              onChange={(e) =>
                setEditingPost((prev) => ({ ...prev, content: e.target.value }))
              }
              rows={5}
              maxLength={1000}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none"
            />
            <div className="flex gap-2">
              <select
                value={editingPost.topic}
                onChange={(e) =>
                  setEditingPost((prev) => ({ ...prev, topic: e.target.value }))
                }
                className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
              >
                {SAFE_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={editingPost.privacy}
                onChange={(e) =>
                  setEditingPost((prev) => ({ ...prev, privacy: e.target.value }))
                }
                className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
              >
                {PRIVACY_OPTIONS.map((pr) => (
                  <option key={pr.key} value={pr.key}>
                    {pr.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGroup}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Tạo nhóm mới</h2>
              <button
                type="button"
                onClick={() => setShowCreateGroup(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={groupForm.name}
              onChange={(e) =>
                setGroupForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Tên nhóm..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
            />
            <select
              value={groupForm.category}
              onChange={(e) =>
                setGroupForm((prev) => ({ ...prev, category: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
            >
              <option>Học tập</option>
              <option>Lập trình</option>
              <option>Dự án</option>
              <option>Giải trí</option>
            </select>
            <textarea
              value={groupForm.description}
              onChange={(e) =>
                setGroupForm((prev) => ({ ...prev, description: e.target.value }))
              }
              rows={3}
              placeholder="Mô tả ngắn về nhóm..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700"
            >
              Tạo nhóm
            </button>
          </form>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const nextLoc = profileForm.location.trim() || social.location;
              const matched = findLocationPreset(nextLoc);
              persistSocial((prev) => ({
                ...prev,
                bio: profileForm.bio.trim(),
                school: profileForm.school.trim() || prev.school,
                location: nextLoc,
                userLat: matched ? matched.lat : prev.userLat ?? DEFAULT_USER_LOCATION.lat,
                userLng: matched ? matched.lng : prev.userLng ?? DEFAULT_USER_LOCATION.lng,
              }));
              setShowEditProfile(false);
              showToast("Đã cập nhật hồ sơ & vị trí!");
            }}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Chỉnh sửa hồ sơ</h2>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Tiểu sử</span>
              <textarea
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                rows={3}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Lớp / Trường</span>
              <input
                type="text"
                value={profileForm.school}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, school: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Chọn nhanh khu vực sống</span>
              <select
                value={LOCATION_PRESETS.find((l) => l.label === profileForm.location)?.label || ""}
                onChange={(e) => {
                  if (e.target.value) {
                    setProfileForm((prev) => ({ ...prev, location: e.target.value }));
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"
              >
                <option value="">-- Chọn quận / thành phố --</option>
                {LOCATION_PRESETS.map((loc) => (
                  <option key={loc.id} value={loc.label}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Hoặc nhập nơi sống tùy chỉnh</span>
              <input
                type="text"
                value={profileForm.location}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, location: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Lưu
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM MODAL */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-sm p-5 space-y-4">
            <h3 className="font-bold text-lg">{confirmState.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {confirmState.message}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmState.onConfirm}
                className={`px-4 py-2 rounded-xl text-white text-sm font-semibold ${
                  confirmState.danger
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {confirmState.confirmLabel || "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE LIGHTBOX */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt || "Ảnh phóng to"}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] rounded-xl object-contain cursor-default"
          />
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-2.5 rounded-xl shadow-xl text-sm font-medium flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
          }`}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;