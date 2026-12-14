// ============================================
// ইমামপুর রহিমের নেছা সরকারি প্রাথমিক বিদ্যালয়
// Result Management System
// ============================================

const STORAGE_KEY = 'irmps_result_data_v1';
const SCHOOL_KEY = 'irmps_school_info';

const SUBJECTS = {
  junior: {
    compulsory: [
      { id: 'bangla', name: 'বাংলা' },
      { id: 'english', name: 'ইংরেজি' },
      { id: 'math', name: 'গণিত' }
    ],
    co: [
      { id: 'social_science', name: 'সামাজিক ও প্রাথমিক বিজ্ঞান (সমন্বিত)' },
      { id: 'religion', name: 'ধর্ম ও নৈতিক শিক্ষা' },
      { id: 'health', name: 'শারীরিক ও মানসিক স্বাস্থ্য' },
      { id: 'arts', name: 'শিল্পকলা' }
    ]
  },
  senior: {
    compulsory: [
      { id: 'bangla', name: 'বাংলা' },
      { id: 'english', name: 'ইংরেজি' },
      { id: 'math', name: 'গণিত' },
      { id: 'bangladesh', name: 'বাংলাদেশ ও বিশ্বপরিচয়' },
      { id: 'science', name: 'প্রাথমিক বিজ্ঞান' },
      { id: 'religion', name: 'ধর্ম ও নৈতিক শিক্ষা' }
    ],
    co: [
      { id: 'fine_arts', name: 'চারু ও কারুকলা' },
      { id: 'health', name: 'শারীরিক ও মানসিক স্বাস্থ্য' },
      { id: 'arts', name: 'শিল্পকলা' }
    ]
  }
};

const TERM_NAMES = {
  1: 'প্রথম প্রান্তিক মূল্যায়ন',
  2: 'দ্বিতীয় প্রান্তিক মূল্যায়ন',
  3: 'চূড়ান্ত মূল্যায়ন'
};

const TERM_SHORT = {
  1: 'প্রথম',
  2: 'দ্বিতীয়',
  3: 'চূড়ান্ত'
};

const TERM_BADGE = {
  1: 'প্রথম প্রান্তিক',
  2: 'দ্বিতীয় প্রান্তিক',
  3: 'চূড়ান্ত মূল্যায়ন'
};

const CLASS_NAMES = {
  0: 'প্রাক-প্রাথমিক', 1: '১ম শ্রেণি', 2: '২য় শ্রেণি', 3: '৩য় শ্রেণি', 4: '৪র্থ শ্রেণি', 5: '৫ম শ্রেণি'
};

/** মার্ক অনুপস্থিত কিনা (ধারাবাহিক/সামষ্টিক) */
function isAbsentMark(val, absentFlag) {
  if (absentFlag === true) return true;
  if (val === 'AB' || val === 'A' || val === 'absent' || val === 'অনুপস্থিত') return true;
  return false;
}

/** সংখ্যাসূচক মার্ক (অনুপস্থিত/খালি হলে null) */
function numericMark(val, absentFlag) {
  if (isAbsentMark(val, absentFlag)) return null;
  if (val == null || val === '') return null;
  const n = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(n) ? null : n;
}

// ব্যক্তিগত ও সামাজিক গুণাবলী
const QUALITY_FIELDS = [
  {
    id: 'cleanliness',
    label: 'খ. পরিচ্ছন্নতা',
    options: ['পরিপাটি', 'যত্ন নেয়া প্রয়োজন', 'পরিচ্ছন্ন নয়']
  },
  {
    id: 'dailyAssembly',
    label: 'গ. দৈনিক সমাবেশে অংশগ্রহণ',
    options: ['প্রত্যহ', 'মাঝে মাঝে', 'কদাচিৎ']
  },
  {
    id: 'nationalDay',
    label: 'ঘ. জাতীয় দিবসে অংশগ্রহণ',
    options: ['প্রত্যহ', 'মাঝে মাঝে', 'কদাচিৎ']
  },
  {
    id: 'values',
    label: 'ঙ. মূল্যবোধ প্রদর্শন',
    options: ['অনিহা রয়েছে', 'মাঝে মাঝে করে', 'অভ্যাসে পরিণত হয়েছে']
  },
  {
    id: 'cooperation',
    label: 'চ. সহযোগিতা প্রদর্শন',
    options: ['অনিহা রয়েছে', 'মাঝে মাঝে করে', 'অভ্যাসে পরিণত হয়েছে']
  },
  {
    id: 'scouting',
    label: 'ছ. স্কাউটিং',
    options: ['সদস্য ও নিয়মিত', 'সদস্য ও নিয়মিত নয়', 'অংশগ্রহণে অনীহা']
  }
];

const SEED_STUDENTS = [{"id": "stu_1788351486500_1_1", "name": "সাদিয়া আক্তার নিপা", "roll": 1, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_2", "name": "লামিয়া আক্তার", "roll": 2, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_3", "name": "আনিসা ইবনাথ প্রিমা", "roll": 3, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_4", "name": "নুসরাত জাহান সামিয়া", "roll": 4, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_5", "name": "সাইফুল ইসলাম", "roll": 5, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_6", "name": "নুর সাইফা", "roll": 6, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_7", "name": "তাসলিম সুলতানা", "roll": 7, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_8", "name": "মিফতাহুল জান্নাত", "roll": 8, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_9", "name": "আর রাফি", "roll": 9, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_10", "name": "সামিয়া আক্তার", "roll": 10, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_11", "name": "আরাফাত হোসেন", "roll": 11, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_12", "name": "আজমাইল হোসেন", "roll": 12, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_13", "name": "মুজাহিদ হোসেন", "roll": 13, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_14", "name": "নুসরাত জাহান", "roll": 14, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_15", "name": "লামিয়া আক্তার", "roll": 15, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_16", "name": "আইরিন সুলতানা মীম", "roll": 16, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_17", "name": "আফ্রিদি ইসলাম", "roll": 17, "class": 1, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_18", "name": "সাদিয়া আফরিন", "roll": 18, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_19", "name": "জান্নাতুল আফনিন", "roll": 19, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_1_20", "name": "সুরাইয়া আফরোজ", "roll": 20, "class": 1, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_1", "name": "রামিজা ইসলাম", "roll": 1, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_2", "name": "তাসনিম জাহান রুহি", "roll": 2, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_3", "name": "আফিফ খান রাইয়ান", "roll": 3, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_4", "name": "রিতম দাশ", "roll": 4, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_5", "name": "নাফিজা তাবাসসুম", "roll": 5, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_6", "name": "আবদুল্লাহ আল তাহমিদ", "roll": 6, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_7", "name": "সাগর দাস পিকু", "roll": 7, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_8", "name": "নাজিফা আক্তার", "roll": 8, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_9", "name": "আব্দুর রহমান", "roll": 9, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_10", "name": "ফরহাদুল ইসলাম রাফি", "roll": 10, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_11", "name": "মোঃ রায়হান হোসেন", "roll": 11, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_12", "name": "ফারিয়া আফসানা", "roll": 12, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_13", "name": "মোস্তাকিম", "roll": 13, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_14", "name": "আরাফাত হোসেন জিসান", "roll": 14, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_15", "name": "ইসরাত জাহান", "roll": 15, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_16", "name": "মিফতাহুল জান্নাত", "roll": 16, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_17", "name": "ইফতা জাহান", "roll": 17, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_18", "name": "ছিদরাতুল মুনতাহা", "roll": 18, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_19", "name": "জাকারিয়া ইসলাম", "roll": 19, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_20", "name": "মারুফ ইসলাম", "roll": 20, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_21", "name": "আব্দুল্লাহ আল জিহাদ", "roll": 21, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_22", "name": "নূর তাজবীর", "roll": 22, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_23", "name": "সুরাইয়া শারমিন", "roll": 23, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_24", "name": "জোবায়ের হোসেন", "roll": 24, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_25", "name": "আইনান হোসেন আদিল", "roll": 25, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_26", "name": "নুসরাত জাহান আঁখি", "roll": 26, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_27", "name": "মাজহারুল ইসলাম", "roll": 27, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_28", "name": "সাব্বির হোসেন", "roll": 28, "class": 2, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_2_29", "name": "আফিফা মানতাসা", "roll": 29, "class": 2, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_1", "name": "নাফিজা আফরোজ শোভা", "roll": 1, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_2", "name": "ইমাম হোসেন", "roll": 2, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_3", "name": "কাজী আরাবী", "roll": 3, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_4", "name": "জাফিরা সাল সাবিল", "roll": 4, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_5", "name": "মাহিরা সুলতানা ফারহা", "roll": 5, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_6", "name": "ছাইমা নূর", "roll": 6, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_7", "name": "জান্নাতুল আফরিন জেরিন", "roll": 7, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_8", "name": "জান্নাত আরা ইভা", "roll": 8, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_9", "name": "উম্মে আইমান ফারনাহ", "roll": 9, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_10", "name": "রাইশা তাবাসসুম সাবিরা", "roll": 10, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_11", "name": "রাবিব আহমেদ ফারহান", "roll": 11, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_12", "name": "মোঃ সুমন", "roll": 12, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_13", "name": "আফিয়া সুলতানা মাহা", "roll": 13, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_14", "name": "ইসরাত জাহান নিহা", "roll": 14, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_15", "name": "লামিয়া আক্তার", "roll": 15, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_16", "name": "আব্দুল্লাহ আল কাউছার", "roll": 16, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_17", "name": "আলী হাসান আরাফাত", "roll": 17, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_19", "name": "মোঃ মিনহাজ উদ্দিন", "roll": 19, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_20", "name": "ফারহানা আক্তার পান্না", "roll": 20, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_21", "name": "আনিকা তাবাসসুম", "roll": 21, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_22", "name": "ইফতেখার উদ্দিন", "roll": 22, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_23", "name": "নুসরাত জাহান সুমাইয়া", "roll": 23, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_24", "name": "জান্নাতুল ফেরদৌস মাহি", "roll": 24, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_25", "name": "সাবরিনা সুলতানা নিহা", "roll": 25, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_26", "name": "আব্দুল আল নোমান", "roll": 26, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_27", "name": "নুসরাত জাহান", "roll": 27, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_28", "name": "ইসরাত জাহান প্রমি", "roll": 28, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_29", "name": "ইকরা জাহান সুমাইয়া", "roll": 29, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_30", "name": "মারিয়া পারভীন", "roll": 30, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_31", "name": "জুবায়ের হোসেন", "roll": 31, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_32", "name": "তারিকুল ইসলাম", "roll": 32, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_33", "name": "ইস্পাত জাহান", "roll": 33, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_34", "name": "লামিয়া আক্তার", "roll": 34, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_35", "name": "সাফায়েত হোসেন", "roll": 35, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_36", "name": "জাহেদ হোসেন", "roll": 36, "class": 3, "gender": "ছেলে", "status": "active", "father": "", "mother": "", "mobile": ""}, {"id": "stu_1788351486500_3_37", "name": "আনিহা ইসলাম হৃদি", "roll": 37, "class": 3, "gender": "মেয়ে", "status": "active", "father": "", "mother": "", "mobile": ""}];


let data = { students: [], results: {}, termWorkingDays: {} };
let schoolInfo = {
  name: 'ইমামপুর রহিমের নেছা সরকারি প্রাথমিক বিদ্যালয়',
  address: 'উত্তর সোনাপাহাড়, জোরারগঞ্জ, মিরসরাই, চট্টগ্রাম',
  year: '২০২৬'
};
let deferredInstallPrompt = null;
let currentEditingId = null;
let navHistory = ['dashboard'];
let installBannerDismissed = sessionStorage.getItem('installBannerDismissed') === '1';

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  loadSchoolInfo();
  initUI();
  registerServiceWorker();
  setupInstallPrompt();
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    updateDashboard();
    updateBackBtn();
  }, 1600);
});

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      data = JSON.parse(saved);
      if (!data.students) data.students = [];
      if (!data.results) data.results = {};
      if (!data.termWorkingDays) data.termWorkingDays = {};
      data.students.forEach(s => {
        if (s.status === undefined) s.status = 'active';
        if (s.religion === 'মুসলিম') s.religion = 'ইসলাম';   // আগের ডেটা: মুসলিম → ইসলাম
      });
    }
  } catch (e) {
    data = { students: [], results: {}, termWorkingDays: {} };
  }
  if (!data.students || data.students.length === 0) {
    data.students = JSON.parse(JSON.stringify(SEED_STUDENTS));
    data.results = data.results || {};
    saveData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadSchoolInfo() {
  try {
    const saved = localStorage.getItem(SCHOOL_KEY);
    if (saved) schoolInfo = JSON.parse(saved);
  } catch (e) {}
  const n = document.getElementById('schoolName');
  if (n) {
    n.value = schoolInfo.name;
    document.getElementById('schoolAddress').value = schoolInfo.address;
    document.getElementById('academicYear').value = schoolInfo.year;
    document.getElementById('schoolEmis').value = schoolInfo.emis || '';
    document.getElementById('schoolEst').value = schoolInfo.established || '';
    document.getElementById('schoolMobile').value = schoolInfo.mobile || '';
  }
}

function saveSchoolInfo() {
  schoolInfo = {
    name: document.getElementById('schoolName').value.trim(),
    address: document.getElementById('schoolAddress').value.trim(),
    year: document.getElementById('academicYear').value.trim(),
    emis: document.getElementById('schoolEmis').value.trim(),
    established: document.getElementById('schoolEst').value.trim(),
    mobile: document.getElementById('schoolMobile').value.trim()
  };
  localStorage.setItem(SCHOOL_KEY, JSON.stringify(schoolInfo));
  showToast('বিদ্যালয়ের তথ্য সংরক্ষিত হয়েছে', 'success');
  if (window.irmpsTriggerDriveBackup) window.irmpsTriggerDriveBackup();
}

function toggleTheme() {
  const root = document.documentElement;
  const dark = root.getAttribute('data-theme') !== 'dark';
  if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
  try { localStorage.setItem('irmps_theme', dark ? 'dark' : 'light'); } catch (e) {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0d1020' : '#312e81');
}

function initUI() {
  document.querySelectorAll('.menu-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
  document.getElementById('filterClass').addEventListener('change', renderStudentsTable);
  document.getElementById('filterStatus').addEventListener('change', renderStudentsTable);
  document.getElementById('searchStudent').addEventListener('input', renderStudentsTable);
  document.getElementById('resultClass').addEventListener('change', onResultClassChange);
  document.getElementById('resultStudent').addEventListener('change', onResultStudentChange);
  document.getElementById('resultTerm').addEventListener('change', () => {
    updateWorkingDaysBar();
    onResultStudentChange();
  });
  document.getElementById('termWorkingDaysInput').addEventListener('input', onTermWorkingDaysInput);
  updateWorkingDaysBar();
  document.getElementById('msClass').addEventListener('change', onMsClassChange);
  document.getElementById('msStudent').addEventListener('change', renderMarksheet);
  document.getElementById('msTerm').addEventListener('change', renderMarksheet);
  document.getElementById('crcClass').addEventListener('change', updateClassCardsStatus);
  document.getElementById('crcTerm').addEventListener('change', updateClassCardsStatus);
  document.getElementById('anClass').addEventListener('change', onAnnualClassChange);
  document.getElementById('anStudent').addEventListener('change', renderAnnualPreview);
  document.getElementById('ctStudent').addEventListener('change', renderCertPreview);
  document.getElementById('ctDate').addEventListener('change', onCertOptChange);
  document.getElementById('ctSerial').addEventListener('input', onCertOptChange);
}

function navigateTo(page, pushHistory = true) {
  const current = document.querySelector('.page.active');
  const currentPage = current ? current.id.replace('page-', '') : 'dashboard';
  if (pushHistory && currentPage !== page) {
    navHistory.push(page);
    if (navHistory.length > 20) navHistory.shift();
  }
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.menu-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  const btn = document.querySelector(`.menu-item[data-page="${page}"]`);
  if (btn) btn.classList.add('active');
  const menuBarEl = document.getElementById('menuBar');
  if (btn && menuBarEl) menuBarEl.scrollLeft = btn.offsetLeft - (menuBarEl.clientWidth - btn.offsetWidth) / 2;

  const titles = {
    dashboard: 'ড্যাশবোর্ড',
    students: 'শিক্ষার্থী ব্যবস্থাপনা',
    results: 'সামষ্টিক মূল্যায়ন',
    cas: 'ধারাবাহিক মূল্যায়ন',
    marksheet: 'মার্কশিট',
    reports: 'রিপোর্ট / PDF',
    classcards: 'শ্রেণিভিত্তিক রিপোর্ট কার্ড',
    annual: 'শিক্ষার্থী অগ্রগতি প্রতিবেদন',
    cert: 'প্রত্যয়নপত্র (৫ম শ্রেণি)',
    settings: 'সেটিংস'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;
  document.body.dataset.page = page;
  updateBackBtn();
  if (page === 'dashboard') updateDashboard();
  if (page === 'students') renderStudentsTable();
  if (page === 'cas' && window.casOpen) casOpen();
  if (page === 'results' && window.samOpen) samOpen();
  if (page === 'classcards') updateClassCardsStatus();
  if (page === 'annual') { onAnnualClassChange(); }
  if (page === 'cert') { onCertPageOpen(); }
}

function goBack() {
  if (navHistory.length > 1) {
    navHistory.pop();
    const prev = navHistory[navHistory.length - 1];
    navigateTo(prev, false);
  } else {
    navigateTo('dashboard', false);
  }
}

function updateBackBtn() {
  const btn = document.getElementById('backBtn');
  if (!btn) return;
  const onDashboard = navHistory.length <= 1 || navHistory[navHistory.length - 1] === 'dashboard';
  btn.disabled = onDashboard;
}

function updateClassCardsStatus() {
  const cls = document.getElementById('crcClass').value;
  const term = document.getElementById('crcTerm').value;
  const statusEl = document.getElementById('crcStatusText');
  const btn = document.getElementById('printClassCardsBtn');
  if (!statusEl) return;
  if (!cls) {
    statusEl.innerHTML = 'শ্রেণি ও প্রান্তিক নির্বাচন করুন<br><small>নির্বাচিত শ্রেণির সকল সক্রিয় শিক্ষার্থীর পূর্ণাঙ্গ মার্কশিট একটি PDF ফাইলে (প্রতি শিক্ষার্থী আলাদা পাতায়) ডাউনলোড হবে</small>';
    if (btn) btn.disabled = false;
    return;
  }
  const count = data.students.filter(s => s.class == cls && isActiveStudent(s)).length;
  statusEl.innerHTML = `<strong>${CLASS_NAMES[cls]} — ${TERM_NAMES[term]}</strong><br>মোট সক্রিয় শিক্ষার্থী: <strong>${count}</strong> জন<br><small>"PDF ডাউনলোড" বাটনে ক্লিক করলে প্রতিটি শিক্ষার্থীর মার্কশিট আলাদা পাতায়, একই PDF ফাইলে তৈরি হবে</small>`;
  if (btn) btn.disabled = count === 0;
}

function updateDashboard() {
  const total = data.students.length;
  const activeStudents = data.students.filter(s => isActiveStudent(s));
  const active = activeStudents.length;
  document.getElementById('totalStudents').textContent = total;
  document.getElementById('activeStudents').textContent = active;

  // শুধু সক্রিয় শিক্ষার্থীদের অ-খালি রেজাল্ট গণনা (অনাথ/নিষ্ক্রিয় এন্ট্রি বাদ)
  const activeIds = new Set(activeStudents.map(s => s.id));
  let resultsCount = 0;
  let maxTermWithResults = 0;
  Object.keys(data.results).forEach(k => {
    const res = data.results[k];
    if (!res || Object.keys(res).length === 0) return;
    const underscore = k.lastIndexOf('_');
    if (underscore < 0) return;
    const studentId = k.slice(0, underscore);
    const termStr = k.slice(underscore + 1);
    if (!activeIds.has(studentId)) return;
    resultsCount++;
    const t = parseInt(termStr, 10);
    if (t >= 1 && t <= 3 && t > maxTermWithResults) maxTermWithResults = t;
  });
  document.getElementById('resultsEntered').textContent = resultsCount;

  // বর্তমান প্রান্তিক = যে প্রান্তিক পর্যন্ত রেজাল্ট এন্ট্রি হয়েছে (সর্বোচ্চ)
  const currentT = maxTermWithResults >= 1 ? maxTermWithResults : 1;
  const curTermEl = document.getElementById('currentTerm');
  if (curTermEl) curTermEl.textContent = TERM_SHORT[currentT] || 'প্রথম';
  const badgeEl = document.getElementById('currentTermBadge');
  if (badgeEl) badgeEl.textContent = TERM_BADGE[currentT] || 'প্রথম প্রান্তিক';

  const classCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  activeStudents.forEach(s => {
    classCounts[s.class] = (classCounts[s.class] || 0) + 1;
  });
  const container = document.getElementById('classWiseStudents');
  const classDigits = ['', '১', '২', '৩', '৪', '৫'];
  container.innerHTML = '';
  for (let c = 1; c <= 5; c++) {
    const div = document.createElement('div');
    div.className = `mini-card c${c}`;
    div.innerHTML = `<div class="mc-icon">${classDigits[c]}</div><div class="mc-info"><h4>${classCounts[c]}<small> জন</small></h4><p>${CLASS_NAMES[c]}</p></div>`;
    container.appendChild(div);
  }

  renderResultPassSummary(currentT);
  renderResultEntrySummary();
}

// রেজাল্ট সামারি: সর্বশেষ প্রান্তিকে প্রতি শ্রেণির কতজন শিক্ষার্থী কৃতকার্য
function renderResultPassSummary(term) {
  const el = document.getElementById('resultPassSummary');
  if (!el) return;
  const termEl = document.getElementById('resultPassTerm');
  if (termEl) termEl.textContent = TERM_BADGE[term] || 'প্রথম প্রান্তিক';
  let html = '';
  for (let c = 1; c <= 5; c++) {
    const classStudents = data.students.filter(s => s.class == c && isActiveStudent(s));
    let passed = 0;
    classStudents.forEach(s => {
      const st = getStudentCompulsoryStats(s.id, term, c);
      if (st && st.isPass === true) passed++;
    });
    const total = classStudents.length;
    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
    const tone = total === 0 ? '' : (pct >= 80 ? 'rs-hi' : (pct >= 50 ? 'rs-mid' : 'rs-low'));
    html += `<div class="mini-card rs-tile c${c} ${tone}"><div class="mc-top"><span class="mc-class">${CLASS_NAMES[c]}</span><span class="rs-pct">${total > 0 ? pct + '%' : '—'}</span></div><div class="mc-big"><b>${passed}</b><span> / ${total} জন কৃতকার্য</span></div><div class="rs-bar"><i style="width:${pct}%"></i></div></div>`;
  }
  el.innerHTML = html;
}

// প্রতিটি শ্রেণি ও প্রান্তিকে কতজন সক্রিয় শিক্ষার্থীর রেজাল্ট এন্ট্রি হয়েছে তার সংক্ষিপ্ত সামারি
function renderResultEntrySummary() {
  const el = document.getElementById('resultEntrySummary');
  if (!el) return;
  const terms = ['1', '2', '3'];
  const rows = [];
  for (let c = 1; c <= 5; c++) {
    const classStudents = data.students.filter(s => s.class == c && isActiveStudent(s));
    const total = classStudents.length;
    const cells = terms.map(t => {
      let entered = 0;
      classStudents.forEach(s => {
        const res = data.results[`${s.id}_${t}`];
        if (res && Object.keys(res).length > 0) entered++;
      });
      let cls = 'res-none';
      if (total > 0 && entered === total) cls = 'res-full';
      else if (entered > 0) cls = 'res-partial';
      return `<td class="${cls}">${entered} / ${total}</td>`;
    }).join('');
    rows.push(`<tr><td class="res-class-name">${CLASS_NAMES[c]}</td>${cells}</tr>`);
  }
  el.innerHTML = `
    <table class="data-table res-summary-table">
      <thead>
        <tr>
          <th>শ্রেণি</th>
          <th>প্রথম প্রান্তিক</th>
          <th>দ্বিতীয় প্রান্তিক</th>
          <th>চূড়ান্ত মূল্যায়ন</th>
        </tr>
      </thead>
      <tbody>${rows.join('')}</tbody>
    </table>
    <p class="res-summary-legend">
      <span class="res-legend-dot res-full"></span> সম্পূর্ণ &nbsp;
      <span class="res-legend-dot res-partial"></span> আংশিক &nbsp;
      <span class="res-legend-dot res-none"></span> শুরু হয়নি
    </p>`;
}

// ========== STUDENTS ==========
// লিঙ্গ: আগের ডেটায় 'ছেলে/মেয়ে' থাকলেও সর্বত্র 'বালক/বালিকা' দেখাবে
// ---- প্রাক-প্রাথমিক (শ্রেণি ০) ও বয়সভিত্তিক গ্রুপ (৪+ / ৫+) ----
function stuAgeOf(s) { return parseInt(s.class) === 0 ? (s.ageGroup === '৫+' ? '৫+' : '৪+') : ''; }
function stuClassLabel(s) { return parseInt(s.class) === 0 ? 'প্রাক-প্রাথমিক · ' + stuAgeOf(s) : CLASS_NAMES[s.class]; }
// ক্লাস ফিল্টার: '' সব, '0' প্রাক-প্রাথমিক (সব), 'pp4' / 'pp5' গ্রুপ, '1'..'5' শ্রেণি
function stuMatch(s, f) {
  if (f === '' || f == null) return true;
  if (f === 'pp4') return parseInt(s.class) === 0 && stuAgeOf(s) === '৪+';
  if (f === 'pp5') return parseInt(s.class) === 0 && stuAgeOf(s) === '৫+';
  return s.class == f;
}
function stuSortFn(a, b) { return a.class - b.class || stuAgeOf(a).localeCompare(stuAgeOf(b)) || a.roll - b.roll; }
function stuToggleAge() {
  const w = document.getElementById('stuAgeWrap');
  if (w) w.classList.toggle('hidden', document.getElementById('stuClass').value !== '0');
  stuAutoAge();
}
// জন্ম তারিখ পার্স (০১/০২/২০২১, ১-২-২০২১, ১.২.২০২১, ২০২১-০২-০১ — বাংলা বা ইংরেজি অঙ্ক)
function stuParseDob(str) {
  const t = String(str || '').trim().replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  let m = t.match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/), d, mo, y;
  if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; }
  else if ((m = t.match(/^(\d{4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { d, mo, y };
}
// শিক্ষাবর্ষের ১লা জানুয়ারিতে বয়স (পূর্ণ বছর ও মাস) — শিক্ষাবর্ষ সেটিংস না পেলে বর্তমান সাল
function stuRefYear() {
  const y = parseInt(String(schoolInfo.year || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)));
  return y > 1900 ? y : new Date().getFullYear();
}
function stuAgeAtJan1(dob, refYear) {
  const months = (refYear - dob.y) * 12 + (1 - dob.mo) - (dob.d > 1 ? 1 : 0);
  if (months < 0) return null;
  return { years: Math.floor(months / 12), months: months % 12 };
}
// জন্ম তারিখ দিলে ১লা জানুয়ারির বয়স অনুযায়ী ৪+ / ৫+ গ্রুপ নিজে থেকে নির্ধারণ
function stuAutoAge() {
  const hint = document.getElementById('stuAgeHint'), sel = document.getElementById('stuAge');
  if (!hint || !sel) return;
  const isPre = document.getElementById('stuClass').value === '0';
  const dob = stuParseDob(document.getElementById('stuDob').value);
  const raw = document.getElementById('stuDob').value.trim();
  sel.disabled = false;
  hint.classList.remove('warn');
  if (!raw) { hint.classList.add('hidden'); return; }
  hint.classList.remove('hidden');
  if (!dob) { hint.textContent = 'জন্ম তারিখ দিন এই ধরনে: দিন/মাস/সাল (যেমন ১৫/০৩/২০২১)'; hint.classList.add('warn'); return; }
  const Y = stuRefYear(), age = stuAgeAtJan1(dob, Y);
  if (!age) { hint.textContent = `জন্ম তারিখ ১ জানুয়ারি ${bnDigits(Y)}-এর পরে — এই শিক্ষাবর্ষে বয়স গণনা করা যাচ্ছে না`; hint.classList.add('warn'); return; }
  const grp = age.years === 4 ? '৪+' : age.years === 5 ? '৫+' : '';
  let txt = `১ জানুয়ারি ${bnDigits(Y)} তারিখে বয়স: ${bnDigits(age.years)} বছর ${bnDigits(age.months)} মাস`;
  if (grp && isPre) { sel.value = grp; sel.disabled = true; txt += ` → ${grp} গ্রুপ (স্বয়ংক্রিয়)`; }
  else if (grp) txt += ` (প্রাক-প্রাথমিক ${grp} গ্রুপের বয়স)`;
  else if (isPre) { txt += age.years < 4 ? ' — প্রাক-প্রাথমিকের জন্য বয়স কম, গ্রুপ নিজে নির্বাচন করুন' : ' — ৫+ এর চেয়ে বেশি বয়স, গ্রুপ নিজে নির্বাচন করুন'; hint.classList.add('warn'); }
  hint.textContent = txt;
}
function genderLabel(g) {
  // য় এর দুই রকম ইউনিকোড (U+09DF বা য + ়) একই ধরা হয়
  const n = String(g || '').replace(/\u09AF\u09BC/g, '\u09DF');
  if (n === 'ছেলে' || n === 'বালক') return 'বালক';
  if (n === 'মেয়ে'.replace(/\u09AF\u09BC/g, '\u09DF') || n === 'বালিকা') return 'বালিকা';
  return g || '';
}
function openStudentModal(id = null) {
  currentEditingId = id;
  document.getElementById('modalTitle').textContent = 'শিক্ষার্থী তথ্য ফরম';
  document.getElementById('modalSub').textContent = id ? 'শিক্ষার্থীর তথ্য সম্পাদনা করুন' : 'নতুন শিক্ষার্থীর তথ্য যুক্ত করুন';
  document.getElementById('editStudentId').value = id || '';
  if (id) {
    const s = data.students.find(x => x.id === id);
    if (s) {
      document.getElementById('stuName').value = s.name;
      document.getElementById('stuRoll').value = s.roll;
      document.getElementById('stuClass').value = s.class;
      document.getElementById('stuAge').value = stuAgeOf(s) || '৪+';
      document.getElementById('stuGender').value = genderLabel(s.gender) || 'বালক';
      document.getElementById('stuSection').value = s.section || '';
      document.getElementById('stuReligion').value = s.religion || '';
      document.getElementById('stuGuardian').value = s.guardian || '';
      document.getElementById('stuBirthReg').value = s.birthReg || '';
      document.getElementById('stuThana').value = s.thana || '';
      document.getElementById('stuSpecial').value = s.special === 'হ্যাঁ' ? 'হ্যাঁ' : 'না';
      document.getElementById('stuFather').value = s.father || '';
      document.getElementById('stuMother').value = s.mother || '';
      document.getElementById('stuMobile').value = s.mobile || '';
      document.getElementById('stuStatus').value = s.status || 'active';
      document.getElementById('stuVillage').value = s.village || '';
      document.getElementById('stuPostOffice').value = s.postOffice || '';
      document.getElementById('stuUpazila').value = s.upazila || '';
      document.getElementById('stuDistrict').value = s.district || '';
      document.getElementById('stuDob').value = s.dob || '';
    }
  } else {
    document.getElementById('stuName').value = '';
    document.getElementById('stuRoll').value = '';
    document.getElementById('stuClass').value = '1';
    document.getElementById('stuAge').value = '৪+';
    document.getElementById('stuGender').value = 'বালক';
    document.getElementById('stuSection').value = '';
    document.getElementById('stuReligion').value = '';
    document.getElementById('stuSpecial').value = 'না';
    document.getElementById('stuFather').value = '';
    document.getElementById('stuMother').value = '';
    document.getElementById('stuMobile').value = '';
    document.getElementById('stuStatus').value = 'active';
    ['stuVillage','stuPostOffice','stuThana','stuUpazila','stuDistrict','stuDob','stuGuardian','stuBirthReg'].forEach(i => document.getElementById(i).value = '');
  }
  stuToggleAge();   // জন্ম তারিখ অনুযায়ী বয়স-গ্রুপও এখানে হিসাব হয়
  document.getElementById('studentModal').classList.remove('hidden');
}

function closeStudentModal() {
  document.getElementById('studentModal').classList.add('hidden');
  currentEditingId = null;
}

function saveStudent() {
  const name = document.getElementById('stuName').value.trim();
  const roll = parseInt(document.getElementById('stuRoll').value);
  const cls = parseInt(document.getElementById('stuClass').value);
  const gender = document.getElementById('stuGender').value;
  const status = document.getElementById('stuStatus').value;

  if (!name || !roll) {
    showToast('নাম ও রোল নং আবশ্যক', 'error');
    return;
  }
  const age = cls === 0 ? document.getElementById('stuAge').value : '';
  const exists = data.students.find(s =>
    s.class === cls && s.roll === roll && s.id !== currentEditingId && (cls !== 0 || stuAgeOf(s) === age)
  );
  if (exists) {
    showToast('এই শ্রেণিতে একই রোল নং আগে থেকেই আছে', 'error');
    return;
  }

  if (currentEditingId) {
    const idx = data.students.findIndex(s => s.id === currentEditingId);
    if (idx !== -1) {
      data.students[idx] = {
        ...data.students[idx],
        name, roll, class: cls, gender, status,
        father: document.getElementById('stuFather').value.trim(),
        mother: document.getElementById('stuMother').value.trim(),
        mobile: document.getElementById('stuMobile').value.trim(),
        section: document.getElementById('stuSection').value,
        religion: document.getElementById('stuReligion').value,
        ageGroup: age,
        guardian: document.getElementById('stuGuardian').value.trim(),
        birthReg: document.getElementById('stuBirthReg').value.trim(),
        thana: document.getElementById('stuThana').value.trim(),
        special: document.getElementById('stuSpecial').value,
        village: document.getElementById('stuVillage').value.trim(),
        postOffice: document.getElementById('stuPostOffice').value.trim(),
        upazila: document.getElementById('stuUpazila').value.trim(),
        district: document.getElementById('stuDistrict').value.trim(),
        dob: document.getElementById('stuDob').value.trim()
      };
    }
    showToast('শিক্ষার্থী আপডেট হয়েছে', 'success');
  } else {
    const id = 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    data.students.push({
      id, name, roll, class: cls, gender, status,
      father: document.getElementById('stuFather').value.trim(),
      mother: document.getElementById('stuMother').value.trim(),
      mobile: document.getElementById('stuMobile').value.trim(),
      section: document.getElementById('stuSection').value,
        religion: document.getElementById('stuReligion').value,
        ageGroup: age,
      guardian: document.getElementById('stuGuardian').value.trim(),
      birthReg: document.getElementById('stuBirthReg').value.trim(),
      thana: document.getElementById('stuThana').value.trim(),
      special: document.getElementById('stuSpecial').value,
      village: document.getElementById('stuVillage').value.trim(),
      postOffice: document.getElementById('stuPostOffice').value.trim(),
      upazila: document.getElementById('stuUpazila').value.trim(),
      district: document.getElementById('stuDistrict').value.trim(),
      dob: document.getElementById('stuDob').value.trim()
    });
    showToast('নতুন শিক্ষার্থী যোগ হয়েছে', 'success');
  }
  saveData();
  closeStudentModal();
  renderStudentsTable();
  updateDashboard();
}

function toggleStudentStatus(id) {
  const s = data.students.find(x => x.id === id);
  if (!s) return;
  s.status = s.status === 'inactive' ? 'active' : 'inactive';
  saveData();
  renderStudentsTable();
  updateDashboard();
  showToast(s.status === 'active' ? 'সক্রিয় করা হয়েছে' : 'নিষ্ক্রিয় করা হয়েছে', 'success');
}


// প্রমোশনের জন্য চিহ্নিত কিনা — শিক্ষক স্পষ্টভাবে টগল না করলে চূড়ান্ত মূল্যায়নের ফলাফল (পাশ/ফেল) অনুযায়ী ডিফল্ট ধরা হয়
function getPromotionDefault(s) {
  if (s.promotionMarked !== undefined) return s.promotionMarked;
  if (parseInt(s.class) === 0) return false;   // প্রাক-প্রাথমিকে ফলাফল নেই — শিক্ষক নিজে চিহ্নিত করবেন
  const stats = getStudentCompulsoryStats(s.id, '3', s.class);
  return stats.isPass === true;
}

function toggleStudentPromotion(id) {
  const s = data.students.find(x => x.id === id);
  if (!s) return;
  s.promotionMarked = !getPromotionDefault(s);
  saveData();
  renderStudentsTable();
}

// একজন শিক্ষার্থীর বর্তমান বছরের শ্রেণি ও তিন প্রান্তিকের ফলাফল আর্কাইভ করে নতুন বছরের জন্য ফাঁকা করা
function archiveStudentYear(s) {
  if (!s.academicHistory) s.academicHistory = [];
  s.academicHistory.push({
    year: schoolInfo.year,
    class: s.class,
    ageGroup: s.ageGroup || '',
    roll: s.roll,
    results: {
      1: data.results[`${s.id}_1`] || null,
      2: data.results[`${s.id}_2`] || null,
      3: data.results[`${s.id}_3`] || null
    }
  });
  delete data.results[`${s.id}_1`];
  delete data.results[`${s.id}_2`];
  delete data.results[`${s.id}_3`];
}

// বার্ষিক প্রমোশন কার্যকর — চিহ্নিত (checked) সক্রিয় শিক্ষার্থীদের পরবর্তী শ্রেণিতে (মেধাক্রম অনুযায়ী রোল) অথবা
// ৫ম শ্রেণি হলে স্নাতক (primary সমাপনী) হিসেবে সরিয়ে দেয়; পূর্ববর্তী বছরের সকল ফলাফল সংরক্ষিত থাকে
function runAnnualPromotion() {
  const candidates = data.students.filter(s => isActiveStudent(s) && getPromotionDefault(s));
  if (candidates.length === 0) {
    showToast('প্রমোশনের জন্য চিহ্নিত কোনো সক্রিয় শিক্ষার্থী নেই', 'warning');
    return;
  }

  const graduatingNow = candidates.filter(s => parseInt(s.class) === 5);
  const pp4Group = candidates.filter(s => parseInt(s.class) === 0 && stuAgeOf(s) === '৪+');   // ৪+ → ৫+ গ্রুপ
  const promotingByClass = {};
  candidates.forEach(s => {
    const cls = parseInt(s.class);
    if (cls === 5) return;
    if (cls === 0 && stuAgeOf(s) === '৪+') return;
    if (!promotingByClass[cls]) promotingByClass[cls] = [];
    promotingByClass[cls].push(s);
  });
  const promoCount = candidates.length - graduatingNow.length;

  const msg =
    `মোট ${candidates.length} জন শিক্ষার্থীর প্রমোশন কার্যকর করা হবে:\n` +
    (promoCount - pp4Group.length ? `• ${promoCount - pp4Group.length} জন পরবর্তী শ্রেণিতে (প্রাক-প্রাথমিক ৫+ হলে ১ম শ্রেণিতে) উত্তীর্ণ হবে\n` : '') +
    (pp4Group.length ? `• ${pp4Group.length} জন প্রাক-প্রাথমিক ৪+ থেকে ৫+ গ্রুপে উত্তীর্ণ হবে\n` : '') +
    (graduatingNow.length ? `• ${graduatingNow.length} জন ৫ম শ্রেণি সমাপ্ত করে স্নাতক হিসেবে চিহ্নিত হবে\n` : '') +
    `\nএই বছরের সকল ফলাফল স্বয়ংক্রিয়ভাবে প্রত্যেকের ইতিহাসে সংরক্ষিত হয়ে নতুন প্রান্তিক এন্ট্রির জন্য ফাঁকা হয়ে যাবে।\n` +
    `এই কাজটি বাতিল করা যায় না — নিশ্চিত?`;
  if (!confirm(msg)) return;

  Object.keys(promotingByClass).forEach(clsKey => {
    const cls = parseInt(clsKey);
    const group = promotingByClass[clsKey];
    // মেধাক্রম অনুযায়ী সাজানো (চূড়ান্ত মূল্যায়নে সেরা অবস্থান আগে)
    group.sort((a, b) => {
      if (cls === 0) return a.roll - b.roll;   // প্রাক-প্রাথমিকে মেধাক্রম নেই
      const pa = getClassPosition(a.id, cls, '3').position;
      const pb = getClassPosition(b.id, cls, '3').position;
      const na = typeof pa === 'number' ? pa : Infinity;
      const nb = typeof pb === 'number' ? pb : Infinity;
      return na - nb;
    });
    const destClass = cls + 1;
    const existingRolls = data.students
      .filter(s => isActiveStudent(s) && parseInt(s.class) === destClass && !candidates.includes(s))
      .map(s => parseInt(s.roll) || 0);
    let nextRoll = existingRolls.length ? Math.max(...existingRolls) + 1 : 1;
    group.forEach(s => {
      archiveStudentYear(s);
      s.class = destClass;
      s.roll = nextRoll++;
      s.promotionMarked = undefined;
    });
  });

  if (pp4Group.length) {
    const rolls5 = data.students
      .filter(s => isActiveStudent(s) && parseInt(s.class) === 0 && stuAgeOf(s) === '৫+' && !candidates.includes(s))
      .map(s => parseInt(s.roll) || 0);
    let nr = rolls5.length ? Math.max(...rolls5) + 1 : 1;
    pp4Group.sort((a, b) => a.roll - b.roll).forEach(s => {
      archiveStudentYear(s);
      s.ageGroup = '৫+';
      s.roll = nr++;
      s.promotionMarked = undefined;
    });
  }

  graduatingNow.forEach(s => {
    archiveStudentYear(s);
    s.status = 'graduated';
    s.promotionMarked = undefined;
  });

  saveData();
  renderStudentsTable();
  updateDashboard();
  showToast(`প্রমোশন সম্পন্ন — ${candidates.length} জন শিক্ষার্থী প্রক্রিয়া হয়েছে`, 'success');
}

function deleteStudent(id) {
  if (!confirm('এই শিক্ষার্থী ও তার সমস্ত রেজাল্ট মুছে ফেলতে চান?')) return;
  data.students = data.students.filter(s => s.id !== id);
  Object.keys(data.results).forEach(key => {
    if (key.startsWith(id + '_')) delete data.results[key];
  });
  saveData();
  renderStudentsTable();
  updateDashboard();
  showToast('শিক্ষার্থী মুছে ফেলা হয়েছে', 'success');
}

// ========== শিক্ষার্থী পাতা: সারসংক্ষেপ, তালিকা ও শ্রেণি রেজিস্টার ==========
const STU_RELIGIONS = ['ইসলাম', 'হিন্দু', 'বৌদ্ধ', 'খ্রিস্টান', 'অন্যান্য'];
function stuGroupLabel(k) {
  if (k === '' || k == null) return 'সব শ্রেণি';
  if (k === '0') return 'প্রাক-প্রাথমিক (সব)';
  if (k === 'pp4') return 'প্রাক-প্রাথমিক (বয়স ৪+)';
  if (k === 'pp5') return 'প্রাক-প্রাথমিক (বয়স ৫+)';
  return CLASS_NAMES[k];
}
function stuEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// স্ট্যাটাস ফিল্টার অনুযায়ী তালিকা (ফিল্টার ফাঁকা হলে শুধু সক্রিয়) — সারসংক্ষেপ ও রেজিস্টারে একই নিয়ম
function stuListFor(cls, status) {
  let l = data.students.filter(s => stuMatch(s, cls));
  if (status === 'inactive') l = l.filter(s => s.status === 'inactive');
  else if (status === 'graduated') l = l.filter(s => s.status === 'graduated');
  else l = l.filter(s => isActiveStudent(s));
  return l.sort(stuSortFn);
}
function stuSummarize(list) {
  const r = { total: list.length, boy: 0, girl: 0, special: 0, none: 0, rel: {} };
  STU_RELIGIONS.forEach(x => r.rel[x] = 0);
  list.forEach(s => {
    const g = genderLabel(s.gender);
    if (g === 'বালক') r.boy++; else if (g === 'বালিকা') r.girl++;
    if (s.special === 'হ্যাঁ') r.special++;
    const rl = s.religion === 'মুসলিম' ? 'ইসলাম' : s.religion;
    if (rl && r.rel[rl] !== undefined) r.rel[rl]++; else r.none++;
  });
  return r;
}

function renderStudentsSummary() {
  const el = document.getElementById('stuSummary');
  if (!el) return;
  const cls = document.getElementById('filterClass').value;
  const st = document.getElementById('filterStatus').value;
  const sm = stuSummarize(stuListFor(cls, st));
  const stTxt = st === 'inactive' ? 'নিষ্ক্রিয়' : st === 'graduated' ? 'স্নাতক' : 'সক্রিয়';
  document.getElementById('stuSumLabel').textContent = `${stuGroupLabel(cls)} · ${stTxt} শিক্ষার্থীর সারসংক্ষেপ`;
  const cards = [
    ['👥', 'মোট শিক্ষার্থী', sm.total, 'c-total'],
    ['👦', 'বালক', sm.boy, 'c-boy'],
    ['👧', 'বালিকা', sm.girl, 'c-girl'],
    ['🕌', 'ইসলাম', sm.rel['ইসলাম'], 'c-mus'],
    ['🛕', 'হিন্দু', sm.rel['হিন্দু'], 'c-hin'],
    ['☸️', 'বৌদ্ধ', sm.rel['বৌদ্ধ'], 'c-bud'],
    ['✝️', 'খ্রিস্টান', sm.rel['খ্রিস্টান'], 'c-chr'],
    ['♿', 'বিশেষ চাহিদা', sm.special, 'c-spe']
  ];
  if (sm.rel['অন্যান্য']) cards.splice(7, 0, ['🌐', 'অন্যান্য ধর্ম', sm.rel['অন্যান্য'], 'c-oth']);
  el.innerHTML = cards.map(c => `<div class="stu-sum-card ${c[3]}"><span class="ico">${c[0]}</span><div><b>${bnDigits(c[2])}</b><small>${c[1]}</small></div></div>`).join('')
    + (sm.none ? `<div class="stu-sum-note">ℹ️ ${bnDigits(sm.none)} জনের ধর্ম উল্লেখ নেই (শিক্ষার্থী সম্পাদনা করে ধর্ম নির্বাচন করুন)</div>` : '');
}

function renderStudentsTable() {
  const filterClass = document.getElementById('filterClass').value;
  const filterStatus = document.getElementById('filterStatus').value;
  const search = document.getElementById('searchStudent').value.trim().toLowerCase();
  renderStudentsSummary();

  let list = [...data.students];
  if (filterClass) list = list.filter(s => stuMatch(s, filterClass));
  if (filterStatus === 'active') list = list.filter(s => isActiveStudent(s));
  if (filterStatus === 'inactive') list = list.filter(s => s.status === 'inactive');
  if (filterStatus === 'graduated') list = list.filter(s => s.status === 'graduated');
  if (search) {
    list = list.filter(s =>
      s.name.toLowerCase().includes(search) || String(s.roll).includes(search)
    );
  }
  list.sort(stuSortFn);
  const cnt = document.getElementById('stuListCount');
  if (cnt) cnt.textContent = `${bnDigits(list.length)} জন দেখানো হচ্ছে`;

  const tbody = document.getElementById('studentsTableBody');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="stu-empty"><div>🔎</div>কোনো শিক্ষার্থী পাওয়া যায়নি</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(s => {
    const isActive = isActiveStudent(s);
    const isGraduated = s.status === 'graduated';
    const statusLabel = isGraduated ? 'স্নাতক' : (isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়');
    const statusClass = isGraduated ? 'graduated' : (isActive ? 'active' : 'inactive');
    const promoted = isActive ? getPromotionDefault(s) : false;
    const promoLabel = parseInt(s.class) === 5 ? 'স্নাতক (৫ম শ্রেণি সমাপন)' : parseInt(s.class) === 0 ? (stuAgeOf(s) === '৪+' ? 'পরবর্তী গ্রুপে (৫+) উত্তীর্ণ' : '১ম শ্রেণিতে উত্তীর্ণ') : 'পরবর্তী শ্রেণিতে উত্তীর্ণ';
    const g = genderLabel(s.gender);
    const gcls = g === 'বালিকা' ? 'girl' : 'boy';
    const initial = stuEsc((s.name || '?').trim().charAt(0) || '?');
    const sub = [s.section ? 'শাখা ' + s.section : '', s.special === 'হ্যাঁ' ? '♿ বিশেষ চাহিদা' : ''].filter(Boolean).join(' · ');
    return `
    <tr class="${isActive ? '' : 'inactive-row'}">
      <td><span class="stu-roll">${stuEsc(s.roll)}</span></td>
      <td>
        <div class="stu-cell">
          <span class="stu-av ${gcls}">${initial}</span>
          <div class="stu-nm"><b>${stuEsc(s.name)}</b>${sub ? `<small>${stuEsc(sub)}</small>` : ''}</div>
        </div>
      </td>
      <td><span class="stu-chip-cls">${stuClassLabel(s)}</span></td>
      <td><span class="stu-gen ${gcls}">${g === 'বালিকা' ? '👧' : '👦'} ${stuEsc(g)}</span></td>
      <td>${s.religion ? `<span class="stu-rel">${stuEsc(s.religion)}</span>` : '<span class="stu-dash">—</span>'}</td>
      <td class="c-father">${s.father ? stuEsc(s.father) : '<span class="stu-dash">—</span>'}</td>
      <td>
        <div class="stu-status">
          ${isGraduated ? '' : `<label class="stu-switch" title="${isActive ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}"><input type="checkbox" ${isActive ? 'checked' : ''} onchange="toggleStudentStatus('${s.id}')" /><i></i></label>`}
          <span class="status-badge ${statusClass}">${statusLabel}</span>
        </div>
      </td>
      <td>
        ${isActive ? `
        <label class="promote-check" title="${promoLabel}">
          <input type="checkbox" onchange="toggleStudentPromotion('${s.id}')" ${promoted ? 'checked' : ''} />
          <span>${promoLabel}</span>
        </label>` : '<span class="stu-dash">—</span>'}
      </td>
      <td>
        <div class="action-btns">
          <button class="stu-ico-btn edit" onclick="openStudentModal('${s.id}')" title="সম্পাদনা">✏️</button>
          <button class="stu-ico-btn del" onclick="deleteStudent('${s.id}')" title="মুছুন">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

// ---------- শ্রেণিভিত্তিক শিক্ষার্থী রেজিস্টার (A4 ল্যান্ডস্কেপ PDF) ----------
const REG_PER_PAGE = 16;   // প্রতি পাতায় ১৬ জন
function regPageHtml(cls, list, first) {
  const sm = stuSummarize(list);
  const boxes = [['মোট', sm.total], ['বালক', sm.boy], ['বালিকা', sm.girl], ['ইসলাম', sm.rel['ইসলাম']], ['হিন্দু', sm.rel['হিন্দু']], ['বৌদ্ধ', sm.rel['বৌদ্ধ']], ['খ্রিস্টান', sm.rel['খ্রিস্টান']], ['অন্যান্য', sm.rel['অন্যান্য']], ['বিশেষ চাহিদা', sm.special]];
  const pages = Math.max(1, Math.ceil(list.length / REG_PER_PAGE));
  let out = '';
  for (let k = 0; k < pages; k++) {
    const part = list.slice(k * REG_PER_PAGE, (k + 1) * REG_PER_PAGE);
    let h = `<div class="reg-page"><div class="reg-head"><h2>${stuEsc(schoolInfo.name || '')}</h2><p>${stuEsc(schoolInfo.address || '')} · শিক্ষাবর্ষ ${stuEsc(schoolInfo.year || '')}</p></div>`;
    h += `<div class="reg-title">শ্রেণিভিত্তিক শিক্ষার্থী রেজিস্টার — ${stuGroupLabel(String(cls))}${pages > 1 ? ` (পৃষ্ঠা ${bnDigits(k + 1)}/${bnDigits(pages)})` : ''}</div>`;
    if (k === 0) h += '<div class="reg-sum">' + boxes.map(b => `<div><span>${b[0]}</span><b>${bnDigits(b[1])}</b></div>`).join('') + '</div>';
    h += '<table><thead><tr><th class="w1">রোল</th><th class="w2">শিক্ষার্থীর নাম</th><th class="w3">লিঙ্গ</th><th class="w4">ধর্ম</th><th class="w5">পিতার নাম</th><th class="w5">মাতার নাম</th><th class="w6">জন্ম তারিখ</th><th class="w7">জন্ম নিবন্ধন নং</th><th class="w6">মোবাইল</th><th class="w8">ঠিকানা</th></tr></thead><tbody>';
    part.forEach(s => {
      const addr = [s.village, s.postOffice].filter(Boolean).join(', ');
      h += `<tr><td>${stuEsc(bnDigits(s.roll))}</td><td class="l">${stuEsc(s.name)}</td><td>${stuEsc(genderLabel(s.gender))}</td><td>${stuEsc(s.religion || '')}</td><td class="l">${stuEsc(s.father || '')}</td><td class="l">${stuEsc(s.mother || '')}</td><td class="nw">${stuEsc(bnDigits(s.dob || ''))}</td><td class="nw sm">${stuEsc(bnDigits(s.birthReg || ''))}</td><td class="nw">${stuEsc(bnDigits(s.mobile || ''))}</td><td class="l sm">${stuEsc(addr)}</td></tr>`;
    });
    h += '</tbody></table><div class="reg-sign"><div>শ্রেণি শিক্ষকের স্বাক্ষর</div><div>প্রধান শিক্ষকের স্বাক্ষর</div></div></div>';
    out += h;
  }
  return out;
}
async function printClassRegister() {
  const cls = document.getElementById('filterClass').value;
  const st = document.getElementById('filterStatus').value;
  const classes = cls === '' ? ['pp4', 'pp5', '1', '2', '3', '4', '5'] : cls === '0' ? ['pp4', 'pp5'] : [cls];
  let html = '', shown = 0;
  const rows = [];
  classes.forEach(c => {
    const list = stuListFor(c, st);
    if (!list.length) return;
    html += regPageHtml(c, list, shown === 0); shown++;
    rows.push([c, stuSummarize(list)]);
  });
  if (!shown) { showToast('এই শ্রেণিতে কোনো শিক্ষার্থী নেই', 'warning'); return; }
  if (shown > 1) {
    const tot = { total: 0, boy: 0, girl: 0, special: 0, rel: {} };
    STU_RELIGIONS.forEach(x => tot.rel[x] = 0);
    html += `<div class="reg-page"><div class="reg-head"><h2>${stuEsc(schoolInfo.name || '')}</h2><p>${stuEsc(schoolInfo.address || '')} · শিক্ষাবর্ষ ${stuEsc(schoolInfo.year || '')}</p></div><div class="reg-title">সকল শ্রেণির শিক্ষার্থী সারসংক্ষেপ</div><table class="sumtab"><thead><tr><th>শ্রেণি</th><th>মোট</th><th>বালক</th><th>বালিকা</th><th>ইসলাম</th><th>হিন্দু</th><th>বৌদ্ধ</th><th>খ্রিস্টান</th><th>অন্যান্য</th><th>বিশেষ চাহিদা</th></tr></thead><tbody>`;
    rows.forEach(([c, m]) => {
      tot.total += m.total; tot.boy += m.boy; tot.girl += m.girl; tot.special += m.special; STU_RELIGIONS.forEach(x => tot.rel[x] += m.rel[x]);
      html += `<tr><td>${stuGroupLabel(String(c))}</td><td>${bnDigits(m.total)}</td><td>${bnDigits(m.boy)}</td><td>${bnDigits(m.girl)}</td><td>${bnDigits(m.rel['ইসলাম'])}</td><td>${bnDigits(m.rel['হিন্দু'])}</td><td>${bnDigits(m.rel['বৌদ্ধ'])}</td><td>${bnDigits(m.rel['খ্রিস্টান'])}</td><td>${bnDigits(m.rel['অন্যান্য'])}</td><td>${bnDigits(m.special)}</td></tr>`;
    });
    html += `<tr class="tot"><td>সর্বমোট</td><td>${bnDigits(tot.total)}</td><td>${bnDigits(tot.boy)}</td><td>${bnDigits(tot.girl)}</td><td>${bnDigits(tot.rel['ইসলাম'])}</td><td>${bnDigits(tot.rel['হিন্দু'])}</td><td>${bnDigits(tot.rel['বৌদ্ধ'])}</td><td>${bnDigits(tot.rel['খ্রিস্টান'])}</td><td>${bnDigits(tot.rel['অন্যান্য'])}</td><td>${bnDigits(tot.special)}</td></tr></tbody></table><div class="reg-sign one"><div>প্রধান শিক্ষকের স্বাক্ষর</div></div></div>`;
  }
  try { if (typeof whenAnnualFontReady === 'function') await whenAnnualFontReady(); if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { }
  const area = document.getElementById('printArea'); area.innerHTML = html;
  let sty = document.getElementById('regPrintStyle'); if (sty) sty.remove();
  sty = document.createElement('style'); sty.id = 'regPrintStyle';
  sty.textContent = `
    @page { size: A4 landscape; margin: 8mm; }
    @media print {
      html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
      body > *:not(#printArea) { display: none !important; }
      #printArea { display: block !important; position: static !important; width: auto !important; margin: 0 !important; padding: 0 !important; }
      #printArea .reg-page { font-family: 'AcKalpurush','Kalpurush',serif !important; color: #000 !important; background: #fff !important; page-break-after: always !important; break-after: page !important; }
      #printArea .reg-page:last-child { page-break-after: auto !important; break-after: auto !important; }
      #printArea .reg-page * { font-family: inherit !important; box-sizing: border-box !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      #printArea .reg-head { text-align: center !important; border-bottom: 0.6mm solid #000 !important; padding: 0 0 1mm !important; margin: 0 0 1.5mm !important; }
      #printArea .reg-head h2 { font-size: 16pt !important; margin: 0 !important; font-weight: 700 !important; line-height: 1.3 !important; }
      #printArea .reg-head p { font-size: 11pt !important; margin: 0 !important; }
      #printArea .reg-title { font-size: 13pt !important; font-weight: 700 !important; text-align: center !important; margin: 0 0 2mm !important; }
      #printArea .reg-sum { display: flex !important; gap: 2mm !important; margin: 0 0 2.2mm !important; }
      #printArea .reg-sum > div { flex: 1 1 0 !important; border: 0.35mm solid #000 !important; border-radius: 1.5mm !important; text-align: center !important; padding: 0.5mm 0.5mm !important; background: #eef2ff !important; }
      #printArea .reg-sum span { display: block !important; font-size: 9pt !important; font-weight: 600 !important; }
      #printArea .reg-sum b { display: block !important; font-size: 11.5pt !important; line-height: 1.1 !important; }
      #printArea .reg-page table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; margin: 0 !important; }
      #printArea .reg-page thead { display: table-header-group !important; }
      #printArea .reg-page tr { page-break-inside: avoid !important; break-inside: avoid !important; }
      #printArea .reg-page th, #printArea .reg-page td { border: 0.3mm solid #000 !important; padding: 0.5mm 0.8mm !important; text-align: center !important; vertical-align: middle !important; font-size: 9.5pt !important; line-height: 1.1 !important; word-wrap: break-word !important; overflow-wrap: anywhere !important; }
      #printArea .reg-page td { height: 7.4mm !important; }
      #printArea .reg-page td.nw { white-space: nowrap !important; font-size: 9.5pt !important; }
      #printArea .reg-page td.sm { font-size: 9pt !important; }
      #printArea .reg-page td.l { text-align: left !important; padding-left: 1.5mm !important; }
      #printArea .reg-page th { background: #e5e7eb !important; font-weight: 700 !important; font-size: 10pt !important; padding: 0.9mm 0.6mm !important; }
      #printArea .reg-page th.w1 { width: 4.5% !important; } #printArea .reg-page th.w2 { width: 14% !important; } #printArea .reg-page th.w3 { width: 5.5% !important; } #printArea .reg-page th.w4 { width: 6.5% !important; } #printArea .reg-page th.w5 { width: 12% !important; } #printArea .reg-page th.w6 { width: 9% !important; } #printArea .reg-page th.w7 { width: 13% !important; } #printArea .reg-page th.w8 { width: 14.5% !important; }
      #printArea .reg-page table.sumtab th, #printArea .reg-page table.sumtab td { font-size: 12pt !important; padding: 2.2mm 1mm !important; }
      #printArea .reg-page table.sumtab tr.tot td { font-weight: 700 !important; background: #eef2ff !important; }
      #printArea .reg-sign { display: flex !important; justify-content: space-between !important; gap: 40mm !important; margin: 0 !important; padding: 8mm 14mm 0 !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      #printArea .reg-sign.one { justify-content: flex-end !important; }
      #printArea .reg-sign > div { flex: 0 0 62mm !important; border-top: 0.35mm solid #000 !important; text-align: center !important; padding: 1.2mm 0 0 !important; font-size: 11.5pt !important; font-weight: 600 !important; }
    }`;
  document.head.appendChild(sty);
  showToast('প্রিন্ট ডায়ালগে "PDF হিসেবে সংরক্ষণ" নির্বাচন করুন', 'success');
  setTimeout(() => {
    window.print();
    setTimeout(() => { const x = document.getElementById('regPrintStyle'); if (x) x.remove(); area.innerHTML = ''; }, 800);
  }, 350);
}

// ========== RESULTS ==========
// সক্রিয় শিক্ষার্থী (নিষ্ক্রিয় বা স্নাতক/promoted-out নয়) — সব জায়গায় ক্লাস-রোস্টার হিসাবের জন্য একই সংজ্ঞা ব্যবহৃত হয়
function isActiveStudent(s) {
  return s.status !== 'inactive' && s.status !== 'graduated';
}

function getSubjectGroup(cls) {
  return cls <= 2 ? SUBJECTS.junior : SUBJECTS.senior;
}

function getCompulsorySubjects(cls) {
  return getSubjectGroup(cls).compulsory;
}

function getCoSubjects(cls) {
  return getSubjectGroup(cls).co;
}

function getSubjectsForClass(cls) {
  const group = getSubjectGroup(cls);
  return [...group.compulsory, ...group.co];
}

// প্রান্তিক অনুযায়ী মোট কার্যদিবস বার — টার্ম বদলালে বর্তমান মান দেখাবে
function updateWorkingDaysBar() {
  const term = document.getElementById('resultTerm').value;
  const input = document.getElementById('termWorkingDaysInput');
  const label = document.getElementById('workingDaysTermLabel');
  if (!input) return;
  const val = data.termWorkingDays[term];
  input.value = val != null ? val : '';
  if (label) label.textContent = `${TERM_NAMES[term]} এর`;
}

// মোট কার্যদিবস পরিবর্তন হলে সাথে সাথে সংরক্ষণ ও বর্তমানে খোলা থাকা ফর্মে হালনাগাদ
function onTermWorkingDaysInput() {
  const term = document.getElementById('resultTerm').value;
  const input = document.getElementById('termWorkingDaysInput');
  const val = input.value;
  if (val === '') {
    delete data.termWorkingDays[term];
  } else {
    data.termWorkingDays[term] = parseFloat(val);
  }
  saveData();
  // এই প্রান্তিকের জন্য বর্তমানে যদি কোনো শিক্ষার্থীর ফর্ম খোলা থাকে, সেটাও হালনাগাদ করুন
  if (!document.getElementById('resultEntryForm').classList.contains('hidden')) {
    onResultStudentChange();
  }
}

function onResultClassChange() {
  const cls = document.getElementById('resultClass').value;
  const select = document.getElementById('resultStudent');
  select.innerHTML = '<option value="">শিক্ষার্থী নির্বাচন করুন</option>';
  document.getElementById('resultEntryForm').classList.add('hidden');
  document.getElementById('noStudentSelected').classList.remove('hidden');
  if (!cls) return;

  data.students
    .filter(s => s.class == cls && isActiveStudent(s))
    .sort((a, b) => a.roll - b.roll)
    .forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.roll} - ${s.name}`;
      select.appendChild(opt);
    });
}

function onResultStudentChange() {
  const studentId = document.getElementById('resultStudent').value;
  const term = document.getElementById('resultTerm').value;
  const cls = document.getElementById('resultClass').value;
  if (!studentId || !cls) {
    document.getElementById('resultEntryForm').classList.add('hidden');
    document.getElementById('noStudentSelected').classList.remove('hidden');
    return;
  }
  const student = data.students.find(s => s.id === studentId);
  if (!student) return;

  document.getElementById('noStudentSelected').classList.add('hidden');
  document.getElementById('resultEntryForm').classList.remove('hidden');
  document.getElementById('selectedStudentInfo').innerHTML = `
    <div class="re-av">${(student.name || '?').trim().charAt(0)}</div>
    <div class="re-who"><h3>${student.name}</h3><p>রোল ${bnDigits(student.roll)} · ${CLASS_NAMES[student.class]} · ${TERM_NAMES[term]}</p></div>
    <div class="re-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" class="bg"/><circle id="reRingFg" cx="20" cy="20" r="16" class="fg"/></svg><b id="reRingTxt">০/০</b><span>পূরণ</span></div>
  `;

  const compulsory = getCompulsorySubjects(parseInt(cls));
  const coSubjects = getCoSubjects(parseInt(cls));
  const key = `${studentId}_${term}`;
  const existing = data.results[key] || {};
  const grid = document.getElementById('subjectsGrid');

  const clsN = parseInt(cls);
  const SUB_ICONS = { bangla: '📖', english: '🔤', math: '➗', bangladesh: '🌏', science: '🔬', religion: '🕌', social_science: '🌍', health: '🏃', fine_arts: '🎨', arts: '🎭' };
  function cardHtml(sub, badge) {
    const marks = existing[sub.id] || { continuous: '', summative: '' };
    const isComp = badge === 'comp';
    const maxMark = isComp ? 100 : 50;
    const contMax = isComp ? (clsN <= 2 ? 50 : 30) : null;
    const summMax = isComp ? (clsN <= 2 ? 50 : 70) : null;
    const contAbsent = isAbsentMark(marks.continuous, marks.continuousAbsent);
    const summAbsent = isAbsentMark(marks.summative, marks.summativeAbsent);
    const contVal = contAbsent ? '' : (marks.continuous != null && marks.continuous !== '' ? marks.continuous : '');
    const summVal = summAbsent ? '' : (marks.summative != null && marks.summative !== '' ? marks.summative : '');
    const field = (kind, label, val, absent, mx) => `
      <div class="re-f">
        <label class="re-lbl" for="${kind}_${sub.id}">${label}</label>
        <div class="re-box${absent ? ' dis' : ''}">
          <input type="number" inputmode="decimal" min="0" max="${maxMark}" step="0.5" id="${kind}_${sub.id}"
                 value="${val}" placeholder="—" ${absent ? 'disabled' : ''} oninput="updateSubjectCard('${sub.id}')" />
          ${mx ? `<span class="re-mx">/${bnDigits(mx)}</span>` : ''}
        </div>
        <label class="re-ab${absent ? ' on' : ''}">
          <input type="checkbox" id="${kind}_abs_${sub.id}" ${absent ? 'checked' : ''}
                 onchange="toggleAbsentMark('${kind}','${sub.id}', this.checked)" />
          <span>অনুপস্থিত</span>
        </label>
      </div>`;
    return `
      <div class="subject-card re-card ${isComp ? '' : 're-co'}" data-subject="${sub.id}" data-badge="${badge}">
        <div class="re-head">
          <span class="re-ic">${SUB_ICONS[sub.id] || '📘'}</span>
          <h4>${sub.name}</h4>
          <span class="re-pill idle">অপূর্ণ</span>
        </div>
        <div class="re-row">
          ${field('cont', 'ধারাবাহিক', contVal, contAbsent, contMax)}
          ${field('summ', 'সামষ্টিক', summVal, summAbsent, summMax)}
        </div>
        <div class="re-tot"><div class="re-bar"><i></i></div><b>—</b></div>
      </div>`;
  }

  const q = existing.qualities || {};
  const qualityOptionsHtml = QUALITY_FIELDS.map(f => {
    const val = q[f.id] || '';
    const opts = f.options.map(o =>
      `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`
    ).join('');
    const segs = f.options.map(o =>
      `<button type="button" class="re-seg-btn${val === o ? ' on' : ''}" data-val="${o}" onclick="pickQuality('${f.id}', this)">${o}</button>`
    ).join('');
    return `
      <div class="quality-field re-q">
        <label>${f.label}</label>
        <div class="re-seg">${segs}</div>
        <select id="q_${f.id}" class="form-select quality-select re-hide">
          <option value="">নির্বাচন করুন</option>
          ${opts}
        </select>
      </div>`;
  }).join('');

  // মোট কার্যদিবস এখন প্রান্তিক-ভিত্তিক গ্লোবাল সেটিং থেকে আসে (উপরের বার থেকে), প্রতি শিক্ষার্থীর জন্য আলাদা করে দিতে হয় না
  const globalWD = data.termWorkingDays[term];
  const effectiveWD = globalWD != null ? globalWD : q.workingDays;
  const attPct = (effectiveWD > 0 && q.presentDays != null)
    ? ((q.presentDays / effectiveWD) * 100).toFixed(1) + '%'
    : '—';

  grid.innerHTML =
    `<div class="subject-group-label re-grp">আবশ্যিক বিষয় <small>পূর্ণমান ১০০ · রেজাল্টভুক্ত</small></div>` +
    compulsory.map(s => cardHtml(s, 'comp')).join('') +
    `<div class="subject-group-label co re-grp">সহ-পাঠ্যক্রমিক বিষয় <small>পূর্ণমান ৫০ · রেজাল্টে যোগ হয় না</small></div>` +
    coSubjects.map(s => cardHtml(s, 'co')).join('') +
    `<div class="subject-group-label qualities-label re-grp">ব্যক্তিগত ও সামাজিক গুণাবলী</div>` +
    `<div class="qualities-form">
      <div class="quality-field attendance-field">
        <label>ক. উপস্থিতি</label>
        <div class="attendance-inputs">
          <div>
            <small>মোট কার্যদিবস (প্রান্তিক অনুযায়ী)</small>
            <div class="wd-readonly">${effectiveWD != null ? effectiveWD : 'উপরে সেট করুন'}</div>
          </div>
          <div>
            <small>উপস্থিতির সংখ্যা</small>
            <input type="number" min="0" id="q_presentDays" value="${q.presentDays ?? ''}" placeholder="দিবস" />
          </div>
          <div class="att-pct">
            <small>হার (%)</small>
            <span id="q_attPct">${attPct}</span>
          </div>
        </div>
      </div>
      ${qualityOptionsHtml}
      <div class="quality-field special-skill-field">
        <label>জ. বিশেষ পারদর্শিতা</label>
        <input type="text" id="q_specialSkill" class="form-input"
               value="${q.specialSkill ? String(q.specialSkill).replace(/"/g, '&quot;') : ''}"
               placeholder="নতুন ও ব্যতিক্রম পারদর্শিতা উল্লেখ করুন" />
      </div>
    </div>`;

  // উপস্থিতির সংখ্যা পরিবর্তন হলে হার (%) স্বয়ংক্রিয়ভাবে হালনাগাদ হবে (মোট কার্যদিবস এখন গ্লোবাল সেটিং থেকে আসে)
  const pd = document.getElementById('q_presentDays');
  const pctEl = document.getElementById('q_attPct');
  function updateAttPct() {
    const p = parseFloat(pd.value);
    if (effectiveWD > 0 && !isNaN(p)) pctEl.textContent = ((p / effectiveWD) * 100).toFixed(1) + '%';
    else pctEl.textContent = '—';
  }
  if (pd) pd.addEventListener('input', updateAttPct);
  grid.querySelectorAll('.re-card').forEach(c => updateSubjectCard(c.dataset.subject, true));
  updateEntryProgress();
}

function pickQuality(fieldId, btn) {
  const sel = document.getElementById(`q_${fieldId}`);
  if (!sel) return;
  const already = btn.classList.contains('on');
  btn.parentNode.querySelectorAll('.re-seg-btn').forEach(b => b.classList.remove('on'));
  if (already) { sel.value = ''; } else { sel.value = btn.dataset.val; btn.classList.add('on'); }
}

function updateSubjectCard(subId, skipProgress) {
  const card = document.querySelector(`.re-card[data-subject="${subId}"]`);
  if (!card) return;
  const cls = parseInt(document.getElementById('resultClass').value);
  const isComp = card.dataset.badge === 'comp';
  const cEl = document.getElementById(`cont_${subId}`), sEl = document.getElementById(`summ_${subId}`);
  const cAbs = document.getElementById(`cont_abs_${subId}`).checked, sAbs = document.getElementById(`summ_abs_${subId}`).checked;
  const c = cEl.value === '' ? null : parseFloat(cEl.value), s = sEl.value === '' ? null : parseFloat(sEl.value);
  const cTh = getContPassThreshold(cls), sTh = getSummPassThreshold(cls);
  cEl.closest('.re-box').classList.toggle('dis', cAbs);
  sEl.closest('.re-box').classList.toggle('dis', sAbs);
  cEl.closest('.re-box').classList.toggle('low', isComp && !cAbs && c != null && c < cTh);
  sEl.closest('.re-box').classList.toggle('low', isComp && !sAbs && s != null && s < sTh);
  card.querySelectorAll('.re-ab').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  const filled = (cAbs || c != null) && (sAbs || s != null);
  const any = cAbs || sAbs || c != null || s != null;
  const total = (cAbs ? 0 : (c || 0)) + (sAbs ? 0 : (s || 0));
  const full = isComp ? (cls <= 2 ? 100 : 100) : 50;
  const pill = card.querySelector('.re-pill'), tb = card.querySelector('.re-tot b');
  card.classList.remove('pass', 'fail');
  card.querySelector('.re-bar i').style.width = Math.min(100, total / full * 100) + '%';
  tb.textContent = any ? `${bnDigits(+total.toFixed(1))} / ${bnDigits(full)}` : '—';
  if (!filled) { pill.className = 're-pill idle'; pill.textContent = any ? 'আংশিক' : 'অপূর্ণ'; }
  else if (!isComp) { pill.className = 're-pill ok'; pill.textContent = 'সম্পন্ন'; card.classList.add('pass'); }
  else {
    const bad = (!cAbs && c != null && c < cTh) || (!sAbs && s != null && s < sTh);
    pill.className = 're-pill ' + (bad ? 'bad' : 'ok');
    pill.textContent = bad ? 'অকৃতকার্য' : 'কৃতকার্য';
    card.classList.add(bad ? 'fail' : 'pass');
  }
  if (!skipProgress) updateEntryProgress();
}

function updateEntryProgress() {
  const cards = [...document.querySelectorAll('#subjectsGrid .re-card')];
  const done = cards.filter(c => !c.querySelector('.re-pill').classList.contains('idle')).length;
  const t = document.getElementById('reRingTxt'), fg = document.getElementById('reRingFg');
  if (t) t.textContent = `${bnDigits(done)}/${bnDigits(cards.length)}`;
  if (fg) fg.style.strokeDashoffset = 100.5 * (1 - (cards.length ? done / cards.length : 0));
}

function toggleAbsentMark(kind, subjectId, isAbsent) {
  const inputId = kind === 'cont' ? `cont_${subjectId}` : `summ_${subjectId}`;
  const el = document.getElementById(inputId);
  if (!el) return;
  if (isAbsent) {
    el.value = '';
    el.disabled = true;
  } else {
    el.disabled = false;
  }
  updateSubjectCard(subjectId);
}

function saveResults() {
  const studentId = document.getElementById('resultStudent').value;
  const term = document.getElementById('resultTerm').value;
  const cls = parseInt(document.getElementById('resultClass').value);
  if (!studentId) return;

  const subjects = getSubjectsForClass(cls);
  const result = {};
  subjects.forEach(sub => {
    const contEl = document.getElementById(`cont_${sub.id}`);
    const summEl = document.getElementById(`summ_${sub.id}`);
    const contAbsEl = document.getElementById(`cont_abs_${sub.id}`);
    const summAbsEl = document.getElementById(`summ_abs_${sub.id}`);
    if (!contEl || !summEl) return;
    const contAbsent = contAbsEl ? contAbsEl.checked : false;
    const summAbsent = summAbsEl ? summAbsEl.checked : false;
    const cont = contEl.value;
    const summ = summEl.value;
    if (cont !== '' || summ !== '' || contAbsent || summAbsent) {
      const entry = {
        continuous: contAbsent ? null : (cont === '' ? null : parseFloat(cont)),
        summative: summAbsent ? null : (summ === '' ? null : parseFloat(summ))
      };
      if (contAbsent) entry.continuousAbsent = true;
      if (summAbsent) entry.summativeAbsent = true;
      result[sub.id] = entry;
    }
  });

  // ব্যক্তিগত ও সামাজিক গুণাবলী
  const qualities = {};
  const pd = document.getElementById('q_presentDays');
  if (pd && pd.value !== '') qualities.presentDays = parseFloat(pd.value);
  QUALITY_FIELDS.forEach(f => {
    const el = document.getElementById(`q_${f.id}`);
    if (el && el.value) qualities[f.id] = el.value;
  });
  const sk = document.getElementById('q_specialSkill');
  if (sk && sk.value.trim()) qualities.specialSkill = sk.value.trim();
  if (Object.keys(qualities).length) result.qualities = qualities;

  data.results[`${studentId}_${term}`] = result;
  saveData();
  updateDashboard();
  showToast('রেজাল্ট সফলভাবে সংরক্ষিত হয়েছে', 'success');
}

function clearResultForm() {
  const cls = parseInt(document.getElementById('resultClass').value);
  if (!cls) return;
  getSubjectsForClass(cls).forEach(sub => {
    const c = document.getElementById(`cont_${sub.id}`);
    const s = document.getElementById(`summ_${sub.id}`);
    const ca = document.getElementById(`cont_abs_${sub.id}`);
    const sa = document.getElementById(`summ_abs_${sub.id}`);
    if (c) { c.value = ''; c.disabled = false; }
    if (s) { s.value = ''; s.disabled = false; }
    if (ca) ca.checked = false;
    if (sa) sa.checked = false;
  });
  const qIds = ['q_presentDays', 'q_specialSkill'];
  QUALITY_FIELDS.forEach(f => qIds.push(`q_${f.id}`));
  qIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const pct = document.getElementById('q_attPct');
  if (pct) pct.textContent = '—';
  document.querySelectorAll('#subjectsGrid .re-seg-btn.on').forEach(b => b.classList.remove('on'));
  document.querySelectorAll('#subjectsGrid .re-card').forEach(c => updateSubjectCard(c.dataset.subject, true));
  updateEntryProgress();
}

// ========== MARKSHEET ==========
function onMsClassChange() {
  const cls = document.getElementById('msClass').value;
  const select = document.getElementById('msStudent');
  select.innerHTML = '<option value="">শিক্ষার্থী নির্বাচন করুন</option>';
  document.getElementById('printMarksheetBtn').disabled = true;
  const pvb=document.getElementById('previewMarksheetBtn');
  if(pvb) pvb.disabled=true;
  document.getElementById('marksheetContainer').innerHTML = `
    <div class="empty-state"><div class="empty-icon">📄</div>
    <p>মার্কশিট দেখতে শ্রেণি ও শিক্ষার্থী নির্বাচন করুন</p></div>`;
  if (!cls) return;
  data.students
    .filter(s => s.class == cls)
    .sort((a, b) => a.roll - b.roll)
    .forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.roll} - ${s.name}${s.status === 'inactive' ? ' (নিষ্ক্রিয়)' : ''}`;
      select.appendChild(opt);
    });
}

function getAchievementLevel(pct) {
  if (pct == null || isNaN(pct)) return '—';
  if (pct >= 80) return 'অতি উত্তম';
  if (pct >= 60) return 'উত্তম';
  if (pct >= 40) return 'সন্তোষজনক';
  return 'অগ্রগতি প্রয়োজন';
}

// ========== পাশ মার্ক (ধারাবাহিক ও সামষ্টিক আলাদা) ==========
// ১ম ও ২য় শ্রেণি: ধারাবাহিক ও সামষ্টিক উভয়ের পাশ মার্ক ১৭
// ৩য়-৫ম শ্রেণি: ধারাবাহিক পাশ মার্ক ১১, সামষ্টিক পাশ মার্ক ২৪
function getContPassThreshold(cls) {
  return parseInt(cls) <= 2 ? 17 : 11;
}
function getSummPassThreshold(cls) {
  return parseInt(cls) <= 2 ? 17 : 24;
}

// চূড়ান্ত মূল্যায়নের ফলাফল: ১ম, ২য় ও চূড়ান্ত — তিন প্রান্তিকের আবশ্যিক বিষয়ের মোট নম্বরের গড়
// শতকরা গড় = (প্রান্তিকের মোট নম্বরের গড় / পূর্ণমান) × ১০০; পূর্ণমান = বিষয়সংখ্যা × ১০০ (১ম–২য়: ৩০০, ৩য়–৫ম: ৬০০)
// বিশেষ নিয়ম: যে শিক্ষার্থী ১ম প্রান্তিক মূল্যায়নে অংশগ্রহণ করেনি (কোনো নম্বর নেই / সব অনুপস্থিত / সব নম্বর শূন্য)
// কিন্তু ২য় প্রান্তিকে অংশগ্রহণ করেছে — তার চূড়ান্ত ফলাফল হবে ২য় প্রান্তিক ও চূড়ান্ত মূল্যায়ন — এই ২টির গড়।
// অন্য সকল ক্ষেত্রে হিসাব আগের মতোই (যেসব প্রান্তিকে নম্বর আছে সেগুলোর গড়)।
function didParticipateInTerm(studentId, term, cls) {
  const st = getStudentCompulsoryStats(studentId, term, cls);
  return !!(st.hasAny && st.total > 0);
}
function getStudentFinalCombinedAvg(studentId, cls) {
  const skipFirst = !didParticipateInTerm(studentId, '1', cls) && didParticipateInTerm(studentId, '2', cls);
  const termsUsed = [];
  let sumTotal = 0, n = 0;
  (skipFirst ? ['2', '3'] : ['1', '2', '3']).forEach(t => {
    const st = getStudentCompulsoryStats(studentId, t, cls);
    if (st.hasAny) { sumTotal += st.total; n++; termsUsed.push(t); }
  });
  if (!n) return { avg: null, hasAny: false, avgTotal: null, termsUsed, skipFirst };
  const fullMarks = getCompulsorySubjects(parseInt(cls)).length * 100;
  const avgTotal = sumTotal / n;
  return { avg: (avgTotal / fullMarks) * 100, hasAny: true, avgTotal, termsUsed, skipFirst };
}

// অবস্থান নির্ণয়ের মান — চূড়ান্ত মূল্যায়নে তিন প্রান্তিকের মোট নম্বরের গড়, অন্যথায় ওই প্রান্তিকের মোট নম্বর
function getStudentRankValue(studentId, term, cls) {
  if (String(term) === '3') {
    const fa = getStudentFinalCombinedAvg(studentId, cls);
    return fa.hasAny ? fa.avgTotal : null;
  }
  const st = getStudentCompulsoryStats(studentId, term, cls);
  return st.hasAny ? st.total : null;
}

function getStudentTotalForTerm(studentId, term, subjects) {
  const res = data.results[`${studentId}_${term}`] || {};
  let total = 0, maxPossible = 0, hasAny = false;
  subjects.forEach(sub => {
    const m = res[sub.id];
    if (!m) return;
    const cont = numericMark(m.continuous, m.continuousAbsent);
    const summ = numericMark(m.summative, m.summativeAbsent);
    if (cont != null) { total += cont; maxPossible += 100; hasAny = true; }
    if (summ != null) { total += summ; maxPossible += 100; hasAny = true; }
  });
  return { total, maxPossible, hasAny, pct: maxPossible > 0 ? (total / maxPossible) * 100 : null };
}

function getClassPosition(studentId, cls, term) {
  const peers = data.students.filter(s => s.class == cls && isActiveStudent(s));
  const scored = peers.map(s => {
    const v = getStudentRankValue(s.id, term, cls);
    return { id: s.id, total: v != null ? v : -1 };
  }).filter(x => x.total >= 0)
    .sort((a, b) => b.total - a.total);

  if (!scored.length) return { position: '—', totalStudents: peers.length };
  let rank = 1;
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].total < scored[i - 1].total) rank = i + 1;
    if (scored[i].id === studentId) {
      return { position: rank, totalStudents: scored.length };
    }
  }
  return { position: '—', totalStudents: scored.length };
}

function buildMarksheetHTML(studentId, term, opts = {}) {
  const idAttr = opts.withId ? ' id="printableMarksheet"' : '';
  const student = data.students.find(s => s.id === studentId);
  if (!student) return '';
  const cls = student.class;

  const key = `${studentId}_${term}`;
  const result = data.results[key] || {};
  const compulsory = getCompulsorySubjects(parseInt(cls));
  const coSubjects = getCoSubjects(parseInt(cls));

  let totalCont = 0, totalSumm = 0, countCont = 0, countSumm = 0;
  let grandTotal = 0, grandMax = 0, subjectCountWithMarks = 0;
  // ১ম-২য়: ধারাবাহিক ও সামষ্টিক উভয়ের পাশ মার্ক ১৭; ৩য়-৫ম: ধারাবাহিক ১১, সামষ্টিক ২৪ এর নিচে হলে অকৃতকার্য
  const contThreshold = getContPassThreshold(cls);
  const summThreshold = getSummPassThreshold(cls);
  const failedSubjects = [];

  const compulsoryRows = compulsory.map((sub, i) => {
    const m = result[sub.id] || {};
    const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
    const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
    const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
    const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
    if (cont != null) { totalCont += cont; countCont++; grandTotal += cont; grandMax += 100; }
    if (summ != null) { totalSumm += summ; countSumm++; grandTotal += summ; grandMax += 100; }
    let tot = null;
    if (cont != null || summ != null) {
      tot = (cont || 0) + (summ || 0);
      subjectCountWithMarks++;
    } else if (contAbs || summAbs) {
      // অনুপস্থিত থাকলেও বিষয় এন্ট্রি আছে — গড়ে গণনা নয়
    }
    const contFail = cont != null && cont < contThreshold;
    const summFail = summ != null && summ < summThreshold;
    const isFail = contFail || summFail;
    if (isFail) failedSubjects.push(sub.name);
    const rowClass = isFail ? ' class="ms-fail-row"' : '';
    const contCell = contAbs
      ? `<td class="ms-absent-cell"><span class="ms-absent-mark">অনুপস্থিত</span></td>`
      : (contFail
        ? `<td class="ms-fail-cell"><span class="ms-fail-mark">${cont}</span></td>`
        : `<td>${cont != null ? cont : '—'}</td>`);
    const summCell = summAbs
      ? `<td class="ms-absent-cell"><span class="ms-absent-mark">অনুপস্থিত</span></td>`
      : (summFail
        ? `<td class="ms-fail-cell"><span class="ms-fail-mark">${summ}</span> <span class="ms-fail-badge">F</span></td>`
        : `<td>${summ != null ? summ : '—'}</td>`);
    return `<tr${rowClass}>
      <td>${i + 1}</td>
      <td class="ms-sub-name">${sub.name} <span class="ms-full-mark">পূর্ণমান ১০০</span></td>
      ${contCell}
      ${summCell}
      <td>${tot != null ? tot.toFixed(1) : '—'}</td>
    </tr>`;
  }).join('');

  const coRows = coSubjects.map((sub, i) => {
    const m = result[sub.id] || {};
    const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
    const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
    const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
    const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
    let tot = null;
    if (cont != null || summ != null) tot = (cont || 0) + (summ || 0);
    const contDisp = contAbs ? '<span class="ms-absent-mark">অনুপস্থিত</span>' : (cont != null ? cont : '—');
    const summDisp = summAbs ? '<span class="ms-absent-mark">অনুপস্থিত</span>' : (summ != null ? summ : '—');
    return `<tr>
      <td>${i + 1}</td>
      <td class="ms-sub-name">${sub.name}</td>
      <td>${contDisp}</td>
      <td>${summDisp}</td>
      <td>${tot != null ? tot.toFixed(1) : '—'}</td>
    </tr>`;
  }).join('');

  // ব্যক্তিগত ও সামাজিক গুণাবলী — ৬ কলাম (দুই সেট: ক্রম | বিষয় | মূল্যায়ন)
  const q = result.qualities || {};
  // মোট কার্যদিবস প্রান্তিক-ভিত্তিক গ্লোবাল সেটিং থেকে আসে; আগে কোনো শিক্ষার্থীর জন্য আলাদাভাবে দেওয়া থাকলে সেটা ফলব্যাক হিসেবে ব্যবহৃত হবে
  const msWorkingDays = data.termWorkingDays[term] != null ? data.termWorkingDays[term] : q.workingDays;
  let attText = '—';
  if (msWorkingDays != null || q.presentDays != null) {
    const wd = msWorkingDays != null ? msWorkingDays : '—';
    const pd = q.presentDays != null ? q.presentDays : '—';
    let pct = '—';
    if (msWorkingDays > 0 && q.presentDays != null) {
      pct = ((q.presentDays / msWorkingDays) * 100).toFixed(1) + '%';
    }
    attText = `মোট কার্যদিবস: ${wd}, উপস্থিতি: ${pd} (${pct})`;
  }
  const qualityItems = [
    { letter: 'ক', name: 'উপস্থিতি', value: attText },
    ...QUALITY_FIELDS.map((f, i) => ({
      letter: ['খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ'][i],
      name: f.label.replace(/^[ক-হ]\.\s*/, ''),
      value: q[f.id] || '—'
    }))
  ];
  let qualityRows = '';
  for (let i = 0; i < qualityItems.length; i += 2) {
    const a = qualityItems[i];
    const b = qualityItems[i + 1];
    if (b) {
      qualityRows += `<tr>
        <td class="q-cr">${a.letter}</td><td class="ms-sub-name">${a.name}</td><td class="q-val">${a.value}</td>
        <td class="q-cr">${b.letter}</td><td class="ms-sub-name">${b.name}</td><td class="q-val">${b.value}</td>
      </tr>`;
    } else {
      qualityRows += `<tr>
        <td class="q-cr">${a.letter}</td><td class="ms-sub-name">${a.name}</td><td class="q-val">${a.value}</td>
        <td class="q-cr"></td><td></td><td></td>
      </tr>`;
    }
  }
  const specialSkillText = q.specialSkill || '—';

  // রেজাল্ট শুধু আবশ্যিক বিষয়ের গড়ে
  const ownTermAvg = subjectCountWithMarks > 0 ? (grandTotal / subjectCountWithMarks) : null;
  const isFinalTerm = String(term) === '3';
  const combinedFinalAvg = isFinalTerm ? getStudentFinalCombinedAvg(studentId, cls) : null;
  const avgMarks = isFinalTerm ? (combinedFinalAvg.hasAny ? combinedFinalAvg.avg : null) : ownTermAvg;
  const overallLevel = getAchievementLevel(avgMarks);
  const pos = getClassPosition(studentId, cls, term);

  return `
    <div class="marksheet"${idAttr}>
      <div class="ms-header">
        <img src="dpe-logo.png" alt="প্রাথমিক শিক্ষা অধিদপ্তর" class="ms-header-logo" width="46" height="51" style="height:51px !important;width:46px !important;max-width:46px !important;max-height:51px !important;position:absolute !important;left:0 !important;top:0 !important;">
        <h1 class="ms-school-name">${schoolInfo.name}</h1>
        <p class="ms-address">${schoolInfo.address}</p>
        <p class="ms-year"><strong>শিক্ষাবর্ষ: ${schoolInfo.year}</strong></p>
      </div>
      <div class="ms-title">${TERM_NAMES[term]} — মার্কশিট</div>
      <div class="ms-student-info">
        <div class="ms-info-col">
          <div><strong>নাম:</strong> ${student.name}</div>
          <div><strong>শ্রেণি:</strong> ${CLASS_NAMES[student.class]}</div>
          <div><strong>পিতার নাম:</strong> ${student.father || '—'}</div>
        </div>
        <div class="ms-info-col">
          <div><strong>রোল নং:</strong> ${student.roll}</div>
          <div><strong>লিঙ্গ:</strong> ${genderLabel(student.gender)}</div>
          <div><strong>মাতার নাম:</strong> ${student.mother || '—'}</div>
        </div>
      </div>

      <div class="ms-section-title">আবশ্যিক বিষয়</div>
      <table class="ms-table ms-bordered">
        <thead>
          <tr>
            <th>ক্রমিক</th>
            <th>বিষয়</th>
            <th>ধারাবাহিক <span class="ms-full-mark">পূর্ণমান ${parseInt(cls) <= 2 ? '৫০' : '৩০'}</span></th>
            <th>সামষ্টিক <span class="ms-full-mark">পূর্ণমান ${parseInt(cls) <= 2 ? '৫০' : '৭০'}</span></th>
            <th>মোট</th>
          </tr>
        </thead>
        <tbody>
          ${compulsoryRows}
          <tr class="ms-total-row">
            <td colspan="2">সর্বমোট (আবশ্যিক)</td>
            <td>${countCont ? totalCont.toFixed(1) : '—'}</td>
            <td>${countSumm ? totalSumm.toFixed(1) : '—'}</td>
            <td>${grandMax ? grandTotal.toFixed(1) : '—'}</td>
          </tr>
        </tbody>
      </table>
      

      <div class="ms-section-title ms-co-title">সহ-পাঠক্রমিক বিষয়</div>
      <table class="ms-table ms-co-table ms-bordered">
        <thead>
          <tr>
            <th>ক্রমিক</th>
            <th>বিষয়</th>
            <th>ধারাবাহিক</th>
            <th>সামষ্টিক</th>
            <th>মোট</th>
          </tr>
        </thead>
        <tbody>
          ${coRows}
        </tbody>
      </table>

      <div class="ms-section-title ms-quality-title">ব্যক্তিগত ও সামাজিক গুণাবলী</div>
      <table class="ms-table ms-quality-table ms-bordered">
        <thead>
          <tr>
            <th style="width:28px">ক্রম</th>
            <th>বিষয়</th>
            <th>মূল্যায়ন</th>
            <th style="width:28px">ক্রম</th>
            <th>বিষয়</th>
            <th>মূল্যায়ন</th>
          </tr>
        </thead>
        <tbody>
          ${qualityRows}
        </tbody>
      </table>
      <div class="ms-special-skill"><strong>জ. বিশেষ পারদর্শিতা:</strong> ${specialSkillText}</div>

      <div class="ms-meta">
        <div class="ms-summary-box">
          <div><strong>গড় নম্বর (আবশ্যিক):</strong> ${avgMarks != null ? avgMarks.toFixed(1) : '—'}</div>
          <div><strong>অর্জিত মাত্রা:</strong> <span class="ms-level">${overallLevel}</span></div>
          <div><strong>শ্রেণিতে বর্তমান অবস্থান:</strong> ${pos.position !== '—' ? pos.position + ' / ' + pos.totalStudents : '—'}</div>
          ${failedSubjects.length ? `<div class="ms-fail-summary"><strong>ফলাফল:</strong> <span class="ms-fail-badge">অকৃতকার্য</span> — ${failedSubjects.join(', ')}</div>` : `<div><strong>ফলাফল:</strong> <span class="ms-pass-badge">কৃতকার্য</span></div>`}
        </div>
        <div class="ms-legend">
          <span><b>৮০–১০০%</b> অতি উত্তম</span>
          <span><b>৬০–৭৯%</b> উত্তম</span>
          <span><b>৪০–৫৯%</b> সন্তোষজনক</span>
          <span><b>৪০% এর নিচে</b> অগ্রগতি প্রয়োজন</span>
        </div>
      </div>

      <div class="ms-teacher-comment">
        <strong>শিক্ষকের মন্তব্য:</strong>
        <div class="ms-comment-lines"></div>
      </div>

      <div class="ms-footer">
        <div class="ms-sig">
          <div class="ms-sig-blank"></div>
          <div class="ms-sig-line"></div>
          <div class="ms-sig-label">শ্রেণি শিক্ষকের স্বাক্ষর</div>
        </div>
        <div class="ms-sig">
          <div class="ms-sig-blank"></div>
          <div class="ms-sig-line"></div>
          <div class="ms-sig-label">অভিভাবকের স্বাক্ষর</div>
        </div>
        <div class="ms-sig">
          <div class="ms-sig-blank"></div>
          <div class="ms-sig-line"></div>
          <div class="ms-sig-label">প্রধান শিক্ষকের স্বাক্ষর</div>
        </div>
      </div>

      <div class="ms-bdr">
        <strong>বিঃদ্রঃ</strong>
        গড় নম্বর, অর্জিত মাত্রা ও অবস্থান শুধুমাত্র আবশ্যিক বিষয়ের ভিত্তিতে নির্ধারিত।
        আবশ্যিক বিষয়ে ধারাবাহিক নম্বর ${contThreshold} এর অথবা সামষ্টিক নম্বর ${summThreshold} এর কম হলে সেই বিষয়ে অকৃতকার্য গণ্য হবে।
        ${isFinalTerm ? `চূড়ান্ত মূল্যায়ন: শতকরা গড় = (${combinedFinalAvg && combinedFinalAvg.skipFirst ? '২য় ও চূড়ান্ত — এই ২টি প্রান্তিকের' : '১ম, ২য় ও চূড়ান্ত প্রান্তিকের'} মোট নম্বরের গড় ÷ ${bnDigits(compulsory.length * 100)}) × ১০০।` : ''}
        ${isFinalTerm ? `চূড়ান্ত মূল্যায়ন: গড়/মাত্রা/অবস্থান = ১ম+২য়+চূড়ান্ত এর সমন্বিত গড়; টেবিলের নিচের গড় শুধু চূড়ান্তের নিজস্ব।` : ''}
      </div>
    </div>`;
}

function renderMarksheet() {
  const studentId = document.getElementById('msStudent').value;
  const term = document.getElementById('msTerm').value;
  const cls = document.getElementById('msClass').value;
  if (!studentId || !cls) {
    document.getElementById('printMarksheetBtn').disabled = true;
    const pvb = document.getElementById('previewMarksheetBtn');
    if (pvb) pvb.disabled = true;
    return;
  }
  const student = data.students.find(s => s.id === studentId);
  if (!student) return;

  document.getElementById('marksheetContainer').innerHTML = buildMarksheetHTML(studentId, term, { withId: true });
  document.getElementById('printMarksheetBtn').disabled = false;
  const pvb = document.getElementById('previewMarksheetBtn');
  if (pvb) pvb.disabled = false;
}

function printMarksheet() {
  const content = document.getElementById('printableMarksheet');
  if (!content) return;
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `<div class="ms-print-wrap">${content.outerHTML}</div>`;
  let style = document.getElementById('tempPrintStyle');
  if (style) style.remove();
  style = document.createElement('style');
  style.id = 'tempPrintStyle';
  style.textContent = `
    @page { size: A4 portrait; margin: 3mm 4.5mm; }
    html, body {
      height: auto !important; min-height: 0 !important;
      overflow: visible !important; margin: 0 !important; padding: 0 !important;
    }
    /* পুরনো position:absolute + visibility:hidden পদ্ধতি প্রিন্ট পেজিনেশনে অনির্ভরযোগ্য প্রমাণিত হয়েছে
       (মাঝেমধ্যে ১ম পাতা খালি রেখে ২য় পাতা থেকে শুরু হতো) — এখন সাধারণ display:none দিয়ে
       বাকি সবকিছু বাদ দিয়ে #printArea কে normal flow-তে রেখে প্রিন্ট করা হচ্ছে, যা ব্রাউজারের
       জন্য অনেক বেশি নির্ভরযোগ্য ও পূর্বানুমানযোগ্য পেজিনেশন দেয়। */
    body > *:not(#printArea) {
      display: none !important;
    }
    #printArea {
      display: block !important;
      width: 100% !important;
      margin: 0 !important; padding: 0 !important;
    }
    .ms-print-wrap {
      page-break-after: avoid !important; page-break-inside: avoid !important;
      break-after: avoid !important; break-inside: avoid !important;
    }
    .ms-print-wrap .marksheet {
      border: 1.5px solid #0f766e !important;
      border-radius: 0 !important;
      padding: 2.2mm !important;
      max-width: 100% !important;
      box-shadow: none !important;
      font-size: 10.5pt !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      page-break-after: avoid !important;
    }
    .ms-print-wrap .ms-header { position: relative !important; padding-bottom: 3px !important; margin-bottom: 4px !important; border-bottom-width: 1.5px !important; }
    .ms-print-wrap .ms-header h1, .ms-print-wrap .ms-school-name {
      font-size: 15pt !important; font-weight: 800 !important; margin: 0 !important; letter-spacing: 0.3px !important;
    }
    .ms-print-wrap .ms-header p, .ms-print-wrap .ms-address { font-size: 9.5pt !important; margin: 1px 0 !important; }
    .ms-print-wrap .ms-year { font-size: 11pt !important; font-weight: 700 !important; margin-top: 2px !important; }
    .ms-print-wrap .ms-title {
      font-size: 13pt !important; font-weight: 800 !important;
      padding: 3.5px 7px !important; margin-bottom: 5px !important;
      letter-spacing: 0.2px !important;
      background: #0f766e !important; color: #fff !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-student-info {
      display: grid !important; grid-template-columns: 1fr 1fr !important;
      gap: 3px 12px !important; margin-bottom: 5px !important; font-size: 11.5pt !important;
    }
    .ms-print-wrap .ms-table { margin-bottom: 4px !important; }
    .ms-print-wrap .ms-table th, .ms-print-wrap .ms-table td {
      padding: 3px 5px !important; font-size: 11pt !important;
    }
    .ms-print-wrap .ms-table td.ms-sub-name {
      font-weight: 700 !important; color: #0f172a !important; text-align: left !important;
    }
    .ms-print-wrap .ms-table th {
      background: #e0f2f1 !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-full-mark {
      font-size: 7pt !important; padding: 0 3px !important; margin-left: 3px !important;
      background: #ccfbf1 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-total-row { font-weight: 700 !important; background: #f0fdfa !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-final-avg-note {
      margin: 2px 0 4px !important; padding: 0 !important; font-size: 8pt !important;
      background: none !important; border: none !important; color: #0f766e !important;
    }
    .ms-print-wrap .ms-fail-row { background: #fef2f2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-fail-cell { background: #fee2e2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-fail-badge {
      background: #dc2626 !important; color: #fff !important; font-size: 7.5pt !important;
      padding: 0.5px 3px !important; margin-left: 2px !important; display: inline-block !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-pass-badge {
      background: #059669 !important; color: #fff !important; font-size: 8.5pt !important;
      padding: 0.5px 4px !important; display: inline-block !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    /* শুধু অকৃতকার্য শিক্ষার্থীর ক্ষেত্রে দেখা যায়; style.css এর base font-size/margin আগে প্রিন্টের জন্য ওবাররাইড করা হয়নি বগেই এক পাতা অতিক্রম করতো — থেকে মান করা হলো */
    .ms-print-wrap .ms-fail-summary {
      grid-column: 1 / -1 !important; color: #991b1b !important;
      font-size: 10.5pt !important; margin-top: 0 !important;
    }
    .ms-print-wrap .ms-section-title {
      font-size: 9.5pt !important; margin: 4px 0 2.5px !important; padding: 2px 5px !important;
      background: #ecfdf5 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-co-title { background: #f1f5f9 !important; }
    .ms-print-wrap .ms-quality-title { background: #fef3c7 !important; }
    .ms-print-wrap .ms-quality-table th, .ms-print-wrap .ms-quality-table td {
      font-size: 9pt !important; padding: 1.5px 3.5px !important;
    }
    .ms-print-wrap .ms-special-skill {
      font-size: 9pt !important; padding: 2px 5.5px !important; margin: 2.5px 0 3.5px !important;
      background: #fffbeb !important; border: 1px solid #fcd34d !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-meta { margin: 3.5px 0 !important; font-size: 10.5pt !important; }
    .ms-print-wrap .ms-summary-box {
      display: grid !important; grid-template-columns: 1fr 1fr !important;
      gap: 3px 10px !important; font-size: 10.5pt !important; padding: 3.5px 6.5px !important;
      background: #ecfdf5 !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-legend { font-size: 8pt !important; gap: 5.5px !important; margin-top: 1.5px !important; }
    .ms-print-wrap .ms-teacher-comment {
      margin: 2.5px 0 1.5px !important; padding: 2px 4.5px !important; font-size: 10pt !important;
      border: 1px solid #94a3b8 !important;
    }
    .ms-print-wrap .ms-comment-lines {
      min-height: 14px !important; margin-top: 2px !important;
      border-bottom: 1px solid #cbd5e1 !important;
      background: none !important;
    }
    .ms-print-wrap .ms-sign-space { height: 0 !important; }
    .ms-print-wrap .ms-footer {
      margin-top: 5px !important; font-size: 10pt !important;
      display: flex !important; justify-content: space-between !important; align-items: flex-end !important;
    }
    .ms-print-wrap .ms-sig { flex: 1 !important; text-align: center !important; max-width: 160px !important; }
    .ms-print-wrap .ms-sig-blank { min-height: 52px !important; height: auto !important; display: block !important; }
    .ms-print-wrap .ms-sig-line {
      width: 122px !important; border-top: 1.5px solid #000 !important;
      margin: 0 auto 3px !important;
    }
    .ms-print-wrap .ms-sig-label { font-size: 9.5pt !important; }
    .ms-print-wrap .ms-bdr {
      font-size: 7.5pt !important; margin: 2.5px 0 0 !important; padding: 1.5px 0 !important;
      background: transparent !important; border: none !important; border-top: 1px dashed #94a3b8 !important;
      color: #64748b !important;
    }
    .ms-print-wrap .ms-bordered { border: 1.5px solid #333 !important; }
    .ms-print-wrap .ms-bordered th, .ms-print-wrap .ms-bordered td { border: 1px solid #444 !important; }
  `;
  document.head.appendChild(style);
  window.print();
  setTimeout(() => {
    document.getElementById('tempPrintStyle')?.remove();
    printArea.innerHTML = '';
  }, 800);
}

function printClassMarksheets() {
  const cls = document.getElementById('crcClass').value;
  const term = document.getElementById('crcTerm').value;
  if (!cls) {
    showToast('শ্রেণি নির্বাচন করুন', 'warning');
    return;
  }
  const students = data.students
    .filter(s => s.class == cls && isActiveStudent(s))
    .sort((a, b) => a.roll - b.roll);

  if (students.length === 0) {
    showToast('এই শ্রেণিতে কোনো সক্রিয় শিক্ষার্থী নেই', 'warning');
    return;
  }

  // প্রতিটি শিক্ষার্থীর জন্য পূর্ণাঙ্গ মার্কশিট তৈরি করে একসাথে জোড়া দেওয়া হচ্ছে
  const allMarksheetsHTML = students.map(s => buildMarksheetHTML(s.id, term)).join('');

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `<div class="ms-print-wrap ms-batch-wrap">${allMarksheetsHTML}</div>`;

  let style = document.getElementById('tempPrintStyle');
  if (style) style.remove();
  style = document.createElement('style');
  style.id = 'tempPrintStyle';
  style.textContent = `
    @page { size: A4 portrait; margin: 3mm 4.5mm; }
    html, body {
      height: auto !important; min-height: 0 !important;
      overflow: visible !important; margin: 0 !important; padding: 0 !important;
    }
    /* পুরনো position:absolute + visibility:hidden পদ্ধতি প্রিন্ট পেজিনেশনে অনির্ভরযোগ্য প্রমাণিত হয়েছে
       (মাঝেমধ্যে ১ম পাতা খালি রেখে ২য় পাতা থেকে শুরু হতো) — এখন সাধারণ display:none দিয়ে
       বাকি সবকিছু বাদ দিয়ে #printArea কে normal flow-তে রেখে প্রিন্ট করা হচ্ছে, যা ব্রাউজারের
       জন্য অনেক বেশি নির্ভরযোগ্য ও পূর্বানুমানযোগ্য পেজিনেশন দেয়। */
    body > *:not(#printArea) {
      display: none !important;
    }
    #printArea {
      display: block !important;
      width: 100% !important;
      margin: 0 !important; padding: 0 !important;
    }
    /* একাধিক শিক্ষার্থীর মার্কশিট — প্রতিটি নিজের পাতায়, শেষটার পরে বাড়তি খালি পাতা নয় */
    .ms-batch-wrap .marksheet {
      border: 1.5px solid #0f766e !important;
      border-radius: 0 !important;
      padding: 2.2mm !important;
      max-width: 100% !important;
      box-shadow: none !important;
      font-size: 10.5pt !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      page-break-after: always !important;
      break-after: page !important;
    }
    .ms-batch-wrap .marksheet:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }
    .ms-print-wrap .ms-header { position: relative !important; padding-bottom: 3px !important; margin-bottom: 4px !important; border-bottom-width: 1.5px !important; }
    .ms-print-wrap .ms-header h1, .ms-print-wrap .ms-school-name {
      font-size: 15pt !important; font-weight: 800 !important; margin: 0 !important; letter-spacing: 0.3px !important;
    }
    .ms-print-wrap .ms-header p, .ms-print-wrap .ms-address { font-size: 9.5pt !important; margin: 1px 0 !important; }
    .ms-print-wrap .ms-year { font-size: 11pt !important; font-weight: 700 !important; margin-top: 2px !important; }
    .ms-print-wrap .ms-title {
      font-size: 13pt !important; font-weight: 800 !important;
      padding: 3.5px 7px !important; margin-bottom: 5px !important;
      letter-spacing: 0.2px !important;
      background: #0f766e !important; color: #fff !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-student-info {
      display: grid !important; grid-template-columns: 1fr 1fr !important;
      gap: 3px 12px !important; margin-bottom: 5px !important; font-size: 11.5pt !important;
    }
    .ms-print-wrap .ms-table { margin-bottom: 4px !important; }
    .ms-print-wrap .ms-table th, .ms-print-wrap .ms-table td {
      padding: 3px 5px !important; font-size: 11pt !important;
    }
    .ms-print-wrap .ms-table td.ms-sub-name {
      font-weight: 700 !important; color: #0f172a !important; text-align: left !important;
    }
    .ms-print-wrap .ms-table th {
      background: #e0f2f1 !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-full-mark {
      font-size: 7pt !important; padding: 0 3px !important; margin-left: 3px !important;
      background: #ccfbf1 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-total-row { font-weight: 700 !important; background: #f0fdfa !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-final-avg-note {
      margin: 2px 0 4px !important; padding: 0 !important; font-size: 8pt !important;
      background: none !important; border: none !important; color: #0f766e !important;
    }
    .ms-print-wrap .ms-fail-row { background: #fef2f2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-fail-cell { background: #fee2e2 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-print-wrap .ms-fail-badge {
      background: #dc2626 !important; color: #fff !important; font-size: 7.5pt !important;
      padding: 0.5px 3px !important; margin-left: 2px !important; display: inline-block !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-pass-badge {
      background: #059669 !important; color: #fff !important; font-size: 8.5pt !important;
      padding: 0.5px 4px !important; display: inline-block !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    /* শুধু অকৃতকার্য শিক্ষার্থীর ক্ষেত্রে দেখা যায়; style.css এর base font-size/margin আগে প্রিন্টের জন্য ওবাররাইড করা হয়নি বগেই এক পাতা অতিক্রম করতো — থেকে মান করা হলো */
    .ms-print-wrap .ms-fail-summary {
      grid-column: 1 / -1 !important; color: #991b1b !important;
      font-size: 10.5pt !important; margin-top: 0 !important;
    }
    .ms-print-wrap .ms-section-title {
      font-size: 9.5pt !important; margin: 4px 0 2.5px !important; padding: 2px 5px !important;
      background: #ecfdf5 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-co-title { background: #f1f5f9 !important; }
    .ms-print-wrap .ms-quality-title { background: #fef3c7 !important; }
    .ms-print-wrap .ms-quality-table th, .ms-print-wrap .ms-quality-table td {
      font-size: 9pt !important; padding: 1.5px 3.5px !important;
    }
    .ms-print-wrap .ms-special-skill {
      font-size: 9pt !important; padding: 2px 5.5px !important; margin: 2.5px 0 3.5px !important;
      background: #fffbeb !important; border: 1px solid #fcd34d !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-meta { margin: 3.5px 0 !important; font-size: 10.5pt !important; }
    .ms-print-wrap .ms-summary-box {
      display: grid !important; grid-template-columns: 1fr 1fr !important;
      gap: 3px 10px !important; font-size: 10.5pt !important; padding: 3.5px 6.5px !important;
      background: #ecfdf5 !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .ms-print-wrap .ms-legend { font-size: 8pt !important; gap: 5.5px !important; margin-top: 1.5px !important; }
    .ms-print-wrap .ms-teacher-comment {
      margin: 2.5px 0 1.5px !important; padding: 2px 4.5px !important; font-size: 10pt !important;
      border: 1px solid #94a3b8 !important;
    }
    .ms-print-wrap .ms-comment-lines {
      min-height: 14px !important; margin-top: 2px !important;
      border-bottom: 1px solid #cbd5e1 !important;
      background: none !important;
    }
    .ms-print-wrap .ms-sign-space { height: 0 !important; }
    .ms-print-wrap .ms-footer {
      margin-top: 5px !important; font-size: 10pt !important;
      display: flex !important; justify-content: space-between !important; align-items: flex-end !important;
    }
    .ms-print-wrap .ms-sig { flex: 1 !important; text-align: center !important; max-width: 160px !important; }
    .ms-print-wrap .ms-sig-blank { min-height: 52px !important; height: auto !important; display: block !important; }
    .ms-print-wrap .ms-sig-line {
      width: 122px !important; border-top: 1.5px solid #000 !important;
      margin: 0 auto 3px !important;
    }
    .ms-print-wrap .ms-sig-label { font-size: 9.5pt !important; }
    .ms-print-wrap .ms-bdr {
      font-size: 7.5pt !important; margin: 2.5px 0 0 !important; padding: 1.5px 0 !important;
      background: transparent !important; border: none !important; border-top: 1px dashed #94a3b8 !important;
      color: #64748b !important;
    }
    .ms-print-wrap .ms-bordered { border: 1.5px solid #333 !important; }
    .ms-print-wrap .ms-bordered th, .ms-print-wrap .ms-bordered td { border: 1px solid #444 !important; }
  `;
  document.head.appendChild(style);
  window.print();
  setTimeout(() => {
    document.getElementById('tempPrintStyle')?.remove();
    printArea.innerHTML = '';
  }, 800);
}

// ========== শিক্ষার্থী অগ্রগতি প্রতিবেদন (তিন প্রান্তিক, A4 এক পাতা) ==========
const ANNUAL_CARD_CSS = `
* { box-sizing: border-box; }
.sheet { width: 210mm; height: 296.6mm; margin: 0; background: #fff; padding: 7mm; position: relative; overflow: hidden; }
.frame { height: 100%; border: 2.4px solid #222; border-radius: 8px; padding: 3.2mm 4mm; display: flex; flex-direction: column; gap: 1.7mm; position: relative; }
.frame::before { content: ""; position: absolute; inset: 2px; border: 0.8px solid #888; border-radius: 6px; pointer-events: none; }
.hdr { display: flex; align-items: center; gap: 3mm; padding-bottom: 1mm; border-bottom: 2px solid #222; position: relative; }
.hdr img { width: 15mm; height: 16.6mm; object-fit: contain; }
.hdr .t { flex: 1; text-align: center; margin-right: 15mm; }
.hdr h1 { margin: 0; font-size: 24pt; color: #000; line-height: 1.2; font-weight: 800; }
.hdr p { margin: 0; font-size: 13.5pt; font-weight: 700; color: #000; line-height: 1.3; }
.banner { text-align: center; color: #000; font-weight: 800; font-size: 15.5pt; padding: 1mm 0; border-radius: 6px;
  background: #dcdcdc; border: 1.6px solid #222; }
.banner small { font-weight: 700; font-size: 11.5pt; margin-left: 6px; }
.info { display: grid; grid-template-columns: 1.5fr .8fr .9fr 1fr; gap: 1.2px 4mm; font-size: 14pt; font-weight: 700; background: #fff; border: 1.6px solid #222; border-radius: 6px; padding: 1.2mm 3mm; line-height: 1.35; }
.info div b { color: #000; font-weight: 800; }
.info .wide { grid-column: span 2; }
table { width: 100%; border-collapse: collapse; font-size: 13.5pt; }
th, td { border: 1px solid #333; padding: 0.4mm 1mm; text-align: center; line-height: 1.15; }
th { background: #d4d4d4; color: #000; font-weight: 800; }
th.sub { font-size: 11pt; font-weight: 700; background: #ececec; }
td.no { width: 7mm; color: #000; }
td.sn { text-align: left; font-weight: 700; padding-left: 2mm; }
td.fm { font-weight: 800; background: #f6f6f6; width: 14mm; }
.mtable tbody td { font-weight: 800; color: #000; }
.mtable tbody td:not(.sn):not(.sl):not(.no):not(.fm) { font-size: 14.5pt; }
.mtable tr.sec td, .mtable td.no { font-weight: 700; }
td.tot { font-weight: 800; background: #f0f0f0; }
/* ধারাবাহিক ও সামষ্টিক এন্ট্রি নম্বর: বোল্ড নয়, শুধু স্পষ্ট */
.mtable tbody td.mk:not(.sn):not(.sl):not(.no):not(.fm) { font-weight: normal; font-size: 16pt; color: #000; }
td.fail { background: #c2c2c2; color: #000; font-weight: 900; text-decoration: underline; }
td.ab span { font-size: 8.4pt; color: #000; border: 1px dashed #333; padding: 0 2px; border-radius: 3px; white-space: nowrap; font-weight: 700; }
tr.sec td { background: #e4e4e4; color: #000; font-weight: 800; text-align: left; padding-left: 2mm; font-size: 13pt; }
tr.totalrow td { background: #f0f0f0; font-weight: 800; }
tr.sumrow td { background: #fff; font-weight: 800; }
tr.sumrow td.sl { text-align: left; padding-left: 2mm; background: #f0f0f0; color: #000; }
.b-pass { background: #fff; color: #000; border: 1.5px solid #000; padding: 0 8px; border-radius: 10px; font-weight: 800; font-size: 11.5pt; }
.b-fail { background: #000; color: #fff; padding: 0 8px; border-radius: 10px; font-weight: 800; font-size: 11.5pt; }
.lvl { color: #000; font-weight: 800; }
.pct { color: #222; font-size: 10.5pt; }
.qtable td { font-size: 12.5pt; }
.qtable th { font-size: 12.5pt; }
.qtable td, .qtable th { padding: 0.25mm 1mm; }
.note { font-size: 9.4pt; color: #111; line-height: 1.35; margin-top: auto; }
.legend { display: flex; justify-content: space-between; gap: 2mm; font-size: 10.2pt; background: #fff; border: 1px dashed #333; border-radius: 6px; padding: 0.8mm 2mm; }
.legend b { color: #000; }
.comment { border: 1.4px solid #222; border-radius: 6px; padding: 1mm 2.5mm; font-size: 13pt; height: 9mm; display: flex; align-items: center; }
.comment b { color: #000; font-weight: 800; }
.sigs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10mm; padding: 0 4mm; margin-top: 2mm; }
.sig { text-align: center; font-size: 13pt; font-weight: 800; color: #000; }
.sig .ln { border-top: 1.4px solid #000; margin-bottom: 1mm; }

.ac-root { font-family: 'AcKalpurush','Kalpurush','Nikosh','Noto Sans Bengali',sans-serif; color: #000; }
.ac-root * { box-sizing: border-box; }
.hdr .t { min-width: 0; }
.frame > * { flex-shrink: 0; }
.mtable thead th[colspan] { font-size: 11.5pt; }
.qtable th { font-size: 11pt; }
.lvl { font-size: 11.5pt; }
.sigs { padding-top: 9mm; }
.hdr h1 { white-space: nowrap; font-size: calc(24pt * var(--ach,1)); }`;

function bnDigits(str) { return String(str).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]); }

function scopeAnnualCss(scope, important) {
  return ANNUAL_CARD_CSS.replace(/(\d*\.?\d+)pt/g, 'calc($1pt * var(--acs,1))').replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => {
    if (important) body = body.split(';').map(d => d.trim()).filter(Boolean).map(d => d + ' !important').join('; ');
    return sel.split(',').map(s => s.trim()).filter(Boolean).map(s => s.startsWith('.ac-root') ? `${scope} ${s}`.replace('.ac-root .ac-root', '.ac-root') : (s === '*' ? `${scope} *` : `${scope} ${s}`)).join(',') + '{' + body + '}';
  });
}

function buildAnnualCardHTML(studentId) {
  const student = data.students.find(s => s.id === studentId);
  const cls = parseInt(student.class);
  const compulsory = getCompulsorySubjects(cls);
  const coSubjects = getCoSubjects(cls);
  const contMax = cls <= 2 ? 50 : 30, summMax = cls <= 2 ? 50 : 70;
  const contTh = getContPassThreshold(cls), summTh = getSummPassThreshold(cls);
  const terms = ['1', '2', '3'];
  const termShort = { 1: 'প্রথম প্রান্তিক', 2: 'দ্বিতীয় প্রান্তিক', 3: 'চূড়ান্ত মূল্যায়ন' };

  const markCell = (m, key, th) => {
    if (!m) return '<td class="mk">—</td>';
    const abs = isAbsentMark(m[key], m[key + 'Absent']);
    if (abs) return '<td class="ab mk"><span>অনুপস্থিত</span></td>';
    const v = numericMark(m[key], m[key + 'Absent']);
    if (v == null) return '<td class="mk">—</td>';
    return th != null && v < th ? `<td class="fail mk">${v}</td>` : `<td class="mk">${v}</td>`;
  };
  const totCell = (m) => {
    if (!m) return '<td class="tot">—</td>';
    const c = numericMark(m.continuous, m.continuousAbsent), s = numericMark(m.summative, m.summativeAbsent);
    if (c == null && s == null) return '<td class="tot">—</td>';
    return `<td class="tot">${((c || 0) + (s || 0)).toFixed(1).replace(/\.0$/, '')}</td>`;
  };

  const rowsFor = (subs, withTh, fm) => subs.map((sub, i) => {
    const cells = terms.map(t => {
      const m = (data.results[`${studentId}_${t}`] || {})[sub.id];
      return markCell(m, 'continuous', withTh ? contTh : null) + markCell(m, 'summative', withTh ? summTh : null) + totCell(m);
    }).join('');
    return `<tr><td class="no">${i + 1}</td><td class="sn">${sub.name}</td><td class="fm">${fm}</td>${cells}</tr>`;
  }).join('');

  // প্রান্তিকভিত্তিক সারাংশ
  const sums = terms.map(t => {
    const st = getStudentCompulsoryStats(studentId, t, cls);
    const isFinal = t === '3';
    const fc = isFinal ? getStudentFinalCombinedAvg(studentId, cls) : null;
    const avg = isFinal ? (fc.hasAny ? fc.avg : null) : st.avg;
    const pos = getClassPosition(studentId, cls, t);
    return { st, avg, level: getAchievementLevel(avg), pos };
  });
  const sumRow = (label, fn) => `<tr class="sumrow"><td colspan="3" class="sl">${label}</td>${sums.map(s => `<td colspan="3">${fn(s)}</td>`).join('')}</tr>`;

  // গুণাবলী
  const qdata = terms.map(t => (data.results[`${studentId}_${t}`] || {}).qualities || {});
  const attOf = (t, q) => {
    const wd = data.termWorkingDays[t] != null ? data.termWorkingDays[t] : q.workingDays;
    if (wd == null && q.presentDays == null) return '—';
    const pct = wd > 0 && q.presentDays != null ? ((q.presentDays / wd) * 100).toFixed(1) + '%' : '—';
    return `<b>${q.presentDays != null ? q.presentDays : '—'}</b> / ${wd != null ? wd : '—'} <span class="pct">(${pct})</span>`;
  };
  const qLetters = ['খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ'];
  const qRows = `<tr><td class="no">ক</td><td class="sn">উপস্থিতি (উপস্থিত / মোট কার্যদিবস)</td>${terms.map((t, i) => `<td>${attOf(t, qdata[i])}</td>`).join('')}</tr>` +
    QUALITY_FIELDS.map((f, k) => `<tr><td class="no">${qLetters[k]}</td><td class="sn">${f.label.replace(/^[ক-হ]\.\s*/, '')}</td>${qdata.map(q => `<td>${q[f.id] || '—'}</td>`).join('')}</tr>`).join('') +
    `<tr><td class="no">জ</td><td class="sn">বিশেষ পারদর্শিতা</td>${qdata.map(q => `<td>${q.specialSkill || '—'}</td>`).join('')}</tr>`;

  const badge = (st) => st.isPass === null ? '—' : (st.isPass ? '<span class="b-pass">কৃতকার্য</span>' : '<span class="b-fail">অকৃতকার্য</span>');

  const __html = `
<div class="sheet ac-sheet"><div class="frame">
  <div class="hdr"><img src="dpe-logo.png" alt=""><div class="t"><h1>${schoolInfo.name}</h1><p>${schoolInfo.address}</p><p><b>শিক্ষাবর্ষ: ${schoolInfo.year}</b></p></div></div>
  <div class="banner">শিক্ষার্থী অগ্রগতি প্রতিবেদন <small>(প্রথম, দ্বিতীয় ও চূড়ান্ত মূল্যায়ন)</small></div>
  <div class="info">
    <div class="wide"><b>নাম:</b> ${student.name}</div><div><b>শ্রেণি:</b> ${CLASS_NAMES[student.class]}</div><div><b>রোল নং:</b> ${student.roll}</div>
    <div class="wide"><b>পিতার নাম:</b> ${student.father || '—'}</div><div class="wide"><b>মাতার নাম:</b> ${student.mother || '—'}</div>
  </div>

  <table class="mtable">
    <thead>
      <tr><th rowspan="2" style="width:7mm">ক্রম</th><th rowspan="2" style="min-width:34mm">বিষয়</th><th rowspan="2" style="width:14mm">পূর্ণমান</th>
        ${terms.map(t => `<th colspan="3" class="t${t}">${termShort[t]}</th>`).join('')}</tr>
      <tr>${terms.map(t => `<th class="sub t${t}">ধারা.<br>(${contMax})</th><th class="sub t${t}">সামষ্টিক<br>(${summMax})</th><th class="sub t${t}">মোট<br>(১০০)</th>`).join('')}</tr>
    </thead>
    <tbody>
      <tr class="sec"><td colspan="12">আবশ্যিক বিষয়</td></tr>
      ${rowsFor(compulsory, true, 100)}
      <tr class="totalrow"><td colspan="2" style="text-align:left;padding-left:2mm">সর্বমোট (আবশ্যিক)</td><td class="fm">${compulsory.length * 100}</td>${sums.map(s => `<td colspan="3">${s.st.total != null ? s.st.total.toFixed(1) : '—'}</td>`).join('')}</tr>
      ${sumRow('গড় নম্বর (আবশ্যিক)', s => s.avg != null ? s.avg.toFixed(1) : '—')}
      ${sumRow('অর্জিত মাত্রা', s => `<span class="lvl">${s.level}</span>`)}
      ${sumRow('শ্রেণিতে অবস্থান', s => s.pos.position !== '—' ? `${s.pos.position} / ${s.pos.totalStudents}` : '—')}
      ${sumRow('ফলাফল', s => badge(s.st))}
      <tr class="sec"><td colspan="12">সহ-পাঠক্রমিক বিষয়</td></tr>
      ${rowsFor(coSubjects, false, 50)}
    </tbody>
  </table>

  <table class="qtable">
    <thead><tr><th style="width:7mm">ক্রম</th><th style="min-width:34mm">ব্যক্তিগত ও সামাজিক গুণাবলী</th>${terms.map(t => `<th class="t${t}" style="width:36mm">${termShort[t]}</th>`).join('')}</tr></thead>
    <tbody>${qRows}</tbody>
  </table>

  <div class="legend"><span><b>৮০–১০০%</b> অতি উত্তম</span><span><b>৬০–৭৯%</b> উত্তম</span><span><b>৪০–৫৯%</b> সন্তোষজনক</span><span><b>৪০% এর নিচে</b> অগ্রগতি প্রয়োজন</span></div>

  <div class="comment"><b>শিক্ষকের মন্তব্য:</b></div>

  <div class="sigs">
    <div class="sig"><div class="ln"></div>শ্রেণি শিক্ষকের স্বাক্ষর</div>
    <div class="sig"><div class="ln"></div>অভিভাবকের স্বাক্ষর</div>
    <div class="sig"><div class="ln"></div>প্রধান শিক্ষকের স্বাক্ষর</div>
  </div>
  <div class="note"><b>বিঃদ্রঃ</b> গড় নম্বর, মাত্রা ও অবস্থান শুধুমাত্র আবশ্যিক বিষয়ের ভিত্তিতে। আবশ্যিক বিষয়ে ধারাবাহিক ${contTh} এর অথবা সামষ্টিক ${summTh} এর কম হলে সেই বিষয়ে অকৃতকার্য (গাঢ় ধূসর ঘর)।</div>
</div></div>`;
  return __html.replace(/>([^<>]+)</g, (m, t) => '>' + bnDigits(t) + '<');
}

// ডিভাইসের ফন্ট ভিন্ন হলেও যেন সব তথ্য এক A4 পাতায় থাকে এবং স্কুলের নাম এক লাইনে আসে
function fitAnnualSheet(sheet) {
  const fr = sheet.querySelector('.frame'), h1 = sheet.querySelector('.hdr h1');
  if (!fr) return;
  sheet.style.setProperty('--ach', 1); sheet.style.setProperty('--acs', 1);
  let a = 1;
  while (h1 && h1.scrollWidth > h1.clientWidth + 1 && a > 0.5) { a -= 0.02; sheet.style.setProperty('--ach', a.toFixed(2)); }
  let s = 1;
  const note = sheet.querySelector('.note');
  const prev = note ? note.previousElementSibling : null;
  const tooTall = () => fr.scrollHeight > fr.clientHeight + 1 || (note && prev && note.getBoundingClientRect().top - prev.getBoundingClientRect().bottom < 16);
  while (tooTall() && s > 0.5) { s -= 0.02; sheet.style.setProperty('--acs', s.toFixed(2)); }
}

function buildFittedAnnualPages(studentIds) {
  ensureAnnualScreenStyle();
  const m = document.createElement('div');
  m.className = 'ac-root';
  m.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;';
  m.innerHTML = studentIds.map(id => buildAnnualCardHTML(id)).join('');
  document.body.appendChild(m);
  m.querySelectorAll('.ac-sheet').forEach(fitAnnualSheet);
  const html = m.innerHTML;
  m.remove();
  return html;
}

function ensureAnnualScreenStyle() {
  if (document.getElementById('annualScreenStyle')) return;
  const st = document.createElement('style');
  st.id = 'annualScreenStyle';
  st.textContent = '@media screen {' + scopeAnnualCss('.ac-root') + '}';
  document.head.appendChild(st);
}

function onAnnualClassChange() {
  const cls = document.getElementById('anClass').value;
  const select = document.getElementById('anStudent');
  select.innerHTML = '<option value="">শিক্ষার্থী নির্বাচন করুন</option>';
  if (cls) {
    data.students.filter(s => s.class == cls).sort((a, b) => a.roll - b.roll).forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.roll} - ${s.name}${s.status === 'inactive' ? ' (নিষ্ক্রিয়)' : ''}`;
      select.appendChild(opt);
    });
  }
  renderAnnualPreview();
}

function whenAnnualFontReady() {
  try { return document.fonts && document.fonts.load ? Promise.race([document.fonts.load('14px AcKalpurush', 'অআক০১২'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve(); } catch (e) { return Promise.resolve(); }
}

function renderAnnualPreview() {
  const cls = document.getElementById('anClass').value;
  const sid = document.getElementById('anStudent').value;
  const box = document.getElementById('annualContainer');
  const b1 = document.getElementById('printAnnualOneBtn');
  const b2 = document.getElementById('printAnnualClassBtn');
  const count = cls ? data.students.filter(s => s.class == cls && isActiveStudent(s)).length : 0;
  if (b1) b1.disabled = !sid;
  if (b2) b2.disabled = !cls || count === 0;
  if (!sid) {
    box.innerHTML = `<div class="empty-state"><div class="empty-icon">📑</div><p>${cls ? `${CLASS_NAMES[cls]} — সক্রিয় শিক্ষার্থী: <strong>${count}</strong> জন<br><small>একজনের প্রতিবেদন দেখতে শিক্ষার্থী নির্বাচন করুন, অথবা পুরো শ্রেণির জন্য একসাথে প্রিন্ট করুন</small>` : 'প্রতিবেদন দেখতে শ্রেণি ও শিক্ষার্থী নির্বাচন করুন<br><small>প্রথম, দ্বিতীয় ও চূড়ান্ত — তিন মূল্যায়নের ফলাফল একই A4 পাতায়</small>'}</p></div>`;
    return;
  }
  ensureAnnualScreenStyle();
  box.innerHTML = `<div class="ac-scale-wrap" id="acScaleWrap"><div class="ac-root" id="acScaleInner">${buildAnnualCardHTML(sid)}</div></div>`;
  document.querySelectorAll('#acScaleInner .ac-sheet').forEach(fitAnnualSheet);
  fitAnnualPreview();
  whenAnnualFontReady().then(() => {
    document.querySelectorAll('#acScaleInner .ac-sheet').forEach(fitAnnualSheet);
    fitAnnualPreview();
  });
}

function fitAnnualPreview() {
  const wrap = document.getElementById('acScaleWrap');
  const inner = document.getElementById('acScaleInner');
  if (!wrap || !inner) return;
  const w = 794, h = 1122;
  const avail = wrap.parentElement.clientWidth - 4;
  const sc = Math.min(1, avail / w);
  inner.style.width = w + 'px';
  inner.style.transformOrigin = 'top left';
  inner.style.transform = `scale(${sc})`;
  wrap.style.width = (w * sc) + 'px';
  wrap.style.height = (h * sc) + 'px';
}
window.addEventListener('resize', fitAnnualPreview);

async function printAnnualCards(studentIds) {
  if (!studentIds.length) return;
  await whenAnnualFontReady();
  const pages = buildFittedAnnualPages(studentIds);
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `<div class="ac-root ac-print">${pages}</div>`;
  let style = document.getElementById('tempPrintStyle');
  if (style) style.remove();
  style = document.createElement('style');
  style.id = 'tempPrintStyle';
  style.textContent = `
    @page { size: A4 portrait; margin: 0; }
    html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
    body > *:not(#printArea) { display: none !important; }
    #printArea { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
    .ac-print .ac-sheet { page-break-after: always; break-after: page; }
    .ac-print .ac-sheet:last-child { page-break-after: auto; break-after: auto; }
    ${scopeAnnualCss('#printArea .ac-root', true)}
  `;
  document.head.appendChild(style);
  window.print();
  setTimeout(() => {
    document.getElementById('tempPrintStyle')?.remove();
    printArea.innerHTML = '';
  }, 800);
}

function printAnnualOne() {
  const sid = document.getElementById('anStudent').value;
  if (!sid) { showToast('শিক্ষার্থী নির্বাচন করুন', 'warning'); return; }
  printAnnualCards([sid]);
}

function printAnnualClass() {
  const cls = document.getElementById('anClass').value;
  if (!cls) { showToast('শ্রেণি নির্বাচন করুন', 'warning'); return; }
  const ids = data.students.filter(s => s.class == cls && isActiveStudent(s)).sort((a, b) => a.roll - b.roll).map(s => s.id);
  if (!ids.length) { showToast('এই শ্রেণিতে কোনো সক্রিয় শিক্ষার্থী নেই', 'warning'); return; }
  printAnnualCards(ids);
}

// ========== ৫ম শ্রেণির প্রত্যয়নপত্র (A4 ল্যান্ডস্কেপ, প্রত্যেকের জন্য অটো) ==========
// প্রত্যয়নপত্রের বর্ডারের জ্যামিতিক নকশা (SVG, মিমি এককে)
function certBorderSVG() {
  const W = 297, H = 209.8, GOLD = '#e8c872', CREAM = '#f3e7b8', DK = '#5b3409';
  let p = '';
  const dia = (cx, cy, r, f) => `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" fill="${f}"/>`;
  // বাইরের ৬ মিমি ফ্রেম: সোনালি রম্বস + ছোট বিন্দু
  const step = 6;
  for (let x = 3; x < W; x += step) { p += dia(x, 3, 2.3, GOLD) + dia(x, H - 3, 2.3, GOLD); p += `<circle cx="${x + 3}" cy="3" r=".6" fill="${CREAM}"/><circle cx="${x + 3}" cy="${H - 3}" r=".6" fill="${CREAM}"/>`; }
  for (let y = 9; y < H - 3; y += step) { p += dia(3, y, 2.3, GOLD) + dia(W - 3, y, 2.3, GOLD); p += `<circle cx="3" cy="${y + 3}" r=".6" fill="${CREAM}"/><circle cx="${W - 3}" cy="${y + 3}" r=".6" fill="${CREAM}"/>`; }
  // মাঝের ৩.৫ মিমি ব্যান্ড: ত্রিভুজের করাত-নকশা (ভেতরের দিকে মুখ)
  const t = 3.5, a = 6, b = 9.5;
  for (let x = 17; x < W - 17 - 1; x += 5) {
    const x2 = Math.min(x + 5, W - 17);
    p += `<path d="M${x} ${a}L${(x + x2) / 2} ${b}L${x2} ${a}Z" fill="${CREAM}"/><path d="M${x} ${H - a}L${(x + x2) / 2} ${H - b}L${x2} ${H - a}Z" fill="${CREAM}"/>`;
  }
  for (let y = 17; y < H - 17 - 1; y += 5) {
    const y2 = Math.min(y + 5, H - 17);
    p += `<path d="M${a} ${y}L${b} ${(y + y2) / 2}L${a} ${y2}Z" fill="${CREAM}"/><path d="M${W - a} ${y}L${W - b} ${(y + y2) / 2}L${W - a} ${y2}Z" fill="${CREAM}"/>`;
  }
  // কোণায় ৮-কোণা তারা
  const star = (cx, cy) => {
    let pts = [];
    for (let i = 0; i < 16; i++) { const r = i % 2 ? 2.6 : 5.2, ang = Math.PI * i / 8 - Math.PI / 2; pts.push((cx + r * Math.cos(ang)).toFixed(2) + ',' + (cy + r * Math.sin(ang)).toFixed(2)); }
    return `<polygon points="${pts.join(' ')}" fill="${GOLD}" stroke="${DK}" stroke-width=".25"/><circle cx="${cx}" cy="${cy}" r="1.3" fill="${DK}"/>`;
  };
  p += star(11.5, 11.5) + star(W - 11.5, 11.5) + star(11.5, H - 11.5) + star(W - 11.5, H - 11.5);
  return `<svg class="ct-geo" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`;
}

const CERT_CSS = `
.ct-root { font-family: 'AcKalpurush','Kalpurush','Nikosh','Noto Sans Bengali',sans-serif; color: #000; }
.ct-root * { box-sizing: border-box; }
.ct-sheet { width: 297mm; height: 209.8mm; background: #7a4a12; padding: 6mm; position: relative; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.ct-band { width: 100%; height: 100%; background: #7f7f1d; padding: 3.5mm; position: relative; }
.ct-inner { width: 100%; height: 100%; background: #f8f8f3; position: relative; padding: 4mm 12mm 4mm; display: flex; flex-direction: column; overflow: hidden; }
.ct-wt { position: absolute; left: 0; right: 0; top: 0; bottom: 0; overflow: hidden; color: rgba(0,0,0,0.065); font-weight: bold; font-size: 13pt; line-height: 1; white-space: nowrap; pointer-events: none; display: flex; flex-direction: column; justify-content: space-between; padding: 1mm 0; }
.ct-wt div { text-align: center; }
.ct-wm { position: absolute; left: 50%; top: 52%; width: 92mm; height: 92mm; transform: translate(-50%, -50%); opacity: 0.09; object-fit: contain; }
.ct-geo { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }
.ct-cn { position: absolute; width: 11mm; height: 11mm; border: 1.2mm double #d9c27a; background: #7a4a12; z-index: 2; }
.ct-cn.a { left: 0; top: 0; } .ct-cn.b { right: 0; top: 0; } .ct-cn.c { left: 0; bottom: 0; } .ct-cn.d { right: 0; bottom: 0; }
.ct-top { position: relative; display: flex; justify-content: space-between; align-items: flex-start; }
.ct-serial { font-size: 12pt; font-weight: bold; padding-top: 14mm; width: 70mm; }
.ct-head { text-align: center; flex: 1; line-height: 1.3; }
.ct-head img.lg { height: 19mm; width: auto; display: block; margin: 0 auto 0.5mm; }
.ct-head .g1 { font-size: 13pt; font-weight: bold; }
.ct-head .g2 { font-size: 12pt; font-weight: bold; }
.ct-head .g3 { font-size: 13.5pt; font-weight: bold; }
.ct-school { position: relative; text-align: center; line-height: 1.3; margin-top: -1mm; }
.ct-school .sn { font-size: 28pt; font-weight: bold; line-height: 1.25; white-space: nowrap; }
.ct-school .ad { font-size: 11.5pt; font-weight: bold; }
.ct-scale { width: 70mm; border-collapse: collapse; font-size: 8.5pt; background: #fff; }
.ct-scale th, .ct-scale td { border: 0.3mm solid #000; padding: 0.7mm 1mm; text-align: center; }
.ct-scale th { font-weight: bold; }
.ct-ttl { position: relative; display: flex; align-items: flex-end; justify-content: center; margin-top: 1mm; }
.ct-banner { position: relative; width: 98mm; height: 14.5mm; display: flex; align-items: center; justify-content: center; }
.ct-banner svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
.ct-ttl h2 { position: relative; margin: 0; font-size: 27pt; font-weight: bold; color: #fff !important; -webkit-text-fill-color: #fff; line-height: 1.1; padding: 0; text-shadow: none; }
.ct-ttl .dt { position: absolute; right: 0; bottom: 1mm; font-size: 12pt; font-weight: bold; }
.ct-body { position: relative; font-size: 16.5pt; line-height: 2.0; text-align: justify; margin-top: 3mm; flex: 1; }
.ct-body p { margin: 0 0 1.5mm; }
.ct-body .ind { text-indent: 14mm; }
.ct-v { display: inline-block; font-weight: bold; border-bottom: 0.5mm dotted #000; padding: 0; line-height: 1.25; text-align: center; text-indent: 0; vertical-align: baseline; }
.ct-v.e { color: transparent; }
.ct-v.w1 { min-width: 24mm; } .ct-v.w2 { min-width: 38mm; } .ct-v.w3 { min-width: 60mm; }
.ct-sig { position: relative; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12.5pt; font-weight: bold; padding-top: 6mm; }
.ct-foot { position: relative; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12pt; font-weight: bold; margin-top: 2mm; }
`;

function certGradeOf(avg) {
  if (avg == null || isNaN(avg)) return '';
  if (avg >= 80) return 'A';
  if (avg >= 60) return 'B';
  if (avg >= 40) return 'C';
  return 'D';
}

let certOpts = { date: '', serial: '' };
try { certOpts = Object.assign(certOpts, JSON.parse(localStorage.getItem('irmps_cert_opts') || '{}')); } catch (e) {}

function certDateText(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

// সিরিয়ালের শেষের সংখ্যা ক্রমানুসারে বাড়ে (যেমন ২০২৬/০০১ → ২০২৬/০০২)
function certSerialFor(index) {
  const raw = String(certOpts.serial || '').trim();
  if (!raw) return '';
  const en = raw.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  const m = /^(.*?)(\d+)(\D*)$/.exec(en);
  if (!m) return raw;
  const next = String(parseInt(m[2], 10) + index).padStart(m[2].length, '0');
  return m[1] + next + m[3];
}

function buildCertHTML(studentId) {
  const s = data.students.find(x => x.id === studentId);
  if (!s) return '';
  const idx = Math.max(0, certStudents().findIndex(x => x.id === studentId));
  const serialTxt = certSerialFor(idx), dateTxt = certDateText(certOpts.date);
  const si = schoolInfo || {};
  const fa = getStudentFinalCombinedAvg(studentId, 5);
  const st3 = getStudentCompulsoryStats(studentId, '3', 5);
  const passed = st3.isPass === true && fa.avg != null;
  const grade = passed ? certGradeOf(fa.avg) : '';
  const level = passed ? getAchievementLevel(fa.avg) : '';
  const v = (val, w) => val ? `<span class="ct-v ${w}">${val}</span>` : `<span class="ct-v e ${w}">.</span>`;
  const sheetHtml = `
  <div class="ct-sheet">${certBorderSVG()}
    <div class="ct-band"><span class="ct-cn a"></span><span class="ct-cn b"></span><span class="ct-cn c"></span><span class="ct-cn d"></span><div class="ct-inner">
      <div class="ct-wt">${Array(22).fill('<div>' + Array(9).fill('প্রাথমিক শিক্ষা অধিদপ্তর').join(' ') + '</div>').join('')}</div>
      <img class="ct-wm" src="dpe-logo.png" alt="" />
      <div class="ct-top">
        <div class="ct-serial">সিরিয়াল নং ${serialTxt ? `<span class="ct-v w2">${serialTxt}</span>` : '.....................'}</div>
        <div class="ct-head">
          <img class="lg" src="bd-emblem.png" alt="" />
          <div class="g1">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</div>
          <div class="g2">প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়</div>
          <div class="g3">প্রাথমিক শিক্ষা অধিদপ্তর</div>
        </div>
        <table class="ct-scale"><tr><th>নম্বর</th><th>গ্রেড</th><th>শিখনের অর্জিত মাত্রা</th></tr>
          <tr><td>৮০% - ১০০%</td><td>A</td><td>অতি উত্তম</td></tr>
          <tr><td>৬০% - ৭৯%</td><td>B</td><td>উত্তম</td></tr>
          <tr><td>৪০% - ৫৯%</td><td>C</td><td>সন্তোষজনক</td></tr>
          <tr><td>৪০% এর কম</td><td>D</td><td>অগ্রগতি প্রয়োজন</td></tr></table>
      </div>
      <div class="ct-school">
        <div class="sn">${si.name || ''}</div>
        <div class="ad">${si.address || ''}</div>
          ${si.emis ? `<div class="ad">ইএমআইএস কোডঃ ${si.emis}</div>` : ''}
          ${si.established ? `<div class="ad">বিদ্যালয় প্রতিষ্ঠার সনঃ ${si.established} ইং</div>` : ''}
      </div>
      <div class="ct-ttl"><div class="ct-banner"><svg viewBox="0 0 980 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><polygon points="70,70 128,6 852,6 910,70 852,134 128,134" fill="#173b8f" stroke="#d9a82b" stroke-width="6" stroke-linejoin="round"/><polygon points="76,70 132,12 848,12 904,70" fill="#ffffff" opacity="0.07"/><polygon points="94,70 138,21 842,21 886,70 842,119 138,119" fill="none" stroke="#f0cf72" stroke-width="2.5" stroke-linejoin="round"/><polygon points="2,70 24,46 46,70 24,94" fill="#173b8f" stroke="#d9a82b" stroke-width="3.5"/><polygon points="978,70 956,46 934,70 956,94" fill="#173b8f" stroke="#d9a82b" stroke-width="3.5"/><polygon points="40,70 52,57 64,70 52,83" fill="#d9a82b"/><polygon points="940,70 928,57 916,70 928,83" fill="#d9a82b"/></svg><h2>প্রত্যয়নপত্র</h2></div><div class="dt">তারিখঃ ${dateTxt ? `<span class="ct-v w2">${dateTxt}</span>` : '...........................'} খ্রীঃ</div></div>
      <div class="ct-body">
        <p class="ind">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, ${v(s.name, 'w3')}, পিতাঃ ${v(s.father, 'w3')}, মাতাঃ ${v(s.mother, 'w3')}, গ্রামঃ ${v(s.village, 'w2')}, ডাকঘরঃ ${v(s.postOffice, 'w2')}, উপজেলাঃ ${v(s.upazila, 'w2')}, জেলাঃ ${v(s.district, 'w2')}। সে অত্র বিদ্যালয় থেকে ${v(si.year, 'w1')} ইং শিক্ষাবর্ষে ৫ম শ্রেণিতে অধ্যয়ন শেষে তৃতীয় প্রান্তিক মূল্যায়নে অংশগ্রহণ করে ${v(grade, 'w1')} গ্রেডে উত্তীর্ণ হয়েছে। তার শিখনের অর্জিত মাত্রা ${v(level, 'w2')}।</p>
        <p>তার শ্রেণি রোল নং ${v(s.roll, 'w1')}। জন্ম নিবন্ধন সনদ অনুযায়ী তার জন্ম তারিখ ${v(s.dob, 'w2')} খ্রীঃ।</p>
        <p>আমি তার সর্বাঙ্গীন সাফল্য কামনা করি।</p>
      </div>
      <div class="ct-sig"><div>শ্রেণি শিক্ষকের স্বাক্ষর</div><div>(স্বাক্ষর ও সীল)</div></div>
      <div class="ct-foot"><div>তারিখঃ ${dateTxt ? `<span class="ct-v w2">${dateTxt}</span>` : '............................'} খ্রীঃ</div><div></div></div>
    </div></div>
  </div>`;
  return sheetHtml.replace(/>([^<>]+)</g, (m, t) => '>' + bnDigits(t) + '<');
}

function scopeCertCss(scope, important) {
  return CERT_CSS.replace(/(\d*\.?\d+)pt/g, 'calc($1pt * var(--cts,1))').replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => {
    if (important) body = body.split(';').map(d => d.trim()).filter(Boolean).map(d => d + ' !important').join('; ');
    return sel.split(',').map(x => x.trim()).filter(Boolean).map(x => `${scope} ${x}`.replace('.ct-root .ct-root', '.ct-root')).join(',') + '{' + body + '}';
  });
}

function ensureCertScreenStyle() {
  if (document.getElementById('certScreenStyle')) return;
  const st = document.createElement('style');
  st.id = 'certScreenStyle';
  st.textContent = '@media screen {' + scopeCertCss('.ct-root') + '}';
  document.head.appendChild(st);
}

function fitCertSheet(sheet) {
  const inner = sheet.querySelector('.ct-inner');
  if (!inner) return;
  sheet.style.setProperty('--cts', 1);
  let s = 1;
  while (inner.scrollHeight > inner.clientHeight + 1 && s > 0.5) { s -= 0.02; sheet.style.setProperty('--cts', s.toFixed(2)); }
}

function buildFittedCertPages(ids) {
  ensureCertScreenStyle();
  const m = document.createElement('div');
  m.className = 'ct-root';
  m.style.cssText = 'position:fixed;left:-10000px;top:0;width:297mm;';
  m.innerHTML = ids.map(id => buildCertHTML(id)).join('');
  document.body.appendChild(m);
  m.querySelectorAll('.ct-sheet').forEach(fitCertSheet);
  const html = m.innerHTML;
  m.remove();
  return html;
}

function certStudents() {
  return data.students.filter(s => s.class === 5 && isActiveStudent(s)).sort((a, b) => a.roll - b.roll);
}

function onCertOptChange() {
  certOpts.date = document.getElementById('ctDate').value;
  certOpts.serial = document.getElementById('ctSerial').value.trim();
  try { localStorage.setItem('irmps_cert_opts', JSON.stringify(certOpts)); } catch (e) {}
  renderCertPreview();
}

function setCertToday() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  document.getElementById('ctDate').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  onCertOptChange();
}

function onCertPageOpen() {
  document.getElementById('ctDate').value = certOpts.date || '';
  document.getElementById('ctSerial').value = certOpts.serial || '';
  const select = document.getElementById('ctStudent');
  const keep = select.value;
  select.innerHTML = '<option value="">শিক্ষার্থী নির্বাচন করুন</option>';
  certStudents().forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.roll} - ${s.name}`;
    select.appendChild(opt);
  });
  if (keep && [...select.options].some(o => o.value === keep)) select.value = keep;
  renderCertPreview();
}

function renderCertPreview() {
  const sid = document.getElementById('ctStudent').value;
  const box = document.getElementById('certContainer');
  const count = certStudents().length;
  document.getElementById('printCertOneBtn').disabled = !sid;
  document.getElementById('printCertAllBtn').disabled = count === 0;
  if (!sid) {
    box.innerHTML = `<div class="empty-state"><div class="empty-icon">🎓</div><p>৫ম শ্রেণির সক্রিয় শিক্ষার্থী: <strong>${bnDigits(count)}</strong> জন<br><small>একজনের প্রত্যয়নপত্র দেখতে শিক্ষার্থী নির্বাচন করুন, অথবা সবার জন্য একসাথে PDF করুন</small></p></div>`;
    return;
  }
  ensureCertScreenStyle();
  box.innerHTML = `<div class="ac-scale-wrap" id="ctScaleWrap"><div class="ct-root" id="ctScaleInner">${buildCertHTML(sid)}</div></div>`;
  const fit = () => document.querySelectorAll('#ctScaleInner .ct-sheet').forEach(fitCertSheet);
  fit(); fitCertPreview();
  whenAnnualFontReady().then(() => { fit(); fitCertPreview(); });
}

function fitCertPreview() {
  const wrap = document.getElementById('ctScaleWrap'), inner = document.getElementById('ctScaleInner');
  if (!wrap || !inner) return;
  const w = 1123, h = 793;
  const sc = Math.min(1, (wrap.parentElement.clientWidth - 4) / w);
  inner.style.width = w + 'px';
  inner.style.transformOrigin = 'top left';
  inner.style.transform = `scale(${sc})`;
  wrap.style.width = (w * sc) + 'px';
  wrap.style.height = (h * sc) + 'px';
}
window.addEventListener('resize', fitCertPreview);

async function printCertCards(ids) {
  if (!ids.length) return;
  await whenAnnualFontReady();
  const pages = buildFittedCertPages(ids);
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `<div class="ct-root ct-print">${pages}</div>`;
  let style = document.getElementById('tempPrintStyle');
  if (style) style.remove();
  style = document.createElement('style');
  style.id = 'tempPrintStyle';
  style.textContent = `
    @page { size: A4 landscape; margin: 0; }
    html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #7a4a12 !important; }
    body > *:not(#printArea) { display: none !important; }
    #printArea { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
    #printArea .ct-root { font-family: 'AcKalpurush','Kalpurush','Nikosh','Noto Sans Bengali',sans-serif !important; color: #000 !important; }
    #printArea .ct-root * { box-sizing: border-box !important; }
    #printArea .ct-root .ct-banner h2 { color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; text-shadow: none !important; }
    .ct-print .ct-sheet { page-break-after: always; break-after: page; }
    .ct-print .ct-sheet:last-child { page-break-after: auto; break-after: auto; }
    ${scopeCertCss('#printArea .ct-root', true)}
  `;
  document.head.appendChild(style);
  await Promise.all([...printArea.querySelectorAll('img')].map(i => (i.decode ? i.decode().catch(() => {}) : null)));
  window.print();
  setTimeout(() => {
    document.getElementById('tempPrintStyle')?.remove();
    printArea.innerHTML = '';
  }, 800);
}

function printCertOne() {
  const sid = document.getElementById('ctStudent').value;
  if (!sid) { showToast('শিক্ষার্থী নির্বাচন করুন', 'warning'); return; }
  printCertCards([sid]);
}

function printCertAll() {
  const ids = certStudents().map(s => s.id);
  if (!ids.length) { showToast('৫ম শ্রেণিতে কোনো সক্রিয় শিক্ষার্থী নেই', 'warning'); return; }
  printCertCards(ids);
}

function closePreview() {
  const modal = document.getElementById('previewModal');if (modal) modal.classList.add('hidden');
  const body = document.getElementById('previewBody');
  if (body) body.innerHTML = '';
}

function previewMarksheet() {
  const content = document.getElementById('printableMarksheet');
  if (!content) {
    showToast('আগে মার্কশিট তৈরি করুন', 'warning');
    return;
  }
  const modal = document.getElementById('previewModal');
  const body = document.getElementById('previewBody');
  const title = document.getElementById('previewTitle');
  if (!modal || !body) return;
  title.textContent = 'মার্কশিট প্রিভিউ';
  body.innerHTML = content.outerHTML;
  modal.classList.remove('hidden');
  document.getElementById('previewPrintBtn').onclick = () => {
    closePreview();
    setTimeout(() => printMarksheet(), 200);
  };
}

function previewClassReport() {
  const cls = document.getElementById('reportClass').value;
  const term = document.getElementById('reportTerm').value;
  if (!cls) {
    showToast('\u09b6\u09cd\u09b0\u09c7\u09a3\u09bf \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8 \u0995\u09b0\u09c1\u09a8', 'warning');
    return;
  }
  // Build same content as printClassPDF but show in modal
  const compulsory = getCompulsorySubjects(parseInt(cls));
  const coSubjects = getCoSubjects(parseInt(cls));
  const students = data.students
    .filter(s => s.class == cls && isActiveStudent(s))
    .sort((a, b) => a.roll - b.roll);
  if (students.length === 0) {
    showToast('\u098f\u0987 \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09a4\u09c7 \u0995\u09cb\u09a8\u09cb \u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0 \u09a8\u09c7\u0987', 'warning');
    return;
  }
  const contThreshold = getContPassThreshold(cls);
  const summThreshold = getSummPassThreshold(cls);
  const scored = students.map(s => {
    const v = getStudentRankValue(s.id, term, cls);
    return { id: s.id, total: v != null ? v : -1 };
  }).filter(x => x.total >= 0).sort((a, b) => b.total - a.total);
  const rankMap = {};
  let rank = 1;
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].total < scored[i - 1].total) rank = i + 1;
    rankMap[scored[i].id] = rank;
  }
  const headerColsComp = compulsory.map(s => `<th colspan="2">${s.name}</th>`).join('');
  const headerColsCo = coSubjects.map(s => `<th rowspan="2" class="co-col">${s.name}</th>`).join('');
  const subSub = compulsory.map(() => `<th>\u09a7\u09be\u09b0\u09be</th><th>\u09b8\u09be\u09ae</th>`).join('');
  const bodyRows = students.map(s => {
    const res = data.results[`${s.id}_${term}`] || {};
    const stats = getStudentCompulsoryStats(s.id, term, cls);
    const compCells = compulsory.map(sub => {
      const m = res[sub.id] || {};
      const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
      const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
      const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
      const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
      const contFail = cont != null && cont < contThreshold;
      const summFail = summ != null && summ < summThreshold;
      const contCell = contAbs
        ? `<td class="absent-mark">অনুপস্থিত</td>`
        : (contFail ? `<td class="fail-mark">${cont}</td>` : `<td>${cont != null ? cont : '\u2014'}</td>`);
      const summCell = summAbs
        ? `<td class="absent-mark">অনুপস্থিত</td>`
        : (summFail ? `<td class="fail-mark">${summ}</td>` : `<td>${summ != null ? summ : '\u2014'}</td>`);
      return `${contCell}${summCell}`;
    }).join('');
    const coCells = coSubjects.map(sub => {
      const m = res[sub.id] || {};
      return `<td class="co-col">${getCoMarkDisplay(m)}</td>`;
    }).join('');
    const avgDisplay = String(term) === '3' ? getStudentFinalCombinedAvg(s.id, cls).avg : stats.avg;
    const pos = rankMap[s.id] != null ? rankMap[s.id] : '\u2014';
    const resultText = stats.isPass === null ? '\u2014' : (stats.isPass ? '\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af' : '\u0985\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af');
    const resultClass = stats.isPass === true ? 'pass-result' : (stats.isPass === false ? 'fail-result' : '');
    return `<tr>
      <td>${s.roll}</td>
      <td style="text-align:left;padding-left:4px">${s.name}</td>
      ${compCells}${coCells}
      <td>${stats.total != null ? stats.total.toFixed(1).replace(/\.0$/, '') : '\u2014'}</td>
      <td>${avgDisplay != null ? avgDisplay.toFixed(1) : '\u2014'}</td>
      <td>${pos}</td>
      <td class="${resultClass}">${resultText}</td>
      <td class="remarks-col">&nbsp;</td>
    </tr>`;
  }).join('');
  const paperLabel = 'A4 Landscape';
  const html = `
    <div class="class-pdf" style="font-size:10.5pt;overflow-x:auto">
      <div class="pdf-header" style="text-align:center;margin-bottom:6px">
        <h1 style="font-size:15pt;margin:0;font-weight:800">${schoolInfo.name}</h1>
        <p style="font-size:10pt;margin:2px 0">${schoolInfo.address} | \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09ac\u09b0\u09cd\u09b7: ${schoolInfo.year}</p>
      </div>
      <div class="pdf-title" style="text-align:center;font-weight:700;font-size:11.5pt;border:1.5px solid #000;padding:4px;margin-bottom:8px">
        ${CLASS_NAMES[cls]} \u2014 ${TERM_NAMES[term]} | \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09ad\u09bf\u09a4\u09cd\u09a4\u09bf\u0995 \u09b0\u09c7\u099c\u09be\u09b2\u09cd\u099f (${paperLabel})
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:9.5pt">
        <thead>
          <tr>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px">\u09b0\u09cb\u09b2</th>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px">\u09a8\u09be\u09ae</th>
            ${headerColsComp.replace(/<th/g, '<th style="border:1.2px solid #222;padding:3px;background:#e0f2f1"')}
            ${headerColsCo.replace(/<th rowspan="2" class="co-col"/g, '<th rowspan="2" class="co-col" style="border:1.2px solid #222;padding:2px 1px;background:#e0f2f1;width:34px;max-width:34px;font-size:8pt;line-height:1.1;white-space:normal;word-break:keep-all;overflow-wrap:anywhere"')}
            <th rowspan="2" style="border:1.2px solid #222;padding:3px;background:#e0f2f1">\u09b8\u09b0\u09cd\u09ac\u09ae\u09cb\u099f</th>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px;background:#e0f2f1">\u0997\u09dc</th>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px;background:#e0f2f1">\u0985\u09ac\u09b8\u09cd\u09a5\u09be\u09a8</th>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px;background:#e0f2f1">\u09ab\u09b2\u09be\u09ab\u09b2</th>
            <th rowspan="2" style="border:1.2px solid #222;padding:3px;background:#e0f2f1;min-width:70px">\u09ac\u09bf\u09b6\u09c7\u09b7 \u09ac\u09bf\u09ac\u09c7\u099a\u09a8\u09be</th>
          </tr>
          <tr>${subSub.replace(/<th/g, '<th style="border:1.2px solid #222;padding:2px;background:#e0f2f1"')}</tr>
        </thead>
        <tbody>${bodyRows
          .replace(/<td class="co-col"/g, '<td class="co-col" style="border:1.2px solid #222;padding:1.5px 1px;text-align:center;font-size:8pt"')
          .replace(/<td class="remarks-col"/g, '<td class="remarks-col" style="border:1.2px solid #222;padding:2px;text-align:center;min-width:70px"')
          .replace(/<td class="fail-mark"/g, '<td class="fail-mark" style="border:1.2px solid #222;padding:2px;text-align:center;background:#fee2e2;color:#b91c1c;font-weight:700"')
          .replace(/<td class="pass-result"/g, '<td class="pass-result" style="border:1.2px solid #222;padding:2px;text-align:center;color:#047857;font-weight:600"')
          .replace(/<td class="fail-result"/g, '<td class="fail-result" style="border:1.2px solid #222;padding:2px;text-align:center;color:#b91c1c;font-weight:700"')
          .replace(/<td class="">/g, '<td style="border:1.2px solid #222;padding:2px;text-align:center">')
          .replace(/<td>/g, '<td style="border:1.2px solid #222;padding:2px;text-align:center">')
          .replace(/<td style="text-align:left;padding-left:4px">/g, '<td style="border:1.2px solid #222;padding:2px;text-align:left;padding-left:4px">')
        }</tbody>
      </table>
      <p style="font-size:9pt;margin-top:6px">\u09a7\u09be\u09b0\u09be = \u09a7\u09be\u09b0\u09be\u09ac\u09be\u09b9\u09bf\u0995, \u09b8\u09be\u09ae = \u09b8\u09be\u09ae\u09b7\u09cd\u099f\u09bf\u0995 | \u09b2\u09be\u09b2 = \u09a7\u09be\u09b0\u09be\u09ac\u09be\u09b9\u09bf\u0995 &lt; ${contThreshold} \u09ac\u09be \u09b8\u09be\u09ae\u09b7\u09cd\u099f\u09bf\u0995 &lt; ${summThreshold} | \u09ae\u09cb\u099f \u09b8\u0995\u09cd\u09b0\u09bf\u09df: ${students.length} \u099c\u09a8</p>
    </div>`;
  const modal = document.getElementById('previewModal');
  const body = document.getElementById('previewBody');
  const title = document.getElementById('previewTitle');
  if (!modal || !body) return;
  title.textContent = '\u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09ad\u09bf\u09a4\u09cd\u09a4\u09bf\u0995 \u09b0\u09bf\u09aa\u09cb\u09b0\u09cd\u099f \u09aa\u09cd\u09b0\u09bf\u09ad\u09bf\u0989';
  body.innerHTML = html;
  modal.classList.remove('hidden');
  document.getElementById('previewPrintBtn').onclick = () => {
    closePreview();
    setTimeout(() => printClassPDF(), 200);
  };
}

// ========== CLASS REPORT + A4 LANDSCAPE PDF ==========
function getStudentCompulsoryStats(studentId, term, cls) {
  const compulsory = getCompulsorySubjects(parseInt(cls));
  const res = data.results[`${studentId}_${term}`] || {};
  const contThreshold = getContPassThreshold(cls);
  const summThreshold = getSummPassThreshold(cls);
  let grandTotal = 0;
  let subjectCountWithMarks = 0;
  const failedSubjects = [];
  compulsory.forEach(sub => {
    const m = res[sub.id] || {};
    const cont = numericMark(m.continuous, m.continuousAbsent);
    const summ = numericMark(m.summative, m.summativeAbsent);
    if (cont != null || summ != null) {
      grandTotal += (cont || 0) + (summ || 0);
      subjectCountWithMarks++;
    }
    const isFail = (cont != null && cont < contThreshold) || (summ != null && summ < summThreshold);
    if (isFail) failedSubjects.push(sub.name);
  });
  const avg = subjectCountWithMarks > 0 ? grandTotal / subjectCountWithMarks : null;
  const isPass = failedSubjects.length === 0 && subjectCountWithMarks > 0;
  return {
    total: subjectCountWithMarks > 0 ? grandTotal : null,
    avg,
    count: subjectCountWithMarks,
    isPass: subjectCountWithMarks > 0 ? isPass : null,
    failedSubjects,
    hasAny: subjectCountWithMarks > 0
  };
}

function getCoMarkDisplay(m) {
  if (!m) return '—';
  const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
  const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
  const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
  const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
  if (contAbs && summAbs) return 'অনুপস্থিত';
  if (contAbs && summ == null) return 'অনুপস্থিত';
  if (summAbs && cont == null) return 'অনুপস্থিত';
  if (cont != null && summ != null) return (cont + summ).toFixed(1).replace(/\.0$/, '');
  if (cont != null) return contAbs ? 'অনুপস্থিত' : cont;
  if (summ != null) return summAbs ? 'অনুপস্থিত' : summ;
  if (contAbs || summAbs) return 'অনুপস্থিত';
  return '—';
}

function generateClassReport() {
  const cls = document.getElementById('reportClass').value;
  const term = document.getElementById('reportTerm').value;
  if (!cls) {
    showToast('\u09b6\u09cd\u09b0\u09c7\u09a3\u09bf \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8 \u0995\u09b0\u09c1\u09a8', 'warning');
    return;
  }
  const compulsory = getCompulsorySubjects(parseInt(cls));
  const coSubjects = getCoSubjects(parseInt(cls));
  const students = data.students
    .filter(s => s.class == cls && isActiveStudent(s))
    .sort((a, b) => a.roll - b.roll);

  if (students.length === 0) {
    document.getElementById('reportContainer').innerHTML = `
      <div class="empty-state"><div class="empty-icon">\ud83d\udcc8</div>
      <p>\u098f\u0987 \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09a4\u09c7 \u0995\u09cb\u09a8\u09cb \u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0 \u09a8\u09c7\u0987</p></div>`;
    return;
  }

  // Precompute ranks (based on compulsory total, same as marksheet)
  const scored = students.map(s => {
    const v = getStudentRankValue(s.id, term, cls);
    return { id: s.id, total: v != null ? v : -1 };
  }).filter(x => x.total >= 0)
    .sort((a, b) => b.total - a.total);
  const rankMap = {};
  let rank = 1;
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].total < scored[i - 1].total) rank = i + 1;
    rankMap[scored[i].id] = rank;
  }

  const headerColsComp = compulsory.map(s =>
    `<th colspan="2" style="font-size:0.85rem">${s.name}</th>`
  ).join('');
  const headerColsCo = coSubjects.map(s =>
    `<th rowspan="2" style="font-size:0.7rem;width:46px;max-width:46px;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;line-height:1.15">${s.name}</th>`
  ).join('');
  const subHeader = compulsory.map(() =>
    `<th style="font-size:0.8rem">\u09a7\u09be\u09b0\u09be</th><th style="font-size:0.8rem">\u09b8\u09be\u09ae</th>`
  ).join('');

  const contThreshold = getContPassThreshold(cls);
  const summThreshold = getSummPassThreshold(cls);

  const rows = students.map(s => {
    const res = data.results[`${s.id}_${term}`] || {};
    const stats = getStudentCompulsoryStats(s.id, term, cls);
    const compCells = compulsory.map(sub => {
      const m = res[sub.id] || {};
      const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
      const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
      const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
      const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
      const contFail = cont != null && cont < contThreshold;
      const summFail = summ != null && summ < summThreshold;
      const contCell = contAbs
        ? `<td style="background:#fef9c3;color:#a16207;font-weight:600;font-size:0.75rem">অনুপস্থিত</td>`
        : (contFail
          ? `<td style="background:#fee2e2;color:#b91c1c;font-weight:700">${cont}</td>`
          : `<td>${cont != null ? cont : '\u2014'}</td>`);
      const summCell = summAbs
        ? `<td style="background:#fef9c3;color:#a16207;font-weight:600;font-size:0.75rem">অনুপস্থিত</td>`
        : (summFail
          ? `<td style="background:#fee2e2;color:#b91c1c;font-weight:700">${summ}</td>`
          : `<td>${summ != null ? summ : '\u2014'}</td>`);
      return `${contCell}${summCell}`;
    }).join('');
    const coCells = coSubjects.map(sub => {
      const m = res[sub.id] || {};
      return `<td style="font-size:0.75rem">${getCoMarkDisplay(m)}</td>`;
    }).join('');
    const avgDisplay = String(term) === '3' ? getStudentFinalCombinedAvg(s.id, cls).avg : stats.avg;
    const pos = rankMap[s.id] != null ? rankMap[s.id] : '\u2014';
    const resultText = stats.isPass === null ? '\u2014' : (stats.isPass ? '\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af' : '\u0985\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af');
    const resultClass = stats.isPass === true ? 'color:#059669;font-weight:600' : (stats.isPass === false ? 'color:#dc2626;font-weight:600' : '');
    return `<tr>
      <td>${s.roll}</td>
      <td style="text-align:left">${s.name}</td>
      ${compCells}
      ${coCells}
      <td>${stats.total != null ? stats.total.toFixed(1).replace(/\.0$/, '') : '\u2014'}</td>
      <td>${avgDisplay != null ? avgDisplay.toFixed(1) : '\u2014'}</td>
      <td>${pos}</td>
      <td style="${resultClass}">${resultText}</td>
      <td>&nbsp;</td>
    </tr>`;
  }).join('');

  document.getElementById('reportContainer').innerHTML = `
    <h3 style="margin-bottom:1rem">${CLASS_NAMES[cls]} \u2014 ${TERM_NAMES[term]} (\u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0)</h3>
    <div class="table-container" style="overflow-x:auto">
      <table class="data-table" style="font-size:0.9rem">
        <thead>
          <tr>
            <th rowspan="2">\u09b0\u09cb\u09b2 \u09a8\u0982</th>
            <th rowspan="2">\u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0\u09b0 \u09a8\u09be\u09ae</th>
            ${headerColsComp}
            ${headerColsCo}
            <th rowspan="2" style="font-size:0.85rem">\u09b8\u09b0\u09cd\u09ac\u09ae\u09cb\u099f<br>(\u0986\u09ac\u09b6\u09cd\u09af\u09bf\u0995)</th>
            <th rowspan="2" style="font-size:0.85rem">\u0997\u09dc \u09a8\u09ae\u09cd\u09ac\u09b0</th>
            <th rowspan="2" style="font-size:0.85rem">\u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09a4\u09c7<br>\u0985\u09ac\u09b8\u09cd\u09a5\u09be\u09a8</th>
            <th rowspan="2" style="font-size:0.85rem">\u09ab\u09b2\u09be\u09ab\u09b2</th>
            <th rowspan="2" style="font-size:0.85rem">\u09ac\u09bf\u09b6\u09c7\u09b7 \u09ac\u09bf\u09ac\u09c7\u099a\u09a8\u09be</th>
          </tr>
          <tr>${subHeader}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p style="margin-top:0.75rem;font-size:0.85rem;color:#64748b">
      \u09a7\u09be\u09b0\u09be = \u09a7\u09be\u09b0\u09be\u09ac\u09be\u09b9\u09bf\u0995 \u09ae\u09c2\u09b2\u09cd\u09af\u09be\u09df\u09a8, \u09b8\u09be\u09ae = \u09b8\u09be\u09ae\u09b7\u09cd\u099f\u09bf\u0995 \u09ae\u09c2\u09b2\u09cd\u09af\u09be\u09df\u09a8 &nbsp;|&nbsp;
      <span style="background:#fee2e2;color:#b91c1c;padding:1px 4px;border-radius:3px">\u09b2\u09be\u09b2</span> = \u09a7\u09be\u09b0\u09be\u09ac\u09be\u09b9\u09bf\u0995 &lt; ${contThreshold} \u09ac\u09be \u09b8\u09be\u09ae\u09b7\u09cd\u099f\u09bf\u0995 &lt; ${summThreshold} (\u0985\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af) &nbsp;|&nbsp;
      \u09b8\u09b0\u09cd\u09ac\u09ae\u09cb\u099f/\u0997\u09dc/\u0985\u09ac\u09b8\u09cd\u09a5\u09be\u09a8/\u09ab\u09b2\u09be\u09ab\u09b2 \u09b6\u09c1\u09a7\u09c1 \u0986\u09ac\u09b6\u09cd\u09af\u09bf\u0995 \u09ac\u09bf\u09b7\u09df\u09c7\u09b0 \u09ad\u09bf\u09a4\u09cd\u09a4\u09bf\u09a4\u09c7 &nbsp;|&nbsp;
      \u09ae\u09cb\u099f ${students.length} \u099c\u09a8
    </p>
  `;
}

async function printClassPDF() {
  const cls = document.getElementById('reportClass').value;
  const term = document.getElementById('reportTerm').value;
  if (!cls) {
    showToast('\u09b6\u09cd\u09b0\u09c7\u09a3\u09bf \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09a8 \u0995\u09b0\u09c1\u09a8', 'warning');
    return;
  }

  const compulsory = getCompulsorySubjects(parseInt(cls));
  const coSubjects = getCoSubjects(parseInt(cls));
  const students = data.students
    .filter(s => s.class == cls && isActiveStudent(s))
    .sort((a, b) => a.roll - b.roll);

  if (students.length === 0) {
    showToast('\u098f\u0987 \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09a4\u09c7 \u0995\u09cb\u09a8\u09cb \u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0 \u09a8\u09c7\u0987', 'warning');
    return;
  }

  const contThreshold = getContPassThreshold(cls);
  const summThreshold = getSummPassThreshold(cls);

  // Precompute ranks
  const scored = students.map(s => {
    const v = getStudentRankValue(s.id, term, cls);
    return { id: s.id, total: v != null ? v : -1 };
  }).filter(x => x.total >= 0)
    .sort((a, b) => b.total - a.total);
  const rankMap = {};
  let rank = 1;
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].total < scored[i - 1].total) rank = i + 1;
    rankMap[scored[i].id] = rank;
  }

  const headerColsComp = compulsory.map(s =>
    `<th colspan="2" class="hd-fit">${s.name}</th>`
  ).join('');
  // \u09b8\u09b9-\u09aa\u09be\u09a0\u09cd\u09af\u0995\u09cd\u09b0\u09ae\u09bf\u0995 \u09ac\u09bf\u09b7\u09df\u0997\u09c1\u09b2\u09cb\u09b0 \u0995\u09b2\u09be\u09ae \u09b8\u09b0\u09c1 (\u09b9\u09c7\u09a1\u09bf\u0982\u09df\u09c7 \u09aa\u09c2\u09b0\u09cd\u09a3 \u09a8\u09be\u09ae, \u09b0\u09cd\u09af\u09be\u09aa \u0995\u09b0\u09c7 \u09a6\u09c7\u0996\u09be\u09ac\u09c7)
  const headerColsCo = coSubjects.map(s =>
    `<th rowspan="2" class="co-col hd-fit">${s.name}</th>`
  ).join('');
  const subSub = compulsory.map(() => `<th class="comp-col">\u09a7\u09be\u09b0\u09be</th><th class="comp-col">\u09b8\u09be\u09ae</th>`).join('');

  const bodyRows = students.map(s => {
    const res = data.results[`${s.id}_${term}`] || {};
    const stats = getStudentCompulsoryStats(s.id, term, cls);
    const compCells = compulsory.map(sub => {
      const m = res[sub.id] || {};
      const contAbs = isAbsentMark(m.continuous, m.continuousAbsent);
      const summAbs = isAbsentMark(m.summative, m.summativeAbsent);
      const cont = contAbs ? null : numericMark(m.continuous, m.continuousAbsent);
      const summ = summAbs ? null : numericMark(m.summative, m.summativeAbsent);
      const contFail = cont != null && cont < contThreshold;
      const summFail = summ != null && summ < summThreshold;
      const contCell = contAbs
        ? `<td class="absent-mark comp-col">অনুপস্থিত</td>`
        : (contFail ? `<td class="fail-mark comp-col">${cont}</td>` : `<td class="comp-col">${cont != null ? cont : '\u2014'}</td>`);
      const summCell = summAbs
        ? `<td class="absent-mark comp-col">অনুপস্থিত</td>`
        : (summFail ? `<td class="fail-mark comp-col">${summ}</td>` : `<td class="comp-col">${summ != null ? summ : '\u2014'}</td>`);
      return `${contCell}${summCell}`;
    }).join('');
    const coCells = coSubjects.map(sub => {
      const m = res[sub.id] || {};
      return `<td class="co-col${String(getCoMarkDisplay(m)).includes('অনুপস্থিত') ? ' absent-mark' : ''}">${getCoMarkDisplay(m)}</td>`;
    }).join('');
    const avgDisplay = String(term) === '3' ? getStudentFinalCombinedAvg(s.id, cls).avg : stats.avg;
    const pos = rankMap[s.id] != null ? rankMap[s.id] : '\u2014';
    const resultText = stats.isPass === null ? '\u2014' : (stats.isPass ? '\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af' : '\u0985\u0995\u09c3\u09a4\u0995\u09be\u09b0\u09cd\u09af');
    const resultClass = stats.isPass === true ? 'pass-result' : (stats.isPass === false ? 'fail-result' : '');
    return `<tr>
      <td class="uniform-col">${s.roll}</td>
      <td class="name-col">${s.name}</td>
      ${compCells}
      ${coCells}
      <td class="uniform-col">${stats.total != null ? stats.total.toFixed(1).replace(/\.0$/, '') : '\u2014'}</td>
      <td class="uniform-col">${avgDisplay != null ? avgDisplay.toFixed(1) : '\u2014'}</td>
      <td class="uniform-col">${pos}</td>
      <td class="${resultClass} uniform-col result-col">${resultText}</td>
      <td class="remarks-col uniform-col">&nbsp;</td>
    </tr>`;
  });

  // ===== সব শ্রেণি: A4 ল্যান্ডস্কেপ, প্রতি পৃষ্ঠায় ২২ জন, কালপুরুষ ফন্ট, ঘর অনুযায়ী ফন্ট ফিট =====
  const paperLabel = 'A4 Landscape';
  const ROWS_PER_PAGE = 22;
  const ncomp = compulsory.length, nco = coSubjects.length;
  const TOTAL_W = 1092; // A4 ল্যান্ডস্কেপ (মার্জিন ৪মিমি) ব্যবহারযোগ্য প্রস্থ ≈ ২৮৯মিমি
  const rollW = 38, sumW = 46, resW = 74, remW = 58;
  const coW = nco ? Math.min(70, Math.floor(224 / nco)) : 0;
  const fixedW = rollW + 3 * sumW + resW + remW + nco * coW;
  const cw = Math.min(64, Math.floor((TOTAL_W - fixedW - 175) / (2 * ncomp)));
  const colgroup = `<colgroup><col style="width:${rollW}px"><col>${('<col style="width:' + cw + 'px">').repeat(2 * ncomp)}${('<col style="width:' + coW + 'px">').repeat(nco)}<col style="width:${sumW}px"><col style="width:${sumW}px"><col style="width:${sumW}px"><col style="width:${resW}px"><col style="width:${remW}px"></colgroup>`;

  const buildPage = (rowsHtml, pageNo, pageCount) => `
    <div class="class-pdf">
      <div class="pdf-header">
        <h1>${bnDigits(schoolInfo.name)}</h1>
        <p>${bnDigits(schoolInfo.address)} &nbsp;|&nbsp; শিক্ষাবর্ষ: ${bnDigits(schoolInfo.year)}</p>
      </div>
      <div class="pdf-title">${bnDigits(CLASS_NAMES[cls])} — ${bnDigits(TERM_NAMES[term])} &nbsp;|&nbsp; শ্রেণিভিত্তিক রেজাল্ট (${paperLabel})${pageCount > 1 ? ` &nbsp;|&nbsp; পৃষ্ঠা ${bnDigits(pageNo)}/${bnDigits(pageCount)}` : ''}</div>
      <table>
        ${colgroup}
        <thead>
          <tr>
            <th rowspan="2" class="uniform-col">রোল</th>
            <th rowspan="2" class="name-col-h">নাম</th>
            ${headerColsComp}
            ${headerColsCo}
            <th rowspan="2" class="uniform-col">সর্বমোট</th>
            <th rowspan="2" class="uniform-col">গড়</th>
            <th rowspan="2" class="uniform-col">অবস্থান</th>
            <th rowspan="2" class="uniform-col result-col">ফলাফল</th>
            <th rowspan="2" class="remarks-col hd-fit">বিশেষ বিবেচনা</th>
          </tr>
          <tr>${subSub}</tr>
        </thead>
        <tbody>${bnDigits(rowsHtml)}</tbody>
      </table>
      <p class="pdf-note">
        ধারা = ধারাবাহিক, সাম = সামষ্টিক &nbsp;|&nbsp; লাল চিহ্ন = ধারাবাহিক &lt; ${bnDigits(contThreshold)} বা সামষ্টিক &lt; ${bnDigits(summThreshold)} (অকৃতকার্য) &nbsp;|&nbsp;
        সর্বমোট/গড়/অবস্থান/ফলাফল শুধু আবশ্যিক বিষয়ের ভিত্তিতে &nbsp;|&nbsp; মোট সক্রিয়: ${bnDigits(students.length)} জন
      </p>
      <div class="pdf-footer">
        <div class="sig"><div class="line"></div>শ্রেণি শিক্ষক</div>
        <div class="sig"><div class="line"></div>প্রধান শিক্ষক</div>
      </div>
    </div>
  `;

  const pageCount = Math.ceil(bodyRows.length / ROWS_PER_PAGE);
  let html = '';
  for (let i = 0; i < pageCount; i++) {
    html += buildPage(bodyRows.slice(i * ROWS_PER_PAGE, (i + 1) * ROWS_PER_PAGE).join(''), i + 1, pageCount);
  }

  await whenAnnualFontReady();
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = html;

  let style = document.getElementById('tempPrintStyle');
  if (style) style.remove();
  style = document.createElement('style');
  style.id = 'tempPrintStyle';
  style.textContent = `
    @page { size: A4 landscape; margin: 4mm; }
    html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
    body > *:not(#printArea) { display: none !important; }
    #printArea { display: block !important; position: static !important; width: 289mm !important; margin: 0 !important; padding: 0 !important; --cs: 1; }
    .class-pdf { width: 100% !important; font-family: 'AcKalpurush','Kalpurush','Nikosh','Noto Sans Bengali',sans-serif !important; color: #000 !important; background: #fff !important; }
    .class-pdf * { font-family: inherit !important; box-sizing: border-box !important; }
    .class-pdf { page-break-before: avoid !important; break-before: avoid !important; }
    .class-pdf + .class-pdf { page-break-before: always !important; break-before: page !important; }
    .class-pdf table { width: 100% !important; table-layout: fixed !important; border-collapse: collapse !important; }
    .class-pdf tbody tr { page-break-inside: avoid !important; break-inside: avoid !important; }
    .class-pdf thead { display: table-header-group !important; }
    .class-pdf th, .class-pdf td { border: 1.2px solid #222 !important; padding: 2px 2px !important; text-align: center !important; vertical-align: middle !important; line-height: 1.15 !important; overflow: hidden !important; }
    .class-pdf td { font-size: calc(15pt * var(--cs) * var(--k, 1)) !important; white-space: nowrap !important; font-weight: normal !important; }
    .class-pdf th { font-size: calc(12.5pt * var(--cs) * var(--k, 1)) !important; font-weight: bold !important; background: #ececec !important; white-space: normal !important; word-break: keep-all !important; overflow-wrap: normal !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .class-pdf th.comp-col { font-size: calc(11pt * var(--cs)) !important; }
    .class-pdf td.name-col { text-align: left !important; padding-left: 4px !important; }
    .class-pdf td.absent-mark { font-size: calc(8pt * var(--cs)) !important; white-space: normal !important; word-break: break-all !important; line-height: 1 !important; padding: 0 !important; }
    .class-pdf .pdf-header { text-align: center !important; margin: 0 0 2px !important; overflow: visible !important; }
    .class-pdf .pdf-header h1 { font-size: 24pt !important; margin: 0 !important; padding-top: 5px !important; font-weight: 800 !important; line-height: 1.45 !important; overflow: visible !important; }
    .class-pdf .pdf-header p { font-size: 11.5pt !important; margin: 0 !important; line-height: 1.2 !important; }
    .class-pdf .pdf-title { font-size: 14.5pt !important; padding: 2px !important; margin: 2px 0 3px !important; font-weight: 700 !important; line-height: 1.2 !important; text-align: center !important; }
    .class-pdf .pdf-note { font-size: 9pt !important; margin: 3px 0 0 !important; line-height: 1.2 !important; }
    .class-pdf .pdf-footer { display: flex !important; justify-content: space-between !important; margin-top: 4px !important; padding: 0 20px !important; font-size: 11pt !important; line-height: 1.2 !important; }
    .class-pdf .pdf-footer .sig { text-align: center !important; width: 150px !important; padding-top: 26px !important; }
    .class-pdf .pdf-footer .sig .line { border-top: 1px solid #000 !important; margin-bottom: 2px !important; padding: 0 !important; }
    .class-pdf .fail-mark { background: #fee2e2 !important; color: #b91c1c !important; font-weight: 700 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .class-pdf .fail-result { color: #b91c1c !important; font-weight: 700 !important; }
    .class-pdf .pass-result { color: #047857 !important; font-weight: 600 !important; }
  `;
  document.head.appendChild(style);

  fitClassPdf(printArea);

  window.print();
  setTimeout(() => {
    document.getElementById('tempPrintStyle')?.remove();
    printArea.innerHTML = '';
  }, 1000);
}

// প্রতিটি ঘরের ভেতর লেখা যেন না ভাঙে/না কাটে — ফন্ট ঘরের মাপ অনুযায়ী বড় থেকে ধাপে ধাপে ছোট করে ফিট করা হয়
function fitClassPdf(root) {
  const LIMIT = 752; // px: A4 ল্যান্ডস্কেপ ২০২মিমি উচ্চতা (মার্জিনসহ) থেকে সামান্য কম
  const pages = [...root.querySelectorAll('.class-pdf')];
  const fitCells = [...root.querySelectorAll('td.name-col, td.result-col, th.hd-fit, th.name-col-h, th.result-col, th.uniform-col')];
  const numCells = [...root.querySelectorAll('td.comp-col:not(.absent-mark), td.co-col:not(.absent-mark), td.uniform-col:not(.result-col)')];
  const shrink = el => {
    let k = 1;
    el.style.setProperty('--k', '1');
    while (el.scrollWidth > el.clientWidth + 0.5 && k > 0.45) { k -= 0.04; el.style.setProperty('--k', k.toFixed(2)); }
  };
  for (let s = 1.0; s >= 0.5; s -= 0.03) {
    root.style.setProperty('--cs', s.toFixed(2));
    fitCells.forEach(shrink);
    const numOverflow = numCells.some(c => c.scrollWidth > c.clientWidth + 0.5);
    const tooTall = pages.some(p => p.offsetHeight > LIMIT);
    if (!numOverflow && !tooTall) break;
  }
}

// ========== SETTINGS ==========

function seedClassStudents() {
  if (!confirm('১ম–৩য় শ্রেণির নাম তালিকা যোগ/মার্জ করা হবে। চালিয়ে যেতে চান?')) return;
  let added = 0, updated = 0;
  SEED_STUDENTS.forEach(seed => {
    const existing = data.students.find(s => s.class === seed.class && s.roll === seed.roll);
    if (existing) {
      existing.name = seed.name;
      existing.gender = seed.gender;
      if (!existing.status) existing.status = 'active';
      updated++;
    } else {
      data.students.push({ ...seed, id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) });
      added++;
    }
  });
  saveData();
  updateDashboard();
  renderStudentsTable();
  showToast(`যোগ: ${added} জন, আপডেট: ${updated} জন`, 'success');
}

function exportData() {
  const exportObj = {
    version: 1,
    exportedAt: new Date().toISOString(),
    school: schoolInfo,
    data: data
  };
  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `irmps_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে', 'success');
}

// ব্যাকআপ বান্ডেল (ফাইল ইমপোর্ট বা Google Drive Restore) এই ডিভাইসের ডাটায় বসায়
function applyBackupBundle(imported) {
  if (!imported || !imported.data || !imported.data.students) throw new Error('invalid backup');
  data = imported.data;
  data.students.forEach(s => { if (s.status === undefined) s.status = 'active'; if (s.religion === 'মুসলিম') s.religion = 'ইসলাম'; });
  if (imported.school) {
    schoolInfo = imported.school;
    localStorage.setItem(SCHOOL_KEY, JSON.stringify(schoolInfo));
    loadSchoolInfo();
  }
  saveData();
  updateDashboard();
  renderStudentsTable();
  if (window.casRefresh) casRefresh();
  if (window.samRefresh) samRefresh();
}
window.irmpsApplyBackupBundle = applyBackupBundle;

function importData() {
  const fileInput = document.getElementById('importFile');
  const file = fileInput.files[0];
  if (!file) {
    showToast('একটি JSON ফাইল নির্বাচন করুন', 'warning');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported.data || !imported.data.students) throw new Error('অবৈধ ব্যাকআপ ফাইল');
      if (!confirm('বর্তমান সব ডাটা মুছে নতুন ডাটা লোড করা হবে। নিশ্চিত?')) return;
      applyBackupBundle(imported);
      showToast('ডাটা সফলভাবে ইমপোর্ট হয়েছে', 'success');
      fileInput.value = '';
    } catch (err) {
      showToast('ফাইল পড়তে সমস্যা: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

function clearAllData() {
  if (!confirm('সত্যিই সব ডাটা মুছে ফেলতে চান?')) return;
  if (!confirm('শেষবার নিশ্চিত করুন — সব শিক্ষার্থী ও রেজাল্ট মুছে যাবে।')) return;
  data = { students: [], results: {}, termWorkingDays: {} };
  saveData();
  updateDashboard();
  renderStudentsTable();
  showToast('সব ডাটা মুছে ফেলা হয়েছে', 'success');
}

function setupInstallPrompt() {
  // Already installed?
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
    hideInstallUI();
    const st = document.getElementById('installStatus');
    if (st) st.textContent = '✅ অ্যাপ ইতিমধ্যে ইনস্টল করা আছে।';
    return;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallUI();
    showToast('অ্যাপ সফলভাবে ইনস্টল হয়েছে!', 'success');
    const st = document.getElementById('installStatus');
    if (st) st.textContent = '✅ অ্যাপ ইনস্টল হয়েছে।';
  });
}

function showInstallUI() {
  const btn = document.getElementById('installBtn');
  if (btn) btn.disabled = false;
  const headerBtn = document.getElementById('headerInstallBtn');
  if (headerBtn) headerBtn.classList.remove('hidden');
  const st = document.getElementById('installStatus');
  if (st) st.textContent = 'ইনস্টল প্রস্তুত — বাটনে ক্লিক করুন।';
  if (!installBannerDismissed) {
    const banner = document.getElementById('installBanner');
    if (banner) banner.classList.remove('hidden');
  }
}

function hideInstallUI() {
  const btn = document.getElementById('installBtn');
  if (btn) btn.disabled = true;
  const headerBtn = document.getElementById('headerInstallBtn');
  if (headerBtn) headerBtn.classList.add('hidden');
  const banner = document.getElementById('installBanner');
  if (banner) banner.classList.add('hidden');
}

function dismissInstallBanner() {
  installBannerDismissed = true;
  sessionStorage.setItem('installBannerDismissed', '1');
  const banner = document.getElementById('installBanner');
  if (banner) banner.classList.add('hidden');
}

async function installApp() {
  if (!deferredInstallPrompt) {
    // Fallback guidance
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (isIOS) {
      showToast('Safari → Share (↑) → "Add to Home Screen" বেছে নিন', 'warning');
    } else if (isAndroid) {
      showToast('Chrome মেনু (⋮) → "Install app" বা "Add to Home screen"', 'warning');
    } else {
      showToast('ব্রাউজার অ্যাড্রেস বারের ইনস্টল আইকনে ক্লিক করুন', 'warning');
    }
    return;
  }
  try {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      showToast('ইনস্টল শুরু হয়েছে...', 'success');
    }
    deferredInstallPrompt = null;
    hideInstallUI();
  } catch (err) {
    showToast('ইনস্টল করতে সমস্যা হয়েছে', 'error');
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3200);
}

// Expose
window.navigateTo = navigateTo;
window.goBack = goBack;
window.dismissInstallBanner = dismissInstallBanner;
window.openStudentModal = openStudentModal;
window.closeStudentModal = closeStudentModal;
window.saveStudent = saveStudent;
window.deleteStudent = deleteStudent;
window.toggleStudentStatus = toggleStudentStatus;
window.saveResults = saveResults;
window.clearResultForm = clearResultForm;
window.toggleAbsentMark = toggleAbsentMark;
window.printMarksheet = printMarksheet;
window.printClassMarksheets = printClassMarksheets;
window.generateClassReport = generateClassReport;
window.printClassPDF = printClassPDF;
window.previewMarksheet = previewMarksheet;
window.previewClassReport = previewClassReport;
window.closePreview = closePreview;
window.exportData = exportData;
window.importData = importData;
window.clearAllData = clearAllData;
window.installApp = installApp;
window.saveSchoolInfo = saveSchoolInfo;
window.seedClassStudents = seedClassStudents;
// Expose a read-only snapshot for the optional durability/Drive backup module.
window.irmpsGetBackupBundle = function () {
  return { version: 2, exportedAt: new Date().toISOString(), school: schoolInfo, data: data };
};
