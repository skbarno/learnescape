/**
 * Authentic Bibliographic & Chapter Index Metadata extracted from the official
 * 2026 NCTB Class 9-10 Physics Textbook (Secondary Bangla Version):
 * "পদার্থবিজ্ঞান: নবম ও দশম শ্রেণি" (২০২৬ শিক্ষাবর্ষের জন্য পরিমার্জিত, অক্টোবর ২০২৫ সংস্করণ)
 * Verified page count: 366 PDF pages (Vectorized/outlined pages requiring Vision OCR).
 */

export interface NctbChapterTocEntry {
  chapterNumber: number;
  titleBn: string;
  titleEn: string;
  bookPageStart: number;
  bookPageEnd: number;
  escapeRoomId: string | null;
  ocrStatus: "loaded_full" | "toc_indexed";
}

export const NCTB_PHYSICS_2026_BOOK = {
  id: "nctb-phy-9-10-2026",
  titleBn: "পদার্থবিজ্ঞান: নবম ও দশম শ্রেণি",
  titleEn: "Physics: Class 9-10 (Secondary Bangla Version)",
  publisherBn: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি), বাংলাদেশ",
  publisherEn: "National Curriculum and Textbook Board (NCTB), Bangladesh",
  editionYear: 2026,
  revisedDateBn: "পরিমার্জিত সংস্করণ: অক্টোবর, ২০২৫",
  totalPdfPages: 366,
  embeddedTextCharsSampled: 0,
  ingestionMethod: "Cloudflare Worker Gemini Vision OCR (366-page outlined textbook)",
  licenseNote: "Official Government of Bangladesh free-distribution textbook (Non-commercial educational attribution).",
  chapters: [
    {
      chapterNumber: 1,
      titleBn: "ভৌত রাশি এবং তাদের পরিমাপ",
      titleEn: "Physical Quantities And Their Measurement",
      bookPageStart: 1,
      bookPageEnd: 31,
      escapeRoomId: "phy-c9-ch01",
      ocrStatus: "loaded_full",
    },
    {
      chapterNumber: 2,
      titleBn: "গতি",
      titleEn: "Motion",
      bookPageStart: 32,
      bookPageEnd: 61,
      escapeRoomId: "phy-c10-ch02",
      ocrStatus: "loaded_full",
    },
    {
      chapterNumber: 3,
      titleBn: "বল",
      titleEn: "Force",
      bookPageStart: 62,
      bookPageEnd: 97,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 4,
      titleBn: "কাজ, ক্ষমতা ও শক্তি",
      titleEn: "Work, Power and Energy",
      bookPageStart: 98,
      bookPageEnd: 126,
      escapeRoomId: "phy-c10-ch04",
      ocrStatus: "loaded_full",
    },
    {
      chapterNumber: 5,
      titleBn: "পদার্থের অবস্থা ও চাপ",
      titleEn: "State of Matter and Pressure",
      bookPageStart: 127,
      bookPageEnd: 158,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 6,
      titleBn: "বস্তুর ওপর তাপের প্রভাব",
      titleEn: "Effect of Heat on Matter",
      bookPageStart: 159,
      bookPageEnd: 185,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 7,
      titleBn: "তরঙ্গ ও শব্দ",
      titleEn: "Waves and Sound",
      bookPageStart: 186,
      bookPageEnd: 209,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 8,
      titleBn: "আলোর প্রতিফলন",
      titleEn: "Reflection of Light",
      bookPageStart: 210,
      bookPageEnd: 240,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 9,
      titleBn: "আলোর প্রতিসরণ",
      titleEn: "Refraction of Light",
      bookPageStart: 241,
      bookPageEnd: 269,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 10,
      titleBn: "স্থির বিদ্যুৎ",
      titleEn: "Static Electricity",
      bookPageStart: 270,
      bookPageEnd: 297,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 11,
      titleBn: "চল বিদ্যুৎ",
      titleEn: "Current Electricity",
      bookPageStart: 298,
      bookPageEnd: 328,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 12,
      titleBn: "বিদ্যুতের চৌম্বক ক্রিয়া",
      titleEn: "Magnetic Effect of Current",
      bookPageStart: 329,
      bookPageEnd: 345,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
    {
      chapterNumber: 13,
      titleBn: "তেজস্ক্রিয়তা ও ইলেকট্রনিকস",
      titleEn: "Radioactivity and Electronics",
      bookPageStart: 346,
      bookPageEnd: 361,
      escapeRoomId: null,
      ocrStatus: "toc_indexed",
    },
  ] as NctbChapterTocEntry[],
};
