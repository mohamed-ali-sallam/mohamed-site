// ============================================================
//  إعدادات الموقع — عدّل من هنا وبس
//  تواريخ الامتحانات: اكتب التاريخ بالشكل "2027-01-15" بدل null.
//  الجدول الأسبوعي: زوّد سطر في schedule بالشكل
//  { day: "السبت", time: "٦:٠٠ م", subject: "management", title: "محاضرة ٢" }
// ============================================================
window.SITE_CONFIG = {
  exams: {
    "management":      "2026-12-27",
    "genetics":        "2027-01-20",
    "chemistry":       "2026-12-30",
    "botany":          "2027-01-10",
    "english":         "2027-01-17",
    "rural-society":   "2027-01-13",
    "communication":   "2027-01-03"
  },
  examTitles: {
    "management":      "مبادئ الإدارة والتسويق",
    "genetics":        "مبادئ الوراثة",
    "chemistry":       "الكيمياء العضوية والتحليلية",
    "botany":          "النبات الزراعي",
    "english":         "اللغة الإنجليزية ١",
    "rural-society":   "علم الاجتماع الريفي",
    "communication":   "مهارات الاتصال"
  },
  examTime: "15:00",
  examNote: "الامتحان من ٣:٠٠ م لـ٥:٣٠ م — مبنى كلية الزراعة، الدور الرابع والخامس.",
  plan: { minutesPerDay: 90 },
  schedule: [],
  totals: {"management": 5, "genetics": 6, "chemistry": 6, "botany": 6, "english": 4, "rural-society": 6, "communication": 4}
};
window.SUBJECTS_NAMES = {"management": "إدارة وتسويق", "genetics": "وراثة", "chemistry": "كيمياء", "botany": "نبات", "english": "إنجليزي", "rural-society": "اجتماع ريفي", "communication": "مهارات التواصل"};
