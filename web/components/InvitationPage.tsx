"use client";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, CalendarPlus, GraduationCap, Heart, MapPin, MessageCircleHeart, Navigation, PartyPopper, Camera, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Countdown, useCeremonyState } from "./Countdown";
import { Envelope } from "./Envelope";
import { Photo, Reveal, SectionTitle } from "./Reveal";
import { EmojiSticker, Float, Burst, Marquee, Sparkle } from "./Stickers";
import { RsvpForm } from "./RsvpForm";
import { WishForm } from "./WishForm";
import { WishWall } from "./WishWall";
import { greeting, PUBLIC_BASE, type Invitation } from "@/lib/api";
import { ceremonyMs, content } from "@/lib/content";

const dateText = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
}).format(ceremonyMs);

function downloadIcs() {
  const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//graduation-invitation//VN", "BEGIN:VEVENT",
    `UID:graduation-${ceremonyMs}@invitation`, `DTSTAMP:${fmt(Date.now())}`,
    `DTSTART:${fmt(ceremonyMs)}`, `DTEND:${fmt(ceremonyMs + content.durationMinutes * 60000)}`,
    `SUMMARY:Lễ tốt nghiệp của ${content.shortName}`,
    `LOCATION:${content.venue.name}\\, ${content.venue.address}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = "le-tot-nghiep.ics";
  a.click();
  URL.revokeObjectURL(a.href);
}

export function InvitationPage({ invitation }: { invitation: Invitation | null }) {
  const g = greeting(invitation);
  const reduce = useReducedMotion();
  const { over } = useCeremonyState();
  const [envelopeKey] = useState(() => `opened:${invitation?.slug ?? "public"}`);
  // Read after mount so server and first client render match; returning visitors skip the envelope.
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (sessionStorage.getItem(envelopeKey) === "1") setSeen(true); }, [envelopeKey]);

  function onOpen() {
    sessionStorage.setItem(envelopeKey, "1");
    if (invitation && !sessionStorage.getItem(`counted:${invitation.slug}`)) {
      sessionStorage.setItem(`counted:${invitation.slug}`, "1");
      fetch(`${PUBLIC_BASE}/api/v1/invitations/${encodeURIComponent(invitation.slug)}/open`, { method: "POST" }).catch(() => {});
    }
  }

  const [before] = content.honoree.split(content.shortName);

  return (
    <main className="overflow-x-hidden">
      {!seen && <Envelope line={g?.heading ?? "Thiệp mời tốt nghiệp"} onOpen={onOpen} />}

      {/* Hero */}
      <section className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-20 text-center">
        <div className="absolute -left-24 top-24 h-64 w-64 rounded-full border-2 border-ink bg-pop-sky/70" />
        <div className="absolute -right-20 bottom-32 h-56 w-56 rounded-full border-2 border-ink bg-pop-pink/70" />
        <Float className="left-[6%] top-[14%]" rotate={-12}><EmojiSticker emoji="🎓" size={72} bg="var(--lime)" /></Float>
        <Float className="right-[7%] top-[10%]" rotate={14} delay={1}><Sparkle size={56} color="var(--orange)" /></Float>
        <Float className="bottom-[20%] left-[8%] hidden sm:block" rotate={10} delay={2}><EmojiSticker emoji="🎉" size={60} bg="var(--pink)" /></Float>
        <Float className="bottom-[14%] right-[9%] hidden sm:block" rotate={-10} delay={1.5}><EmojiSticker emoji="📸" size={60} bg="var(--sky)" /></Float>

        <motion.p initial={reduce ? false : { opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="pill relative z-10">
          <GraduationCap size={16} />{content.degreeLine}
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: -2 }} transition={{ delay: 0.5, type: "spring", bounce: 0.4 }}
          className="relative z-10 mt-8">
          <div className="absolute -inset-2 -rotate-3 rounded-[2.5rem] border-2 border-ink bg-pop-blue" />
          <Photo src={content.images.portrait} alt="Ảnh chân dung"
            className="relative h-72 w-60 rounded-[2rem] border-2 border-ink shadow-[6px_6px_0_var(--ink)] sm:h-80 sm:w-64" />
          <div className="absolute -bottom-6 -right-10 rotate-12"><Burst size={92} color="var(--orange)">2022<br />2026</Burst></div>
        </motion.div>
        <motion.h1 initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}
          className="font-display relative z-10 mt-14 text-5xl font-extrabold leading-[1.05] sm:text-7xl">
          {before}<mark className="mx-1 inline-block -rotate-2 rounded-xl border-2 border-ink bg-pop-pink px-3">{content.shortName}</mark>
        </motion.h1>
        <p className="relative z-10 mt-5 max-w-md font-medium text-ink/80">{content.institution}</p>
        <p className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-5 py-2 font-bold shadow-[3px_3px_0_var(--ink)]">
          <CalendarDays size={18} />{dateText} · 11:00
        </p>
        <a href="#details" className="relative z-10 mt-12 animate-bounce text-sm font-bold">Cuộn xuống nhé 👇</a>
      </section>

      <Marquee items={["Tốt nghiệp 🎓", "09.01.2027 📅", "HCMUTE 🏫", "Cùng ăn mừng 🎉", "Chụp thật nhiều ảnh 📸"]} />

      {/* Greeting */}
      <section id="details" className="mx-auto max-w-2xl px-6 py-24 text-center">
        <Reveal className="card-pop relative bg-white px-6 py-10">
          <Float className="-left-6 -top-6" rotate={-15}><EmojiSticker emoji="💌" size={56} bg="var(--pink)" /></Float>
          <Float className="-bottom-5 -right-5" rotate={12} delay={1}><Sparkle size={48} color="var(--lime)" /></Float>
          <p className="font-display text-3xl font-extrabold leading-snug sm:text-4xl">{g ? g.heading : "Thân mời bạn"} 💙</p>
          <p className="mt-5 leading-relaxed text-ink/80">
            {over
              ? "Cảm ơn bạn đã đến chung vui và gửi những lời chúc ấm áp trong ngày đặc biệt này."
              : g?.custom
              ? g.custom
              : "đến chung vui cùng mình trong ngày mình đóng lại một chương 📖 và mở ra chương mới 🚀. Bốn năm qua có bạn đồng hành là may mắn lắm 🍀, nên ngày này mình muốn có bạn ở đó! 🎓✨"}
          </p>
        </Reveal>
      </section>

      {/* Time */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <SectionTitle eyebrow="Thời gian" title={over ? "Một ngày đáng nhớ" : "Đếm ngược đến ngày lễ"} icon={<Clock size={14} />} tint="var(--pink)" />
        <Reveal><Countdown /></Reveal>
        {!over && <Reveal className="mt-10 text-center"><button className="btn btn-ghost" onClick={downloadIcs}><CalendarPlus size={18} />Thêm vào lịch</button></Reveal>}
      </section>

      {/* Venue */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <SectionTitle eyebrow="Địa điểm" title={content.venue.name} icon={<MapPin size={14} />} tint="var(--sky)" />
        <Reveal className="text-center">
          <p className="font-medium">{content.venue.address}</p>
          <div className="relative mx-auto mt-8 w-full max-w-sm rotate-1">
            <span className="tape" />
            {content.images.map ? (
              <a href={content.images.map} target="_blank" rel="noreferrer" aria-label="Xem ảnh bản đồ kích thước đầy đủ">
                <Photo src={content.images.map} alt="Ảnh bản đồ chỉ đường" className="aspect-[1489/2048] w-full rounded-2xl border-2 border-ink shadow-[6px_6px_0_var(--ink)]" />
              </a>
            ) : (
              <Photo src={null} alt="Ảnh bản đồ chỉ đường" className="aspect-[1489/2048] w-full rounded-2xl border-2 border-ink shadow-[6px_6px_0_var(--ink)]" />
            )}
          </div>
          {content.images.map && <p className="mt-4 text-xs font-semibold text-ink/60">Chạm vào ảnh để phóng to 🔍</p>}
          <a className="btn mt-6" href={content.venue.mapsUrl} target="_blank" rel="noreferrer"><Navigation size={18} />Mở Google Maps</a>
        </Reveal>
      </section>

      {/* Timeline */}
      <section className="mx-auto max-w-xl px-6 py-16">
        <SectionTitle eyebrow="Trong ngày" title="Lịch trình" icon={<PartyPopper size={14} />} tint="var(--orange)" />
        <ol className="space-y-6">
          {content.timeline.map((t, i) => (
            <Reveal key={t.time + t.title}>
              <li className="card-pop flex items-center gap-4 p-4" style={{ transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
                <EmojiSticker emoji={t.emoji ?? "⭐"} size={56} bg={["var(--lime)", "var(--sky)", "var(--pink)", "var(--orange)"][i % 4]} />
                <div className="text-left">
                  <p className="font-display text-xl font-extrabold">{t.time} · {t.title}</p>
                  <p className="text-sm text-ink/70">{t.note}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {content.images.gallery.length > 0 && (
        <section className="mx-auto max-w-4xl px-6 py-16">
          <SectionTitle eyebrow="Kỷ niệm" title="Vài khoảnh khắc" icon={<Camera size={14} />} tint="var(--lilac)" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            {content.images.gallery.map((src) => (
              <Reveal key={src}>
                <Photo src={src} alt="Ảnh kỷ niệm" className="aspect-square w-full rounded-2xl border-2 border-ink shadow-[4px_4px_0_var(--ink)]" />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* RSVP */}
      {invitation && !over && (
        <section className="px-6 py-16">
          <SectionTitle eyebrow="Phản hồi" title="Bạn có đến được không?" icon={<Heart size={14} />} tint="var(--lime)" />
          <Reveal><RsvpForm slug={invitation.slug} initial={invitation.rsvp} /></Reveal>
        </section>
      )}

      {/* Wish */}
      <section className="px-6 py-16">
        <SectionTitle eyebrow="Lời chúc" title="Gửi đôi lời cho mình nha" icon={<MessageCircleHeart size={14} />} tint="var(--pink)" />
        <Reveal><WishForm slug={invitation?.slug} defaultName={invitation?.guestName} /></Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24 pt-8">
        <SectionTitle eyebrow="Tường lưu bút" title="Những lời chúc" icon={<Heart size={14} />} tint="var(--sky)" />
        <WishWall />
      </section>

      <Marquee items={["Cảm ơn bạn rất nhiều 💙", "See you on 09.01 🎓", "Thank you 🥳", "Hẹn gặp bạn nhé ✨"]} />
      <footer className="py-10 text-center text-sm font-semibold">Made with 💙 by {content.honoree} · 2027</footer>
    </main>
  );
}
