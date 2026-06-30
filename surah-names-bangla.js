// Bangla Translation Data for All Surahs
const surahNamesBangla = {
    1: { name: "Al-Fatihah", banglaName: "আল-ফাতিহা", meaning: "The Opening", banglaMeaning: "সূরা খোলা" },
    2: { name: "Al-Baqarah", banglaName: "আল-বাকারা", meaning: "The Cow", banglaMeaning: "গরু" },
    3: { name: "Ali 'Imran", banglaName: "আলে ইমরান", meaning: "The Family of Imran", banglaMeaning: "ইমরানের পরিবার" },
    4: { name: "An-Nisa", banglaName: "আন-নিসা", meaning: "The Women", banglaMeaning: "নারী" },
    5: { name: "Al-Ma'idah", banglaName: "আল-মায়িদা", meaning: "The Table", banglaMeaning: "খাবার টেবিল" },
    6: { name: "Al-An'am", banglaName: "আল-আনআম", meaning: "The Cattle", banglaMeaning: "পশুপালন" },
    7: { name: "Al-A'raf", banglaName: "আল-আরাফ", meaning: "The Heights", banglaMeaning: "উচ্চতা" },
    8: { name: "Al-Anfal", banglaName: "আল-আনফাল", meaning: "The Spoils", banglaMeaning: "যুদ্ধ লব্ধ সম্পদ" },
    9: { name: "At-Taubah", banglaName: "আত-তাওবা", meaning: "The Repentance", banglaMeaning: "তোবা" },
    10: { name: "Yunus", banglaName: "ইউনুস", meaning: "Jonah", banglaMeaning: "যোনুস" },
    11: { name: "Hud", banglaName: "হুদ", meaning: "Hud", banglaMeaning: "হুদ" },
    12: { name: "Yusuf", banglaName: "ইউসুফ", meaning: "Joseph", banglaMeaning: "ইউসুফ" },
    13: { name: "Ar-Ra'd", banglaName: "আর-রাদ", meaning: "The Thunder", banglaMeaning: "বিদ্যুৎ" },
    14: { name: "Ibrahim", banglaName: "ইবরাহিম", meaning: "Abraham", banglaMeaning: "ইবরাহিম" },
    15: { name: "Al-Hijr", banglaName: "আল-হিজর", meaning: "The Rocky Tract", banglaMeaning: "পাথরের উপত্যকা" },
    16: { name: "An-Nahl", banglaName: "আন-নাহল", meaning: "The Bee", banglaMeaning: "মধু মক্ষী" },
    17: { name: "Al-Isra", banglaName: "আল-ইসরা", meaning: "The Night Journey", banglaMeaning: "রাতের সফর" },
    18: { name: "Al-Kahf", banglaName: "আল-কাহফ", meaning: "The Cave", banglaMeaning: "গুহা" },
    19: { name: "Maryam", banglaName: "মরিয়াম", meaning: "Mary", banglaMeaning: "মরিয়াম" },
    20: { name: "Ta-Ha", banglaName: "তাহা", meaning: "Ta-Ha", banglaMeaning: "তাহা" },
    21: { name: "Al-Anbiya", banglaName: "আল-আম্বিয়া", meaning: "The Prophets", banglaMeaning: "নবীরা" },
    22: { name: "Al-Hajj", banglaName: "আল-হাজ্জ", meaning: "The Pilgrimage", banglaMeaning: "হজ্জ" },
    23: { name: "Al-Mu'minun", banglaName: "আল-মুমিনুন", meaning: "The Believers", banglaMeaning: "বিশ্বাসীরা" },
    24: { name: "An-Nur", banglaName: "আন-নুর", meaning: "The Light", banglaMeaning: "আলো" },
    25: { name: "Al-Furqan", banglaName: "আল-ফুরকান", meaning: "The Criterion", banglaMeaning: "পার্থক্য" },
    26: { name: "Ash-Shu'ara", banglaName: "আশ-শোয়ারা", meaning: "The Poets", banglaMeaning: "কবিরা" },
    27: { name: "An-Naml", banglaName: "আন-নামল", meaning: "The Ants", banglaMeaning: "পিপীলিকা" },
    28: { name: "Al-Qasas", banglaName: "আল-কাসাস", meaning: "The Stories", banglaMeaning: "ঘটনা" },
    29: { name: "Al-'Ankabut", banglaName: "আল-আনকাবুত", meaning: "The Spider", banglaMeaning: "মাকড়সা" },
    30: { name: "Ar-Rum", banglaName: "আর-রুম", meaning: "The Romans", banglaMeaning: "রোমানরা" },
    31: { name: "Luqman", banglaName: "লুকমান", meaning: "Luqman", banglaMeaning: "লুকমান" },
    32: { name: "As-Sajdah", banglaName: "আস-সাজদা", meaning: "The Prostration", banglaMeaning: "সিজদা" },
    33: { name: "Al-Ahzab", banglaName: "আল-আহজাব", meaning: "The Confederates", banglaMeaning: "সম্মিলিত বাহিনী" },
    34: { name: "Saba", banglaName: "সাবা", meaning: "Sheba", banglaMeaning: "সাবা" },
    35: { name: "Fatir", banglaName: "ফাতির", meaning: "The Originator", banglaMeaning: "সৃষ্টিকর্তা" },
    36: { name: "Ya-Sin", banglaName: "ইয়াসিন", meaning: "Ya-Sin", banglaMeaning: "ইয়াসিন" },
    37: { name: "As-Saffat", banglaName: "আস-সাফফাত", meaning: "Those Who Set the Ranks", banglaMeaning: "সারিবদ্ধকারী" },
    38: { name: "Sad", banglaName: "সাদ", meaning: "The Letter Sad", banglaMeaning: "সাদ" },
    39: { name: "Az-Zumar", banglaName: "আজ-জুমার", meaning: "The Groups", banglaMeaning: "দল" },
    40: { name: "Ghafir", banglaName: "গাফির", meaning: "The Forgiver", banglaMeaning: "ক্ষমাকারী" },
    41: { name: "Fussilat", banglaName: "ফুস্সিলাত", meaning: "Explained in Detail", banglaMeaning: "বিস্তারিত" },
    42: { name: "Ash-Shura", banglaName: "আশ-শুরা", meaning: "Consultation", banglaMeaning: "পরামর্শ" },
    43: { name: "Az-Zukhruf", banglaName: "আজ-জুখরুফ", meaning: "The Ornaments", banglaMeaning: "সোনা-রূপা" },
    44: { name: "Ad-Dukhan", banglaName: "আদ-দুখান", meaning: "The Smoke", banglaMeaning: "ধোঁয়া" },
    45: { name: "Al-Jathiyah", banglaName: "আল-জাসিয়া", meaning: "The Crouching", banglaMeaning: "ভাঁজ করা" },
    46: { name: "Al-Ahqaf", banglaName: "আল-আহকাফ", meaning: "The Winding Sand Tracts", banglaMeaning: "বালুকাময় উপত্যকা" },
    47: { name: "Muhammad", banglaName: "মুহাম্মাদ", meaning: "Muhammad", banglaMeaning: "মুহাম্মাদ" },
    48: { name: "Al-Fath", banglaName: "আল-ফাতহ", meaning: "The Victory", banglaMeaning: "বিজয়" },
    49: { name: "Al-Hujurat", banglaName: "আল-হুজুরাত", meaning: "The Private Apartments", banglaMeaning: "কক্ষ" },
    50: { name: "Qaf", banglaName: "কাফ", meaning: "The Letter Qaf", banglaMeaning: "কাফ" },
    51: { name: "Ad-Dhariyat", banglaName: "আদ-ধারিয়াত", meaning: "The Scatterers", banglaMeaning: "ঝড়ের বাতাস" },
    52: { name: "At-Tur", banglaName: "আত-তুর", meaning: "The Mount", banglaMeaning: "পর্বত" },
    53: { name: "An-Najm", banglaName: "আন-নাজম", meaning: "The Star", banglaMeaning: "তারকা" },
    54: { name: "Al-Qamar", banglaName: "আল-কামার", meaning: "The Moon", banglaMeaning: "চাঁদ" },
    55: { name: "Ar-Rahman", banglaName: "আর-রহমান", meaning: "The Most Merciful", banglaMeaning: "পরম দয়ালু" },
    56: { name: "Al-Waqi'ah", banglaName: "আল-ওয়াকিয়া", meaning: "The Inevitable", banglaMeaning: "অনিবার্য ঘটনা" },
    57: { name: "Al-Hadid", banglaName: "আল-হাদিদ", meaning: "The Iron", banglaMeaning: "লোহা" },
    58: { name: "Al-Mujadilah", banglaName: "আল-মুজাদিলা", meaning: "The Pleading Woman", banglaMeaning: "বাদানুবাদকারী" },
    59: { name: "Al-Hashr", banglaName: "আল-হাশর", meaning: "The Gathering", banglaMeaning: "সমবেতকরণ" },
    60: { name: "Al-Mumtahanah", banglaName: "আল-মুমতাহানা", meaning: "The Woman to be Examined", banglaMeaning: "পরীক্ষা" },
    61: { name: "As-Saff", banglaName: "আস-সাফ", meaning: "The Ranks", banglaMeaning: "সারি" },
    62: { name: "Al-Jumu'ah", banglaName: "আল-জুমু'আ", meaning: "Friday", banglaMeaning: "শুক্রবার" },
    63: { name: "Al-Munafiqun", banglaName: "আল-মুনাফিকুন", meaning: "The Hypocrites", banglaMeaning: "ভণ্ড" },
    64: { name: "At-Taghabun", banglaName: "আত-তাগাবুন", meaning: "The Mutual Loss", banglaMeaning: "ক্ষতি" },
    65: { name: "At-Talaq", banglaName: "আত-তালাক", meaning: "The Divorce", banglaMeaning: "তালাক" },
    66: { name: "At-Tahrim", banglaName: "আত-তাহরিম", meaning: "The Forbiddance", banglaMeaning: "নিষেধ" },
    67: { name: "Al-Mulk", banglaName: "আল-মুলক", meaning: "The Kingdom", banglaMeaning: "রাজত্ব" },
    68: { name: "Al-Qalam", banglaName: "আল-কলম", meaning: "The Pen", banglaMeaning: "কলম" },
    69: { name: "Al-Haqqah", banglaName: "আল-হাক্কা", meaning: "The Inevitable Truth", banglaMeaning: "সত্যিকারের ঘটনা" },
    70: { name: "Al-Ma'arij", banglaName: "আল-মায়ারিজ", meaning: "The Ways of Ascent", banglaMeaning: "আরোহণ পথ" },
    71: { name: "Nuh", banglaName: "নুহ", meaning: "Noah", banglaMeaning: "নোহ" },
    72: { name: "Al-Jinn", banglaName: "আল-জিন", meaning: "The Jinns", banglaMeaning: "জিন" },
    73: { name: "Al-Muzzammil", banglaName: "আল-মুজাম্মিল", meaning: "The Enwrapped One", banglaMeaning: "চাদরে মোড়া" },
    74: { name: "Al-Muddaththir", banglaName: "আল-মুদাস্সির", meaning: "The One Wrapped Up", banglaMeaning: "কাপড়ে মোড়া" },
    75: { name: "Al-Qiyamah", banglaName: "আল-কিয়ামা", meaning: "The Resurrection", banglaMeaning: "পুনরুত্থান" },
    76: { name: "Al-Insan", banglaName: "আল-ইনসান", meaning: "The Human", banglaMeaning: "মানুষ" },
    77: { name: "Al-Mursalat", banglaName: "আল-মুরসালাত", meaning: "The Emissaries", banglaMeaning: "পাঠানো" },
    78: { name: "An-Naba", banglaName: "আন-নাবা", meaning: "The Announcement", banglaMeaning: "খবর" },
    79: { name: "An-Nazi'at", banglaName: "আন-নাজিয়াত", meaning: "Those Who Tear Out", banglaMeaning: "টেনে বের করা" },
    80: { name: "Abasa", banglaName: "আবাসা", meaning: "He Frowned", banglaMeaning: "ভ্রূকুটি" },
    81: { name: "At-Takwir", banglaName: "আত-তাকভির", meaning: "The Folding Up", banglaMeaning: "সূর্য লুপ্তি" },
    82: { name: "Al-Infitar", banglaName: "আল-ইনফিতার", meaning: "The Cleaving", banglaMeaning: "বিভাজন" },
    83: { name: "Al-Mutaffifin", banglaName: "আল-মুতাফ্ফিফিন", meaning: "The Dealers in Fraud", banglaMেaning: "ওজনে কম দেওয়া" },
    84: { name: "Al-Inshiqaq", banglaName: "আল-ইনশিকাক", meaning: "The Splitting", banglaMeaning: "বিদীর্ণ" },
    85: { name: "Al-Buruj", banglaName: "আল-বুরুজ", meaning: "The Constellations", banglaMeaning: "নক্ষত্র" },
    86: { name: "At-Tariq", banglaName: "আত-তারিক", meaning: "The Night-Comer", banglaMeaning: "রাত্রিকালীন আগন্তুক" },
    87: { name: "Al-A'la", banglaName: "আল-আলা", meaning: "The Most High", banglaMeaning: "সর্বোচ্চ" },
    88: { name: "Al-Ghashiyah", banglaName: "আল-গাশিয়া", meaning: "The Overwhelming", banglaMeaning: "সংকট" },
    89: { name: "Al-Fajr", banglaName: "আল-ফাজর", meaning: "The Dawn", banglaMeaning: "ভোর" },
    90: { name: "Al-Balad", banglaName: "আল-বালাদ", meaning: "The City", banglaMeaning: "নগর" },
    91: { name: "Ash-Shams", banglaName: "আশ-শামস", meaning: "The Sun", banglaMeaning: "সূর্য" },
    92: { name: "Al-Lail", banglaName: "আল-লাইল", meaning: "The Night", banglaMeaning: "রাত" },
    93: { name: "Ad-Duha", banglaName: "আদ-দুহা", meaning: "The Morning Brightness", banglaMeaning: "সকালের আলো" },
    94: { name: "Ash-Sharh", banglaName: "আশ-শারাহ", meaning: "The Opening Up", banglaMeaning: "বিস্তৃত করা" },
    95: { name: "At-Tin", banglaName: "আত-তিন", meaning: "The Fig", banglaMeaning: "ডুমুর" },
    96: { name: "Al-'Alaq", banglaName: "আল-আলাক", meaning: "The Clinging Clot", banglaMeaning: "জমাট রক্ত" },
    97: { name: "Al-Qadr", banglaName: "আল-ক্বদর", meaning: "The Power", banglaMeaning: "শক্তি" },
    98: { name: "Al-Bayyinah", banglaName: "আল-বাইয়িনাহ", meaning: "The Clear Evidence", banglaMeaning: "স্পষ্ট প্রমাণ" },
    99: { name: "Az-Zalzalah", banglaName: "আজ-জালজালা", meaning: "The Earthquake", banglaMeaning: "ভূমিকম্প" },
    100: { name: "Al-'Adiyat", banglaName: "আল-আদিয়াত", meaning: "The Charging Steeds", banglaMeaning: "দৌড়ন্ত ঘোড়া" },
    101: { name: "Al-Qari'ah", banglaName: "আল-কারিয়া", meaning: "The Striking Hour", banglaMeaning: "প্রলয়ঘোষক" },
    102: { name: "At-Takathur", banglaName: "আত-তাকাসুর", meaning: "The Striving for More", banglaMeaning: "প্রাচুর্যের প্রতিযোগিতা" },
    103: { name: "Al-'Asr", banglaName: "আল-আসর", meaning: "The Time Period", banglaMeaning: "যুগ" },
    104: { name: "Al-Humazah", banglaName: "আল-হুমাজা", meaning: "The Slanderer", banglaMeaning: "পরনিন্দুক" },
    105: { name: "Al-Fil", banglaName: "আল-ফিল", meaning: "The Elephant", banglaMeaning: "হাতী" },
    106: { name: "Quraysh", banglaName: "কুরাইশ", meaning: "The Quraysh", banglaMeaning: "কুরাইশ" },
    107: { name: "Al-Ma'un", banglaName: "আল-মাউন", meaning: "The Small Kindnesses", banglaMeaning: "ছোট সহায়তা" },
    108: { name: "Al-Kawthar", banglaName: "আল-কাউসার", meaning: "The Abundance", banglaMeaning: "প্রাচুর্য" },
    109: { name: "Al-Kafirun", banglaName: "আল-কাফিরুন", meaning: "The Disbelievers", banglaMeaning: "অবিশ্বাসীরা" },
    110: { name: "An-Nasr", banglaName: "আন-নাসর", meaning: "The Help", banglaMeaning: "সাহায্য" },
    111: { name: "Al-Masad", banglaName: "আল-মাসাদ", meaning: "The Flame", banglaMeaning: "জ্বলন্ত আগুন" },
    112: { name: "Al-Ikhlas", banglaName: "আল-ইখলাস", meaning: "The Sincerity", banglaMeaning: "একত্ববাদ" },
    113: { name: "Al-Falaq", banglaName: "আল-ফালাক", meaning: "The Daybreak", banglaMeaning: "ভোরের আলো" },
    114: { name: "An-Nas", banglaName: "আন-নাস", meaning: "The People", banglaMeaning: "মানুষ" }
};

// Function to get Surah name by number
function getSurahName(surahNumber) {
    const surah = surahNamesBangla[surahNumber];
    return surah ? surah.name : `Surah ${surahNumber}`;
}

// Function to get Surah Bangla name by number
function getSurahBanglaName(surahNumber) {
    const surah = surahNamesBangla[surahNumber];
    return surah ? surah.banglaName : `সূরা ${surahNumber}`;
}

// Function to get Surah meaning
function getSurahMeaning(surahNumber) {
    const surah = surahNamesBangla[surahNumber];
    return surah ? surah.meaning : '';
}

// Function to get Surah Bangla meaning
function getSurahBanglaMeaning(surahNumber) {
    const surah = surahNamesBangla[surahNumber];
    return surah ? surah.banglaMeaning : '';
}

// Get complete Surah info
function getSurahInfo(surahNumber) {
    return surahNamesBangla[surahNumber] || null;
}
