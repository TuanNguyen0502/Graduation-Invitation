// Nội dung tĩnh của thiệp. Sửa file này rồi commit để Vercel build lại.
// Ảnh: dán link Cloudinary vào các trường `image*`; để null thì hiện khung trang trí.

export const content = {
  honoree: "Nguyễn Hà Hồng Tuấn",
  shortName: "Hồng Tuấn",
  degreeLine: "Lễ tốt nghiệp Kỹ sư Công nghệ Thông tin", // TODO: thêm khoa/ngành, ví dụ "Kỹ sư Công nghệ Thông tin"
  institution: "Trường Đại học Công nghệ Kỹ thuật TP.HCM (HCMUTE)",
  // 09/01/2027 11:00 giờ Việt Nam (UTC+7)
  startsAt: "2027-01-09T11:00:00+07:00",
  durationMinutes: 120,
  venue: {
    name: "Hội trường A", // TODO: thêm hội trường / phòng cụ thể
    address: "1 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=HCMUTE+1+Vo+Van+Ngan+Thu+Duc",
  },
  images: {
    portrait: "https://res.cloudinary.com/toeic-rise/image/upload/v1798308656/chan_dung_zuvpis.jpg", // ảnh chân dung ở phần hero
    map: "https://res.cloudinary.com/toeic-rise/image/upload/v1798308742/bando_gf6uzk.jpg", // ảnh bản đồ chỉ đường
    gallery: [] as string[], // các ảnh khác
    og: null as string | null, // ảnh xem trước khi gửi link qua Zalo/Messenger
  },
  // TODO: thay bằng các mốc thật trong ngày
  timeline: [
    { time: "7:00", title: "Lễ tốt nghiệp", note: "Buổi lễ chính thức", emoji: "🎓" },
    { time: "11:00", title: "Chụp ảnh kỷ niệm", note: "Ảnh gia đình, bạn bè và nhóm dự án", emoji: "📸" },
  ],
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const ceremonyMs = new Date(content.startsAt).getTime();
