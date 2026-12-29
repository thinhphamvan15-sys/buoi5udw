export const LOCATION_PRESETS = [
  {
    id: "hcm_q1",
    label: "Quận 1, TP. Hồ Chí Minh",
    district: "Quận 1",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.7769,
    lng: 106.7009,
  },
  {
    id: "hcm_q3",
    label: "Quận 3, TP. Hồ Chí Minh",
    district: "Quận 3",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.7844,
    lng: 106.6844,
  },
  {
    id: "hcm_q5",
    label: "Quận 5, TP. Hồ Chí Minh",
    district: "Quận 5",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.754,
    lng: 106.6634,
  },
  {
    id: "hcm_q7",
    label: "Quận 7, TP. Hồ Chí Minh",
    district: "Quận 7",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.734,
    lng: 106.7218,
  },
  {
    id: "hcm_q10",
    label: "Quận 10, TP. Hồ Chí Minh",
    district: "Quận 10",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.7726,
    lng: 106.6679,
  },
  {
    id: "hcm_binhthanh",
    label: "Bình Thạnh, TP. Hồ Chí Minh",
    district: "Bình Thạnh",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.8031,
    lng: 106.7144,
  },
  {
    id: "hcm_phunhuan",
    label: "Phú Nhuận, TP. Hồ Chí Minh",
    district: "Phú Nhuận",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.7992,
    lng: 106.6803,
  },
  {
    id: "hcm_tanbinh",
    label: "Tân Bình, TP. Hồ Chí Minh",
    district: "Tân Bình",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.8015,
    lng: 106.6526,
  },
  {
    id: "hcm_govap",
    label: "Gò Vấp, TP. Hồ Chí Minh",
    district: "Gò Vấp",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.8387,
    lng: 106.6653,
  },
  {
    id: "hcm_thuduc",
    label: "TP. Thủ Đức, TP. Hồ Chí Minh",
    district: "TP. Thủ Đức",
    city: "TP. Hồ Chí Minh",
    region: "hcm",
    lat: 10.8494,
    lng: 106.7716,
  },
  {
    id: "vn_hanoi",
    label: "Cầu Giấy, Hà Nội",
    district: "Cầu Giấy",
    city: "Hà Nội",
    region: "vn",
    lat: 21.0285,
    lng: 105.8542,
  },
  {
    id: "vn_danang",
    label: "Hải Châu, Đà Nẵng",
    district: "Hải Châu",
    city: "Đà Nẵng",
    region: "vn",
    lat: 16.0544,
    lng: 108.2022,
  },
  {
    id: "vn_dalat",
    label: "TP. Đà Lạt, Lâm Đồng",
    district: "TP. Đà Lạt",
    city: "Lâm Đồng",
    region: "vn",
    lat: 11.9404,
    lng: 108.4583,
  },
  {
    id: "vn_nhatrang",
    label: "TP. Nha Trang, Khánh Hòa",
    district: "TP. Nha Trang",
    city: "Khánh Hòa",
    region: "vn",
    lat: 12.2388,
    lng: 109.1967,
  },
  {
    id: "vn_cantho",
    label: "Ninh Kiều, Cần Thơ",
    district: "Ninh Kiều",
    city: "Cần Thơ",
    region: "vn",
    lat: 10.0452,
    lng: 105.7469,
  },
];

export const DEFAULT_USER_LOCATION = LOCATION_PRESETS[0]; // Quận 1, TP. Hồ Chí Minh

export function findLocationPreset(text = "") {
  if (!text) return null;
  const lower = text.toLowerCase();
  return (
    LOCATION_PRESETS.find(
      (loc) =>
        lower.includes(loc.district.toLowerCase()) ||
        lower.includes(loc.label.toLowerCase()),
    ) ||
    LOCATION_PRESETS.find((loc) => lower.includes(loc.city.toLowerCase())) ||
    null
  );
}

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return null;
  }
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km) {
  if (km == null || !Number.isFinite(km)) return "Chưa rõ";
  if (km < 1) return `${Math.max(100, Math.round(km * 1000))} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export function buildGoogleMapsUrl(lat, lng, label = "") {
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label || "TP. Hồ Chí Minh")}`;
}
