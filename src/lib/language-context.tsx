"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "bn";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Nav
    "nav.brand": "Learnescape",
    "nav.brand_sub": "Learnescape Engine",
    "nav.student_dashboard": "Student Portal",
    "nav.institution_dashboard": "Teacher Command",
    "nav.multiplayer": "Multiplayer Lobby",
    "nav.congress_hub": "Congress Hub",
    "nav.login": "Sign In",
    "nav.signup": "Join Free",
    "nav.demo_user": "Demo Student",
    "nav.demo_admin": "Demo Admin",
    "nav.logout": "Sign Out",

    // General UI
    "ui.switch_lang": "Language",
    "ui.switch_theme": "Theme",
    "ui.developed_by": "Architected by Sandipta Karmakar Barno",
    "ui.congress_track": "International AI Builders Congress 2026: LearnSphere AI Track",
    "ui.copy_link": "Copy Link",
    "ui.copied": "Copied to Clipboard",
    "ui.close": "Close",
    "ui.back": "Back",
    "ui.continue": "Continue",
    "ui.submit": "Submit Verification",
    "ui.loading": "Processing...",

    // Hero / Landing
    "hero.badge": "AI-Native Gamified Learning for Bangladesh & Global Curricula",
    "hero.title": "Stop Memorizing. Escape the Textbook.",
    "hero.subtitle": "Transforming NCTB Class 1 to 12 chapters and custom PDFs into multi-chamber tactical escape rooms. Solve puzzles, simulate real crises, and submit physical handwritten proofs to unlock every door.",
    "hero.cta_play": "Enter Live Escape Room",
    "hero.cta_demo_user": "One-Click Demo as Tanvir (Class 10)",
    "hero.cta_teacher": "Teacher Command Portal",
    "hero.stat_students": "Target: NCTB Class 1-12",
    "hero.stat_reduction": "Target: Semantic Caching",
    "hero.stat_accuracy": "3 Rigged Mixamo GLB Heroes",
    "hero.stat_retention": "Target: 3-5 Min Arena Match",

    // How it works
    "how.title": "The 4-Chamber Escape Architecture",
    "how.subtitle": "Four rigorous cognitive thresholds before any door unlocks.",
    "how.chamber1_title": "Chamber 1: Conceptual Reconnaissance",
    "how.chamber1_desc": "Time-pressured identification of foundational laws, terminology, and key formulas.",
    "how.chamber2_title": "Chamber 2: Analytical Conundrum",
    "how.chamber2_desc": "Interactive equation balancing, diagram decryption, and multi-variable logic puzzles.",
    "how.chamber3_title": "Chamber 3: Applied Crisis Simulation",
    "how.chamber3_desc": "A catastrophic scenario where theoretical chapter laws must be correctly synthesized to stabilize the system.",
    "how.chamber4_title": "Chamber 4: The Khata Proof Vault Lock",
    "how.chamber4_desc": "Active physical recall: solve the final problem in your notebook, snap a photo, and let AI Vision verify your handwritten derivation.",

    // Dashboard
    "dash.welcome": "Welcome back",
    "dash.rank": "Current Rank",
    "dash.streak": "Day Streak",
    "dash.xp": "Total Scholar XP",
    "dash.syllabus_mastery": "Syllabus Mastery",
    "dash.quick_launch": "Quick Mission Launch",
    "dash.upload_title": "Snap or Upload to Escape",
    "dash.upload_desc": "Drop any textbook photo (JPG/PNG) or lecture PDF to generate an instant 4-chamber room.",
    "dash.join_code": "Enter 6-Digit Room Code",
    "dash.my_syllabus": "Class 10 NCTB Curriculum Explorer",
    "dash.switch_class": "Change Academic Class",
    "dash.weak_spots": "AI Diagnostic: Weak Spot Targets",
    "dash.leaderboard": "Weekly Squad Leaderboard",

    // Institution
    "inst.title": "Institution & Teacher Command",
    "inst.subtitle": "Manage batches, assign curriculum escape missions, and inspect authentic handwritten student khata submissions.",
    "inst.active_batches": "Active Batches & Classrooms",
    "inst.create_batch": "Create New Batch",
    "inst.assign_mission": "Assign Chapter Mission",
    "inst.student_matrix": "Student Mastery Matrix",
    "inst.view_khata": "Inspect Handwritten Submissions",
    "inst.export_report": "Export Performance CSV",

    // Escape Game
    "escape.chamber": "Chamber",
    "escape.of": "of",
    "escape.time_left": "Time Remaining",
    "escape.ai_hint": "Request AI Teacher Clue (-50 XP)",
    "escape.locked": "Door Sealed: Solve Lock",
    "escape.unlock_action": "Disengage Seal",
    "escape.khata_instruction": "Solve the derivation below on your paper notebook (khata). Take a clear photo or upload to clear the vault lock.",
    "escape.escaped_title": "Chamber Decontaminated. Escape Achieved!",
    "escape.escaped_subtitle": "You have conquered all 4 chambers and demonstrated authentic conceptual mastery.",
    "escape.download_card": "Download Scholar Profile Card",
    "escape.next_mission": "Launch Next Chapter",

    // Congress Hub
    "hub.title": "International AI Builders Congress 2026: Evaluation Hub",
    "hub.route_app": "1. Live App",
    "hub.route_demo_user": "2. Demo Student",
    "hub.route_demo_admin": "3. Demo Admin",
    "hub.route_admin": "4. Super Admin CMS",
    "hub.route_data": "5. Data & Pipelines",
    "hub.route_security": "6. Security & Privacy",
    "hub.route_architecture": "7. System Architecture",
    "hub.route_presentation": "8. Product Presentation",
    "hub.route_pitchdeck": "9. YC Pitch Deck",
    "hub.route_audit": "10. Live Global Audit",
  },
  bn: {
    // Nav
    "nav.brand": "লার্নএসকেপ",
    "nav.brand_sub": "লার্নএসকেপ ইঞ্জিন",
    "nav.student_dashboard": "শিক্ষার্থী পোর্টাল",
    "nav.institution_dashboard": "শিক্ষক কমান্ড",
    "nav.multiplayer": "মাল্টিপ্লেয়ার লবি",
    "nav.congress_hub": "কংগ্রেস হাব",
    "nav.login": "প্রবেশ করুন",
    "nav.signup": "যুক্ত হোন",
    "nav.demo_user": "ডেমো শিক্ষার্থী",
    "nav.demo_admin": "ডেমো অ্যাডমিন",
    "nav.logout": "প্রস্থান",

    // General UI
    "ui.switch_lang": "ভাষা",
    "ui.switch_theme": "থিম",
    "ui.developed_by": "স্থপতি: সান্দীপ্ত কর্মকার বর্ণ",
    "ui.congress_track": "ইন্টারন্যাশনাল এআই বিল্ডার্স কংগ্রেস ২০২৬: লার্নস্ফিয়ার এআই ট্র্যাক",
    "ui.copy_link": "লিঙ্ক কপি",
    "ui.copied": "ক্লিপবোর্ডে কপি হয়েছে",
    "ui.close": "বন্ধ করুন",
    "ui.back": "পেছনে",
    "ui.continue": "চালিয়ে যান",
    "ui.submit": "যাচাইকরণ জমা দিন",
    "ui.loading": "প্রক্রিয়াকরণ হচ্ছে...",

    // Hero / Landing
    "hero.badge": "বাংলাদেশ ও বৈশ্বিক পাঠ্যক্রমের জন্য এআই-চালিত গেমিফাইড শিক্ষা",
    "hero.title": "মুখস্থ বন্ধ করো। পাঠ্যবই থেকে মুক্তি নাও।",
    "hero.subtitle": "এনসিটিবি ১ম থেকে ১২শ শ্রেণির অধ্যায় ও যেকোনো পিডিএফকে রূপান্তর করুন বহুস্তরের ট্যাকটিকাল এস্কেপ রুমে। ধাঁধা সমাধান করুন, সংকট মোকাবিলা করুন এবং খাতায় নিজ হাতে লিখে দরজা আনলক করুন।",
    "hero.cta_play": "লাইভ এস্কেপ রুমে প্রবেশ",
    "hero.cta_demo_user": "১০ম শ্রেণির তানভীর হিসেবে সরাসরি ডেমো",
    "hero.cta_teacher": "শিক্ষক কমান্ড পোর্টাল",
    "hero.stat_students": "লক্ষ্য: এনসিটিবি ১ম-১২শ শ্রেণি",
    "hero.stat_reduction": "লক্ষ্য: সেমান্টিক ক্যাশিং",
    "hero.stat_accuracy": "৩টি রিগড মিক্সামো হিরো",
    "hero.stat_retention": "লক্ষ্য: ৩-৫ মিনিট ম্যাচ",

    // How it works
    "how.title": "৪-স্তরের এস্কেপ স্থাপত্য",
    "how.subtitle": "দরজা খোলার আগে চারটি ধারাবাহিক বুদ্ধিবৃত্তিক স্তর অতিক্রম করতে হবে।",
    "how.chamber1_title": "চেম্বার ১: প্রাথমিক ধারণা যাচাই",
    "how.chamber1_desc": "নির্দিষ্ট সময়ের মধ্যে মূল সূত্র, সংজ্ঞা ও প্রতীক সঠিকভাবে মেলানো।",
    "how.chamber2_title": "চেম্বার ২: বিশ্লেষণী সমীকরণ ধাঁধা",
    "how.chamber2_desc": "সমীকরণ মেলানো, সার্কিট যুক্তি ও বহুমাত্রিক হিসাব ধাঁধা সমাধান।",
    "how.chamber3_title": "চেম্বার ৩: ফলিত সংকট সিমুলেশন",
    "how.chamber3_desc": "একটি জটিল সিস্টেমে অধ্যায়ের বিজ্ঞান বা গণিতের তত্ত্ব প্রয়োগ করে বিপর্যয় ঠেকানো।",
    "how.chamber4_title": "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
    "how.chamber4_desc": "সক্রিয় স্মরণ: খাতায় নিজ হাতে প্রমাণটি লিখে ছবি তুলুন, এআই ভিশন তাৎক্ষণিক যাচাই করে দরজা খুলবে।",

    // Dashboard
    "dash.welcome": "স্বাগতম",
    "dash.rank": "বর্তমান র্যাংক",
    "dash.streak": "টানা দিন",
    "dash.xp": "মোট স্কলার এক্সপি",
    "dash.syllabus_mastery": "সিলেবাস সম্পন্ন",
    "dash.quick_launch": "দ্রুত মিশন শুরু",
    "dash.upload_title": "ছবি বা পিডিএফ আপলোড করে এস্কেপ",
    "dash.upload_desc": "পাঠ্যবইয়ের পাতা বা শিটের ছবি/পিডিএফ দিলেই তৈরি হবে তাৎক্ষণিক ৪-চেম্বারের এস্কেপ রুম।",
    "dash.join_code": "৬-সংখ্যার রুম কোড দিন",
    "dash.my_syllabus": "১০ম শ্রেণি এনসিটিবি সিলেবাস এক্সপ্লোরার",
    "dash.switch_class": "শ্রেণি পরিবর্তন",
    "dash.weak_spots": "এআই শিক্ষক বিশ্লেষণ: দুর্বল অধ্যায় লক্ষ্য",
    "dash.leaderboard": "সাপ্তাহিক স্কোরবোর্ড",

    // Institution
    "inst.title": "প্রতিষ্ঠান ও শিক্ষক কমান্ড ড্যাশবোর্ড",
    "inst.subtitle": "ব্যাচ পরিচালনা করুন, অধ্যায়ের এস্কেপ হোমওয়ার্ক দিন এবং শিক্ষার্থীদের আসল খাতার ছবি যাচাই করুন।",
    "inst.active_batches": "সক্রিয় ব্যাচ ও শ্রেণিকক্ষ",
    "inst.create_batch": "নতুন ব্যাচ তৈরি করুন",
    "inst.assign_mission": "অধ্যায়ের মিশন অ্যাসাইন করুন",
    "inst.student_matrix": "শিক্ষার্থী পারফরম্যান্স ম্যাট্রিক্স",
    "inst.view_khata": "খাতার জমা ও সমাধান দেখুন",
    "inst.export_report": "সিএসভি রিপোর্ট ডাউনলোড",

    // Escape Game
    "escape.chamber": "চেম্বার",
    "escape.of": "এর",
    "escape.time_left": "বাকি সময়",
    "escape.ai_hint": "এআই শিক্ষক ক্লু নিন (-৫০ এক্সপি)",
    "escape.locked": "দরজা সিল করা: লক সমাধান করুন",
    "escape.unlock_action": "দরজা আনলক করুন",
    "escape.khata_instruction": "নিচের গাণিতিক প্রমাণটি আপনার খাতায় সমাধান করুন। পরিষ্কার ছবি তুলে আপলোড করলে ভল্ট লক খুলবে।",
    "escape.escaped_title": "চেম্বার সফলভাবে উন্মুক্ত। এস্কেপ সম্পন্ন!",
    "escape.escaped_subtitle": "আপনি ৪টি স্তরই সফলভাবে পার করেছেন এবং সত্যিকার মেধার প্রমাণ দিয়েছেন।",
    "escape.download_card": "স্কলার প্রোফাইল কার্ড ডাউনলোড",
    "escape.next_mission": "পরবর্তী অধ্যায়ের মিশন শুরু",

    // Congress Hub
    "hub.title": "ইন্টারন্যাশনাল এআই বিল্ডার্স কংগ্রেস ২০২৬: মূল্যায়ন হাব",
    "hub.route_app": "১. মূল অ্যাপ",
    "hub.route_demo_user": "২. ডেমো শিক্ষার্থী",
    "hub.route_demo_admin": "৩. ডেমো অ্যাডমিন",
    "hub.route_admin": "৪. সুপার অ্যাডমিন সিএমএস",
    "hub.route_data": "৫. ডাটা ও পাইপলাইন",
    "hub.route_security": "৬. নিরাপত্তা ও গোপনীয়তা",
    "hub.route_architecture": "৭. সিস্টেম স্থাপত্য",
    "hub.route_presentation": "৮. প্রোডাক্ট প্রেজেন্টেশন",
    "hub.route_pitchdeck": "৯. ওয়াইসি পিচ ডেক",
    "hub.route_audit": "১০. লাইভ গ্লোবাল অডিট",
  },
};

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("l2s_lang") as Language;
    if (saved === "en" || saved === "bn") {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("l2s_lang", lang);
    if (lang === "bn") {
      document.documentElement.classList.add("font-bangla");
    } else {
      document.documentElement.classList.remove("font-bangla");
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
