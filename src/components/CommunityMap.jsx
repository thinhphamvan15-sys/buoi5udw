import { useMemo, useRef, useState } from "react";
import {
  Compass,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import {
  buildGoogleMapsUrl,
  calculateDistanceKm,
  formatDistance,
} from "../data/locations";

// Bounds for real lat/lng projection onto SVG viewBox (800 x 560)
const BOUNDS = {
  hcm: {
    minLat: 10.695,
    maxLat: 10.885,
    minLng: 106.605,
    maxLng: 106.825,
    width: 800,
    height: 560,
  },
  vn: {
    minLat: 8.4,
    maxLat: 23.4,
    minLng: 102.1,
    maxLng: 110.2,
    width: 800,
    height: 560,
  },
};

function projectPoint(lat, lng, mode = "hcm") {
  const b = BOUNDS[mode];
  const x = ((lng - b.minLng) / (b.maxLng - b.minLng)) * b.width;
  const y = ((b.maxLat - lat) / (b.maxLat - b.minLat)) * b.height;
  return { x, y };
}

function isInsideHcm(lat, lng) {
  return (
    lat >= BOUNDS.hcm.minLat &&
    lat <= BOUNDS.hcm.maxLat &&
    lng >= BOUNDS.hcm.minLng &&
    lng <= BOUNDS.hcm.maxLng
  );
}

const HCM_DISTRICTS = [
  { name: "Quận 1", lat: 10.7769, lng: 106.7009 },
  { name: "Quận 3", lat: 10.7844, lng: 106.6844 },
  { name: "Quận 5", lat: 10.754, lng: 106.6634 },
  { name: "Quận 7", lat: 10.734, lng: 106.7218 },
  { name: "Quận 10", lat: 10.7726, lng: 106.6679 },
  { name: "Bình Thạnh", lat: 10.8031, lng: 106.7144 },
  { name: "Phú Nhuận", lat: 10.7992, lng: 106.6803 },
  { name: "Tân Bình", lat: 10.8015, lng: 106.6526 },
  { name: "Gò Vấp", lat: 10.8387, lng: 106.6653 },
  { name: "TP. Thủ Đức", lat: 10.8494, lng: 106.7716 },
];

const VN_CITIES = [
  { name: "Hà Nội", lat: 21.0285, lng: 105.8542 },
  { name: "Đà Nẵng", lat: 16.0544, lng: 108.2022 },
  { name: "Nha Trang", lat: 12.2388, lng: 109.1967 },
  { name: "Đà Lạt", lat: 11.9404, lng: 108.4583 },
  { name: "TP. Hồ Chí Minh", lat: 10.7769, lng: 106.7009 },
  { name: "Cần Thơ", lat: 10.0452, lng: 105.7469 },
];

function getInitials(name = "?") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function HcmBaseLayer({ darkMode }) {
  const riverColor = darkMode ? "#1e3a5f" : "#bae6fd";
  const landBg = darkMode ? "#0f172a" : "#f1f5f9";
  const parkColor = darkMode ? "#14352d" : "#d1fae5";
  const roadMain = darkMode ? "#334155" : "#ffffff";
  const roadAccent = darkMode ? "#475569" : "#fde68a";
  const gridColor = darkMode ? "#1e293b" : "#e2e8f0";
  const labelColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <g>
      <rect width="800" height="560" fill={landBg} />

      {/* Subtle grid */}
      {[100, 200, 300, 400, 500, 600, 700].map((x) => (
        <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={560} stroke={gridColor} strokeWidth="1" />
      ))}
      {[80, 160, 240, 320, 400, 480].map((y) => (
        <line key={`hy-${y}`} x1={0} y1={y} x2={800} y2={y} stroke={gridColor} strokeWidth="1" />
      ))}

      {/* Parks / Green zones */}
      <ellipse cx="330" cy="285" rx="45" ry="26" fill={parkColor} opacity="0.85" />
      <ellipse cx="595" cy="115" rx="70" ry="38" fill={parkColor} opacity="0.8" />
      <ellipse cx="475" cy="465" rx="85" ry="34" fill={parkColor} opacity="0.75" />
      <ellipse cx="145" cy="200" rx="52" ry="30" fill={parkColor} opacity="0.65" />

      {/* Saigon River curve */}
      <path
        d="M 410 -10 C 430 60, 360 110, 405 180 C 455 255, 385 320, 415 390 C 445 460, 540 500, 585 570"
        fill="none"
        stroke={riverColor}
        strokeWidth="28"
        strokeLinecap="round"
      />
      <path
        d="M 410 -10 C 430 60, 360 110, 405 180 C 455 255, 385 320, 415 390 C 445 460, 540 500, 585 570"
        fill="none"
        stroke={darkMode ? "#2563eb33" : "#7dd3fc"}
        strokeWidth="2"
        strokeDasharray="6 6"
      />

      {/* Major roads */}
      <path
        d="M 0 330 Q 250 315, 420 290 T 800 185"
        fill="none"
        stroke={roadAccent}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M 180 0 Q 250 220, 340 330 T 460 560"
        fill="none"
        stroke={roadMain}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M 0 180 Q 260 190, 410 155 T 800 115"
        fill="none"
        stroke={roadMain}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 60 500 Q 280 420, 430 435 T 760 390"
        fill="none"
        stroke={roadMain}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 285 45 L 365 290 L 385 540"
        fill="none"
        stroke={roadMain}
        strokeWidth="4"
      />
      <path
        d="M 520 40 L 450 245 L 570 430"
        fill="none"
        stroke={roadMain}
        strokeWidth="4"
      />

      {/* District labels */}
      {HCM_DISTRICTS.map((d) => {
        const pt = projectPoint(d.lat, d.lng, "hcm");
        return (
          <g key={d.name} pointerEvents="none">
            <circle cx={pt.x} cy={pt.y} r="3" fill={labelColor} opacity="0.45" />
            <text
              x={pt.x}
              y={pt.y + 18}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill={labelColor}
              opacity="0.85"
            >
              {d.name}
            </text>
          </g>
        );
      })}

      {/* Watermark */}
      <text
        x="24"
        y="536"
        fontSize="12"
        fontWeight="700"
        fill={labelColor}
        opacity="0.45"
        letterSpacing="1.5"
      >
        TP. HỒ CHÍ MINH
      </text>
    </g>
  );
}

function VietnamBaseLayer({ darkMode }) {
  const seaBg = darkMode ? "#0c1d36" : "#e0f2fe";
  const landFill = darkMode ? "#1e293b" : "#f8fafc";
  const landStroke = darkMode ? "#475569" : "#94a3b8";
  const labelColor = darkMode ? "#cbd5e1" : "#475569";

  // Stylized S-shape Vietnam polygon approximated with accurate lat/lng projection
  const vnOutline = [
    [22.8, 104.8],
    [22.5, 106.7],
    [21.4, 107.9],
    [20.6, 106.7],
    [19.2, 105.7],
    [17.5, 106.6],
    [16.2, 108.2],
    [14.8, 108.9],
    [13.4, 109.2],
    [11.8, 109.2],
    [10.8, 107.9],
    [10.3, 106.8],
    [9.2, 105.8],
    [8.6, 104.8],
    [9.9, 104.9],
    [10.8, 106.0],
    [11.9, 106.2],
    [13.1, 107.4],
    [14.6, 107.5],
    [16.1, 106.8],
    [17.8, 105.5],
    [19.6, 104.2],
    [21.2, 103.0],
    [22.4, 102.6],
    [22.8, 104.8],
  ]
    .map(([lat, lng]) => {
      const p = projectPoint(lat, lng, "vn");
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <g>
      <rect width="800" height="560" fill={seaBg} />
      <polygon
        points={vnOutline}
        fill={landFill}
        stroke={landStroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {VN_CITIES.map((c) => {
        const pt = projectPoint(c.lat, c.lng, "vn");
        return (
          <g key={c.name} pointerEvents="none">
            <circle cx={pt.x} cy={pt.y} r="3.5" fill={darkMode ? "#60a5fa" : "#2563eb"} opacity="0.65" />
            <text
              x={pt.x + 9}
              y={pt.y + 4}
              fontSize="11"
              fontWeight="600"
              fill={labelColor}
            >
              {c.name}
            </text>
          </g>
        );
      })}
      <text
        x="24"
        y="536"
        fontSize="12"
        fontWeight="700"
        fill={labelColor}
        opacity="0.5"
        letterSpacing="1.5"
      >
        VIỆT NAM
      </text>
    </g>
  );
}

export function MiniLocationMap({
  lat,
  lng,
  label,
  userLat,
  userLng,
  name,
  darkMode = false,
  onOpenFullMap,
}) {
  const inHcm = Number.isFinite(lat) && Number.isFinite(lng) ? isInsideHcm(lat, lng) : true;
  const mode = inHcm ? "hcm" : "vn";
  const pt = projectPoint(lat || 10.7769, lng || 106.7009, mode);
  const userPt =
    Number.isFinite(userLat) && Number.isFinite(userLng)
      ? projectPoint(userLat, userLng, mode)
      : null;
  const distKm = calculateDistanceKm(userLat, userLng, lat, lng);

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
      <div className="relative h-44 w-full overflow-hidden">
        <svg viewBox="0 0 800 560" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          {mode === "hcm" ? (
            <HcmBaseLayer darkMode={darkMode} />
          ) : (
            <VietnamBaseLayer darkMode={darkMode} />
          )}

          {userPt && distKm != null && distKm > 0.2 && (
            <line
              x1={userPt.x}
              y1={userPt.y}
              x2={pt.x}
              y2={pt.y}
              stroke="#3b82f6"
              strokeWidth="3"
              strokeDasharray="8 6"
              opacity="0.7"
            />
          )}

          <g transform={`translate(${pt.x}, ${pt.y})`}>
            <circle r="22" fill="#f43f5e" opacity="0.22" />
            <circle r="11" fill="#f43f5e" stroke="#ffffff" strokeWidth="3" />
            <circle r="3.5" fill="#ffffff" />
          </g>
        </svg>

        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur text-[11px] font-semibold text-slate-800 dark:text-slate-100 shadow-sm flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-rose-500" />
          <span className="truncate max-w-[180px]">{label || "TP. Hồ Chí Minh"}</span>
        </div>

        {distKm != null && distKm > 0.2 && (
          <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold shadow-sm flex items-center gap-1">
            <Navigation className="w-3 h-3" />
            Cách bạn ~{formatDistance(distKm)}
          </div>
        )}
      </div>

      <div className="px-3 py-2.5 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 truncate">
          Vị trí của <strong className="text-slate-700 dark:text-slate-200">{name}</strong>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={buildGoogleMapsUrl(lat, lng, label)}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" /> Google Maps
          </a>
          {onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              Mở bản đồ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommunityMap({
  currentUser,
  userLocation,
  people,
  darkMode = false,
  initialFocusId = null,
  onViewProfile,
  onOpenChat,
}) {
  const [mapMode, setMapMode] = useState("hcm");
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // all | friends | online | nearby
  const [selectedId, setSelectedId] = useState(initialFocusId || (people[0]?.id ?? null));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const enrichedPeople = useMemo(() => {
    return people
      .map((p) => {
        const lat = Number.isFinite(p.lat) ? p.lat : 10.7769;
        const lng = Number.isFinite(p.lng) ? p.lng : 106.7009;
        const distanceKm = calculateDistanceKm(
          userLocation?.lat ?? 10.7769,
          userLocation?.lng ?? 106.7009,
          lat,
          lng,
        );
        return { ...p, lat, lng, distanceKm };
      })
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }, [people, userLocation]);

  const filteredPeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedPeople.filter((p) => {
      if (filterMode === "friends" && p.status !== "friend") return false;
      if (filterMode === "online" && !p.online) return false;
      if (filterMode === "nearby" && (p.distanceKm ?? 999) > 5) return false;
      if (q) {
        const hay = `${p.name} ${p.location || ""} ${p.district || ""} ${p.role || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedPeople, search, filterMode]);

  const selectedPerson =
    enrichedPeople.find((p) => p.id === selectedId) ||
    filteredPeople[0] ||
    null;

  const userLat = userLocation?.lat ?? 10.7769;
  const userLng = userLocation?.lng ?? 106.7009;
  const userPt = projectPoint(userLat, userLng, mapMode);

  function handleSelectPerson(person) {
    setSelectedId(person.id);
    if (!isInsideHcm(person.lat, person.lng) && mapMode === "hcm") {
      setMapMode("vn");
    }
    setPan({ x: 0, y: 0 });
  }

  function handleResetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handlePointerDown(e) {
    if (e.target.closest("[data-map-marker='true']")) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  const hcmCount = enrichedPeople.filter((p) => isInsideHcm(p.lat, p.lng)).length;
  const nearbyCount = enrichedPeople.filter((p) => (p.distanceKm ?? 999) <= 5).length;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-rose-500" />
            Bản đồ cộng đồng
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Vị trí của bạn: <strong className="text-slate-700 dark:text-slate-200">{userLocation?.label || "Quận 1, TP. Hồ Chí Minh"}</strong> · {hcmCount} thành viên tại TP. HCM · {nearbyCount} người gần bạn (&lt; 5 km)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: "hcm", label: "TP. Hồ Chí Minh" },
              { id: "vn", label: "Việt Nam" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMapMode(m.id);
                  handleResetView();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  mapMode === m.id
                    ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Map Canvas */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div
            className="relative h-[460px] sm:h-[540px] w-full overflow-hidden select-none cursor-grab active:cursor-grabbing touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.min(2.6, Math.max(0.85, z + (e.deltaY < 0 ? 0.15 : -0.15))));
            }}
          >
            <div
              className="w-full h-full transition-transform duration-100 origin-center"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
              <svg
                viewBox="0 0 800 560"
                className="w-full h-full"
                preserveAspectRatio="xMidYMid slice"
              >
                {mapMode === "hcm" ? (
                  <HcmBaseLayer darkMode={darkMode} />
                ) : (
                  <VietnamBaseLayer darkMode={darkMode} />
                )}

                {/* Radius ring around current user (approx 5km in HCM mode) */}
                {mapMode === "hcm" && (
                  <circle
                    cx={userPt.x}
                    cy={userPt.y}
                    r="115"
                    fill="#3b82f6"
                    fillOpacity="0.06"
                    stroke="#3b82f6"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                  />
                )}

                {/* Connection line from current user to selected person */}
                {selectedPerson && (mapMode === "vn" || isInsideHcm(selectedPerson.lat, selectedPerson.lng)) && (() => {
                  const sp = projectPoint(selectedPerson.lat, selectedPerson.lng, mapMode);
                  return (
                    <line
                      x1={userPt.x}
                      y1={userPt.y}
                      x2={sp.x}
                      y2={sp.y}
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      strokeDasharray="7 5"
                      opacity="0.7"
                    />
                  );
                })()}

                {/* Current User Marker */}
                <g transform={`translate(${userPt.x}, ${userPt.y})`}>
                  <circle r="24" fill="#2563eb" opacity="0.18" />
                  <circle r="13" fill="#2563eb" stroke="#ffffff" strokeWidth="3" />
                  <text
                    y="4"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill="#ffffff"
                  >
                    BẠN
                  </text>
                </g>

                {/* Member Markers */}
                {filteredPeople.map((p, idx) => {
                  if (mapMode === "hcm" && !isInsideHcm(p.lat, p.lng)) return null;
                  const pt = projectPoint(p.lat, p.lng, mapMode);
                  // Small deterministic offset if two people share exact same district
                  const sameDistrict = filteredPeople.filter(
                    (o) =>
                      Math.abs(o.lat - p.lat) < 0.005 &&
                      Math.abs(o.lng - p.lng) < 0.005,
                  );
                  let offsetX = 0;
                  let offsetY = 0;
                  if (sameDistrict.length > 1) {
                    const pos = sameDistrict.findIndex((o) => o.id === p.id);
                    const angle = (pos / sameDistrict.length) * Math.PI * 2;
                    offsetX = Math.cos(angle) * 20;
                    offsetY = Math.sin(angle) * 20;
                  }
                  const isSelected = selectedPerson?.id === p.id;
                  const r = isSelected ? 19 : 15;

                  return (
                    <g
                      key={p.id}
                      data-map-marker="true"
                      transform={`translate(${pt.x + offsetX}, ${pt.y + offsetY})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPerson(p);
                      }}
                      className="cursor-pointer"
                      style={{ zIndex: isSelected ? 20 : idx }}
                    >
                      {p.online && (
                        <circle
                          r={r + 7}
                          fill="#10b981"
                          opacity="0.2"
                        />
                      )}
                      {isSelected && (
                        <circle
                          r={r + 5}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="3"
                        />
                      )}
                      <circle
                        r={r}
                        fill={
                          p.status === "friend"
                            ? "#4f46e5"
                            : p.status === "pending_in"
                              ? "#f59e0b"
                              : "#64748b"
                        }
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                      <text
                        y="4"
                        textAnchor="middle"
                        fontSize={isSelected ? "11" : "10"}
                        fontWeight="700"
                        fill="#ffffff"
                      >
                        {p.initials || getInitials(p.name)}
                      </text>
                      {p.online && (
                        <circle
                          cx={r - 2}
                          cy={-r + 2}
                          r="4.5"
                          fill="#10b981"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Map Controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.6, z + 0.25))}
                className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
                title="Phóng to"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, z - 0.25))}
                className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
                title="Thu nhỏ"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
                title="Đặt lại góc nhìn"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Legend */}
            <div className="absolute top-3 left-3 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-700 text-[11px] font-medium shadow-sm">
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Bạn ({currentUser?.name})
              </span>
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" /> Bạn bè
              </span>
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Đang online
              </span>
            </div>

            {/* Selected Member Floating Card */}
            {selectedPerson && (
              <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-3.5 z-10">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`relative w-11 h-11 rounded-full bg-gradient-to-br ${
                        selectedPerson.color || "from-blue-500 to-indigo-600"
                      } text-white font-bold text-sm flex items-center justify-center shrink-0`}
                    >
                      {selectedPerson.initials || getInitials(selectedPerson.name)}
                      {selectedPerson.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm truncate">{selectedPerson.name}</h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {selectedPerson.role}
                      </p>
                      <p className="text-[11px] text-rose-500 font-medium flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{selectedPerson.location || "TP. Hồ Chí Minh"}</span>
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold shrink-0">
                    ~{formatDistance(selectedPerson.distanceKm)}
                  </span>
                </div>

                {selectedPerson.bio && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                    {selectedPerson.bio}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-1.5 mt-3">
                  <button
                    type="button"
                    onClick={() => onViewProfile(selectedPerson.id)}
                    className="py-1.5 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <User className="w-3.5 h-3.5" /> Hồ sơ
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChat(selectedPerson.id)}
                    className="py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Nhắn tin
                  </button>
                  <a
                    href={buildGoogleMapsUrl(
                      selectedPerson.lat,
                      selectedPerson.lng,
                      selectedPerson.location,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Đường đi
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right List Panel */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, quận, thành phố..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `Tất cả (${enrichedPeople.length})` },
              { id: "friends", label: "Bạn bè" },
              { id: "online", label: "Online" },
              { id: "nearby", label: `Gần bạn (${nearbyCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filterMode === f.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1">
            {filteredPeople.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                <Compass className="w-8 h-8 mx-auto mb-2 opacity-40" />
                Không tìm thấy thành viên phù hợp.
              </div>
            ) : (
              filteredPeople.map((p) => {
                const isSelected = selectedPerson?.id === p.id;
                const outsideHcm = !isInsideHcm(p.lat, p.lng);
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPerson(p)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40"
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div
                      className={`relative w-10 h-10 rounded-full bg-gradient-to-br ${
                        p.color || "from-blue-500 to-indigo-600"
                      } text-white font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {p.initials || getInitials(p.name)}
                      {p.online && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm truncate">{p.name}</p>
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                          {formatDistance(p.distanceKm)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                        <span className="truncate">{p.location || "TP. Hồ Chí Minh"}</span>
                      </p>
                      {outsideHcm && mapMode === "hcm" && (
                        <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                          Ngoài TP. HCM · Bấm để xem VN
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewProfile(p.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white dark:hover:bg-slate-700 shrink-0"
                      title="Xem trang cá nhân"
                    >
                      <Users className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
