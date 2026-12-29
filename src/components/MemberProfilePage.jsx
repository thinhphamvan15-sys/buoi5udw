import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  GraduationCap,
  Home as HomeIcon,
  MapPin,
  MessageCircle,
  Navigation,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from "lucide-react";
import { MiniLocationMap } from "./CommunityMap";
import {
  buildGoogleMapsUrl,
  calculateDistanceKm,
  formatDistance,
} from "../data/locations";

function getInitials(name = "?") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function MemberProfilePage({
  person,
  posts,
  allPeople,
  userLocation,
  darkMode = false,
  onBack,
  onOpenChat,
  onOpenMapFocus,
  onUpdateFriendStatus,
  onViewProfile,
  onLightboxImage,
  renderPostCard,
}) {
  const [tab, setTab] = useState("posts");

  const memberPosts = useMemo(() => {
    if (!person) return [];
    const targetName = person.name.trim().toLowerCase();
    return posts.filter((p) => {
      const author = (p.author || "").trim().toLowerCase();
      return (
        author === targetName ||
        author.endsWith(` ${targetName}`) ||
        targetName.endsWith(` ${author}`)
      );
    });
  }, [posts, person]);

  const memberPhotos = useMemo(
    () => memberPosts.filter((p) => Boolean(p.image)),
    [memberPosts],
  );

  const mutualPeople = useMemo(() => {
    if (!person) return [];
    return allPeople
      .filter((p) => p.id !== person.id && p.status === "friend")
      .slice(0, 6);
  }, [allPeople, person]);

  if (!person) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
        <p className="font-bold text-lg">Không tìm thấy trang cá nhân</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Thành viên này có thể đã bị xóa hoặc đường dẫn không hợp lệ.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
        >
          Quay lại bảng tin
        </button>
      </div>
    );
  }

  const distKm = calculateDistanceKm(
    userLocation?.lat ?? 10.7769,
    userLocation?.lng ?? 106.7009,
    person.lat,
    person.lng,
  );

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại
      </button>

      {/* Cover & Header */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div
          className={`relative h-48 sm:h-60 bg-gradient-to-br ${
            person.coverGradient || person.color || "from-indigo-600 via-blue-600 to-cyan-500"
          }`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_55%)]" />
          <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/35 backdrop-blur text-white text-xs font-medium inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-300" />
            <span>{person.location || "TP. Hồ Chí Minh"}</span>
          </div>
        </div>

        <div className="px-5 pb-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-14 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div
                className={`relative w-28 h-28 rounded-full border-4 border-white dark:border-slate-900 bg-gradient-to-br ${
                  person.color || "from-blue-500 to-indigo-600"
                } text-white text-3xl font-bold flex items-center justify-center shadow-lg shrink-0`}
              >
                {person.initials || getInitials(person.name)}
                {person.online && (
                  <span
                    className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-4 border-white dark:border-slate-900"
                    title="Đang hoạt động"
                  />
                )}
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold">{person.name}</h1>
                  {person.online && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                      Đang hoạt động
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {person.role} · {person.mutual || 0} bạn chung · {memberPosts.length} bài viết
                </p>
                <p className="text-xs text-rose-500 font-medium flex flex-wrap items-center gap-1.5 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Sống tại <strong>{person.location || "TP. Hồ Chí Minh"}</strong>
                  </span>
                  {distKm != null && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[11px] font-semibold inline-flex items-center gap-1">
                      <Navigation className="w-3 h-3" /> Cách bạn ~{formatDistance(distKm)}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {person.status === "friend" && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFriendStatus(
                      person.id,
                      "none",
                      `Đã hủy kết bạn với ${person.name}.`,
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                >
                  <UserCheck className="w-4 h-4" /> Bạn bè
                </button>
              )}
              {person.status === "pending_in" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFriendStatus(
                        person.id,
                        "friend",
                        `Bạn và ${person.name} đã trở thành bạn bè!`,
                        `Bạn đã chấp nhận lời mời của ${person.name}.`,
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-blue-700"
                  >
                    <UserCheck className="w-4 h-4" /> Chấp nhận
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFriendStatus(person.id, "none", "Đã từ chối lời mời.")
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <UserX className="w-4 h-4" /> Xóa
                  </button>
                </>
              )}
              {person.status === "pending_out" && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFriendStatus(person.id, "none", "Đã hủy lời mời kết bạn.")
                  }
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <UserX className="w-4 h-4" /> Đã gửi lời mời
                </button>
              )}
              {(!person.status || person.status === "none") && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFriendStatus(
                      person.id,
                      "pending_out",
                      `Đã gửi lời mời kết bạn tới ${person.name}!`,
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-blue-700"
                >
                  <UserPlus className="w-4 h-4" /> Kết bạn
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenChat(person.id)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> Nhắn tin
              </button>

              <button
                type="button"
                onClick={() => onOpenMapFocus(person.id)}
                className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <MapPin className="w-4 h-4" /> Xem bản đồ
              </button>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="flex flex-wrap gap-1 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
            {[
              { id: "posts", label: `Bài viết (${memberPosts.length})` },
              { id: "about", label: "Giới thiệu & Vị trí" },
              { id: "photos", label: `Ảnh (${memberPhotos.length})` },
              { id: "friends", label: `Bạn chung (${person.mutual || mutualPeople.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  tab === t.id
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

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-base">Giới thiệu</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {person.bio || "Thành viên tích cực của cộng đồng Letters Social."}
            </p>
            <div className="space-y-2.5 pt-2 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-blue-500 shrink-0" />
                <span>
                  Học tập / làm việc tại <strong>{person.role || "Lớp Ứng dụng Web"}</strong>
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>
                  Sống tại <strong>{person.location || "TP. Hồ Chí Minh"}</strong>
                </span>
              </p>
              {person.hometown && (
                <p className="flex items-center gap-2.5">
                  <HomeIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    Đến từ <strong>{person.hometown}</strong>
                  </span>
                </p>
              )}
              {person.joinedDate && (
                <p className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Tham gia từ {person.joinedDate}</span>
                </p>
              )}
            </div>

            {Array.isArray(person.interests) && person.interests.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Sở thích
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {person.interests.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mini Location Map */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-500" />
                Nơi ở trên bản đồ
              </h2>
              <a
                href={buildGoogleMapsUrl(person.lat, person.lng, person.location)}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                Chỉ đường <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <MiniLocationMap
              lat={person.lat}
              lng={person.lng}
              label={person.location}
              userLat={userLocation?.lat}
              userLng={userLocation?.lng}
              name={person.name}
              darkMode={darkMode}
              onOpenFullMap={() => onOpenMapFocus(person.id)}
            />
          </div>
        </aside>

        {/* Right Main Content */}
        <section className="lg:col-span-7 space-y-4 min-w-0">
          {tab === "posts" && (
            <>
              {memberPosts.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {person.name} chưa có bài viết công khai nào.
                </div>
              ) : (
                memberPosts.map((post) => renderPostCard(post))
              )}
            </>
          )}

          {tab === "about" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-lg">Thông tin chi tiết & Vị trí</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">Nơi sống hiện tại</p>
                  <p className="font-semibold mt-0.5">{person.location || "TP. Hồ Chí Minh"}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">Khoảng cách đến bạn</p>
                  <p className="font-semibold mt-0.5 text-blue-600 dark:text-blue-400">
                    {distKm != null ? `Khoảng ${formatDistance(distKm)}` : "Chưa xác định"}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">Quê quán</p>
                  <p className="font-semibold mt-0.5">{person.hometown || "Việt Nam"}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">Vai trò / Lớp</p>
                  <p className="font-semibold mt-0.5">{person.role || "Thành viên"}</p>
                </div>
              </div>
              <MiniLocationMap
                lat={person.lat}
                lng={person.lng}
                label={person.location}
                userLat={userLocation?.lat}
                userLng={userLocation?.lng}
                name={person.name}
                darkMode={darkMode}
                onOpenFullMap={() => onOpenMapFocus(person.id)}
              />
            </div>
          )}

          {tab === "photos" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <h2 className="font-bold text-base mb-3">Ảnh đã chia sẻ</h2>
              {memberPhotos.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Chưa có ảnh nào được đăng.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {memberPhotos.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onLightboxImage({ src: p.image, alt: p.imageAlt })}
                      className="aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100"
                    >
                      <img
                        src={p.image}
                        alt={p.imageAlt || "Ảnh"}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "friends" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                Bạn bè gợi ý / chung
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mutualPeople.map((mp) => (
                  <button
                    key={mp.id}
                    type="button"
                    onClick={() => onViewProfile(mp.id)}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-3 text-left"
                  >
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${
                        mp.color || "from-blue-500 to-indigo-600"
                      } text-white font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {mp.initials || getInitials(mp.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{mp.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {mp.location || "TP. Hồ Chí Minh"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
