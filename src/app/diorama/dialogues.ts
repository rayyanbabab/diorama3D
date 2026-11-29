import type { RoomType, WeatherMode } from "./types";

export interface DialogueEntry {
  speaker: "gio" | "almeira";
  text: string;
  emoji: string;
}

export const DIALOGUES: Record<RoomType, DialogueEntry[]> = {
  workspaces: [
    { speaker: "gio", text: "Lagi debug algoritma Three.js nih, doain lancar ya!", emoji: "💻" },
    { speaker: "almeira", text: "Semangat Gio! Jangan lupa regangkan punggung dan minum air.", emoji: "🌸" },
    { speaker: "gio", text: "Fokus banget bacanya Almeira, buku apa yang lagi dibaca?", emoji: "📖" },
    { speaker: "almeira", text: "Buku teori warna dan estetika ruang! Menarik banget lho.", emoji: "✨" },
    { speaker: "gio", text: "Nanti kalau udah selesai, mau aku seduhin kopi atau teh?", emoji: "☕" },
    { speaker: "almeira", text: "Teh chamomile hangat kayaknya cocok banget deh~", emoji: "🍵" },
  ],
  living: [
    { speaker: "gio", text: "Hahaha liat nih manuverku! Susul kalau bisa, Almeira! 🚗💨", emoji: "🎮" },
    { speaker: "almeira", text: "Jangan sombong dulu! Nitro-ku baru aja penuh, awas ya! 💥", emoji: "⚡" },
    { speaker: "gio", text: "Popcornnya enak banget, siapa yang buat tadi?", emoji: "🍿" },
    { speaker: "almeira", text: "Aku yang bikin dong, spesial ada taburan karamelnya!", emoji: "😋" },
    { speaker: "almeira", text: "Mochi lucu banget ya tidurnya melingkar kayak donat 🐱", emoji: "🍩" },
    { speaker: "gio", text: "Iya, ekornya goyang-goyang terus kalau denger suara TV.", emoji: "🐾" },
  ],
  kitchen: [
    { speaker: "almeira", text: "Pancakenya udah dibalik! Mau topping madu atau selai stroberi?", emoji: "🥞" },
    { speaker: "gio", text: "Dua-duanya boleh nggak? Wanginya bikin laper banget!", emoji: "🤤" },
    { speaker: "gio", text: "Kopi espressonya udah siap nih, aromanya mantap banget.", emoji: "☕" },
    { speaker: "almeira", text: "Wah makasih Gio! Cocok banget dinikmati selagi hangat.", emoji: "🥰" },
    { speaker: "gio", text: "Di kulkas masih ada jus jeruk dingin nggak ya?", emoji: "🍊" },
    { speaker: "almeira", text: "Ada di rak bawah pintu kulkas, ambil aja!", emoji: "🧊" },
  ],
  balcony: [
    { speaker: "gio", text: "Gimana lagunya? Petikan gitar baruku kedengeran merdu kan?", emoji: "🎸" },
    { speaker: "almeira", text: "Suka banget! Nadanya bikin suasana balkon jadi tenang.", emoji: "🎶" },
    { speaker: "almeira", text: "Lewat teleskop, kawah bulannya kelihatan jelas banget malam ini!", emoji: "🔭" },
    { speaker: "gio", text: "Sini gantian aku liat! Eh ada bintang jatuh lewat barusan!", emoji: "🌠" },
    { speaker: "almeira", text: "Bunga-bunga di pot udah mulai mekar harum, senangnya~", emoji: "🌷" },
    { speaker: "gio", text: "Berkat tangan dingin kamu yang rajin nyiram tiap hari.", emoji: "🪴" },
  ],
  fullHouse: [
    { speaker: "gio", text: "Rumah diorama kita rasanya hangat dan hidup banget ya.", emoji: "🏡" },
    { speaker: "almeira", text: "Iya, setiap sudutnya punya cerita manis sendiri ❤️", emoji: "✨" },
  ],
};

export const WEATHER_DIALOGUES: Record<WeatherMode, DialogueEntry[]> = {
  auto: [
    { speaker: "gio", text: "Waktu berlalu cepat kalau kita beraktivitas bareng ya.", emoji: "⏰" },
  ],
  day: [
    { speaker: "almeira", text: "Sinar matahari pagi masuk lewat jendela, hangat banget!", emoji: "☀️" },
    { speaker: "gio", text: "Pagi yang cerah untuk memulai hari dengan semangat baru!", emoji: "✨" },
  ],
  sunset: [
    { speaker: "gio", text: "Warna langit golden hour di luar jendela estetik parah...", emoji: "🌅" },
    { speaker: "almeira", text: "Cahaya oranye keemasannya bikin ruangan berasa tenang banget.", emoji: "🧡" },
  ],
  night: [
    { speaker: "almeira", text: "Bintang-bintang malam ini bersinar terang banget di langit.", emoji: "🌙" },
    { speaker: "gio", text: "Jangan begadang kemalaman ya, jaga kesehatanmu juga.", emoji: "🌌" },
  ],
  rain: [
    { speaker: "almeira", text: "Suara rintik hujan di luar jendela bikin betah di dalam rumah...", emoji: "🌧️" },
    { speaker: "gio", text: "Hawa dingin begini enaknya nikmati alunan musik lo-fi santai.", emoji: "☕" },
  ],
};
