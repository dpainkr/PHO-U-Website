/**
 * Thông tin quán cho Google/Naver (dữ liệu có cấu trúc schema.org), dùng chung cho mọi trang.
 * Mọi con số lấy từ src/data/site.json: sửa ở đó, cả web tự cập nhật.
 */
import site from "../data/site.json";

export function restaurantLd(extra: Record<string, unknown> = {}) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: site.name,
    alternateName: ["포유 성수", "PHO U"],
    servesCuisine: ["Vietnamese", "Pho", "Banh xeo", "Bun cha", "Asian"],
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      addressCountry: "KR",
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: site.maps.naver,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: site.hours.open,
        closes: site.hours.close,
      },
    ],
    acceptsReservations: false,
    sameAs: [site.instagram, site.naverMap],
    ...extra,
  };
}
