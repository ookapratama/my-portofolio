import { type Language } from "@/app/store/use-language";

const en = {
  nav: {
    label: "Main",
    projects: "Projects",
    experience: "Experience",
    contact: "Contact",
  },
  shell: {
    skip: "Skip to content",
    switchLanguage: "en: switch language to Indonesian",
    switchToLight: "dark: switch to light theme",
    switchToDark: "light: switch to dark theme",
    newTab: "(opens in new tab)",
  },
  hero: {
    role: "Developer: backend, machine learning, automation",
    intro: "Currently learning: DSA, System Design, and Computer Systems.",
    contact: "Contact",
    resume: "Resume",
  },
  projects: {
    title: "Projects",
    showAll: "Show all",
    showLess: "Show less",
    summaries: {
      bbgtk: "Official website for South Sulawesi's educator development center, covering teacher training and certification.",
      laptop: "An XGBoost model that predicts laptop prices from scraped marketplace data, deployed on Streamlit.",
      animalAr: "A mobile augmented reality app that teaches about animals with interactive 3D models.",
    },
  },
  timeline: {
    title: "Experience",
    career: "Career",
    education: "Education",
    organization: "Organizations",
    certificate: "Certificates",
    credential: "Credential",
    present: "present",
    duration: { yr: "yr", yrs: "yrs", mo: "mo", mos: "mos" },
  },
  work: {
    back: "Back to projects",
    source: "Source",
    live: "Live",
    description: "Description",
    pages: "Pages",
    techStack: "Tech Stack",
    coverAlt: "Cover image of",
    screenshotAlt: "Screenshot of",
  },
  errors: {
    notFoundTitle: "404: page not found",
    notFoundDesc: "That page does not exist.",
    errorTitle: "error: something went wrong",
    errorDesc: "An unexpected error occurred. You can try again.",
    retry: "Retry",
    home: "Back to home",
  },
  contact: {
    title: "Contact",
    desc: "Let's connect and explore collaborations.",
    email: "Email",
    form: {
      name: "Name",
      namePlaceholder: "Enter your name",
      email: "Email",
      emailPlaceholder: "Enter your email",
      message: "Message",
      messagePlaceholder: "Enter your message",
      submit: "Submit",
      submitting: "Sending...",
      successDesc: "Your message has been received! I appreciate your contact and will get back to you shortly.",
      errorDesc: "We couldn't send your message. Please try again in a moment.",
      validation: {
        nameMin: "Name must contain at least 3 characters.",
        emailInvalid: "Please enter a valid email.",
        messageMin: "Please write something more descriptive.",
      },
    },
  },
};

export type Translations = typeof en;

const id: Translations = {
  nav: {
    label: "Utama",
    projects: "Proyek",
    experience: "Pengalaman",
    contact: "Kontak",
  },
  shell: {
    skip: "Lewati ke konten",
    switchLanguage: "id: ganti bahasa ke English",
    switchToLight: "dark: ganti ke tema terang",
    switchToDark: "light: ganti ke tema gelap",
    newTab: "(buka di tab baru)",
  },
  hero: {
    role: "Developer: backend, machine learning, otomasi",
    intro: "Sedang dipelajari: DSA, Desain Sistem, dan Sistem Komputer.",
    contact: "Kontak",
    resume: "Resume",
  },
  projects: {
    title: "Proyek",
    showAll: "Lihat semua",
    showLess: "Tampilkan lebih sedikit",
    summaries: {
      bbgtk: "Situs resmi balai pengembangan guru Sulawesi Selatan, berisi pelatihan dan sertifikasi guru.",
      laptop: "Model XGBoost yang memprediksi harga laptop dari data marketplace, dipasang di Streamlit.",
      animalAr: "Aplikasi augmented reality mobile untuk mengenal hewan lewat model 3D interaktif.",
    },
  },
  timeline: {
    title: "Pengalaman",
    career: "Karier",
    education: "Pendidikan",
    organization: "Organisasi",
    certificate: "Sertifikat",
    credential: "Kredensial",
    present: "sekarang",
    duration: { yr: "thn", yrs: "thn", mo: "bln", mos: "bln" },
  },
  work: {
    back: "Kembali ke proyek",
    source: "Kode sumber",
    live: "Live",
    description: "Deskripsi",
    pages: "Halaman",
    techStack: "Teknologi",
    coverAlt: "Gambar sampul",
    screenshotAlt: "Tangkapan layar",
  },
  errors: {
    notFoundTitle: "404: halaman tidak ditemukan",
    notFoundDesc: "Halaman itu tidak ada.",
    errorTitle: "error: terjadi kesalahan",
    errorDesc: "Terjadi kesalahan tak terduga. Anda bisa mencoba lagi.",
    retry: "Coba lagi",
    home: "Kembali ke beranda",
  },
  contact: {
    title: "Kontak",
    desc: "Mari terhubung dan jelajahi peluang kolaborasi.",
    email: "Email",
    form: {
      name: "Nama",
      namePlaceholder: "Masukkan nama Anda",
      email: "Email",
      emailPlaceholder: "Masukkan email Anda",
      message: "Pesan",
      messagePlaceholder: "Masukkan pesan Anda",
      submit: "Kirim",
      submitting: "Mengirim...",
      successDesc: "Pesan Anda telah diterima! Terima kasih telah menghubungi saya, saya akan segera membalasnya.",
      errorDesc: "Pesan Anda gagal terkirim. Silakan coba lagi sesaat lagi.",
      validation: {
        nameMin: "Nama harus terdiri dari minimal 3 karakter.",
        emailInvalid: "Masukkan alamat email yang valid.",
        messageMin: "Tuliskan pesan yang lebih deskriptif.",
      },
    },
  },
};

export const translations: Record<Language, Translations> = { en, id };
