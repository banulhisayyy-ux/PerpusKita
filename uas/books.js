// books.js - Mock Database awal untuk aplikasi perpustakaan (Global Scope)

const initialBooks = [
  { id: 104, title: "Algoritma dan Struktur Data", author: "Rinaldi Munir", year: 2011, category: "Komputer", isbn: "978-602-8758-28-4", available: true },
  { id: 101, title: "Seni Pemrograman Komputer", author: "Donald Knuth", year: 1968, category: "Komputer", isbn: "978-0201896831", available: true },
  { id: 108, title: "Laskar Pelangi", author: "Andrea Hirata", year: 2005, category: "Fiksi", isbn: "978-979-3062-79-2", available: true },
  { id: 103, title: "Dasar Pemrograman Web", author: "Abdul Kadir", year: 2013, category: "Komputer", isbn: "978-979-29-3512-7", available: false },
  { id: 107, title: "Bumi Manusia", author: "Pramoedya Ananta Toer", year: 1980, category: "Sejarah", isbn: "978-979-97312-3-4", available: true },
  { id: 102, title: "Fisika Dasar", author: "Halliday & Resnick", year: 2010, category: "Sains", isbn: "978-602-8758-00-0", available: true },
  { id: 106, title: "Pengantar Kecerdasan Buatan", author: "Suyanto", year: 2014, category: "Komputer", isbn: "978-602-1514-41-2", available: true },
  { id: 105, title: "Negeri 5 Menara", author: "A. Fuadi", year: 2009, category: "Fiksi", isbn: "978-979-22-4865-4", available: true }
];

const categoryTree = {
  name: "Perpustakaan",
  children: [
    {
      name: "Komputer",
      children: [
        { name: "Pemrograman", children: [{ name: "JavaScript" }, { name: "Python" }] },
        { name: "Sistem Operasi", children: [] },
        { name: "Kecerdasan Buatan", children: [] }
      ]
    },
    {
      name: "Fiksi",
      children: [
        { name: "Novel", children: [] },
        { name: "Cerpen", children: [] }
      ]
    },
    {
      name: "Sains",
      children: [
        { name: "Fisika", children: [] },
        { name: "Matematika", children: [] }
      ]
    },
    {
      name: "Sejarah",
      children: [
        { name: "Nasional", children: [] },
        { name: "Dunia", children: [] }
      ]
    }
  ]
};

const initialReservations = [
  { id: "R1", studentName: "Budi", bookTitle: "Seni Pemrograman Komputer", date: "2026-06-19" },
  { id: "R2", studentName: "Siti", bookTitle: "Algoritma dan Struktur Data", date: "2026-06-19" },
  { id: "R3", studentName: "Andi", bookTitle: "Bumi Manusia", date: "2026-06-19" }
];

const initialHistory = [
  { id: "H1", type: "Peminjaman", description: "Budi meminjam 'Seni Pemrograman Komputer'", timestamp: "10:15" },
  { id: "H2", type: "Pengembalian", description: "Siti mengembalikan 'Dasar Pemrograman Web'", timestamp: "11:20" }
];
