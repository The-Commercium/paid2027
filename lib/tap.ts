import type { HomeLang } from './home.ts';

// The six keys of the till. One tap prints a receipt. Most visitors come from a short film and have no link at hand.
export const TAPS = [
  { id: 'home', usd: 24_000, due: '2027-12-18' }, { id: 'car', usd: 9_000, due: '2027-11-06' }, { id: 'japan', usd: 3_800, due: '2027-10-04' },
  { id: 'sea', usd: 900, due: '2027-08-07' }, { id: 'rings', usd: 12_000, due: '2027-09-18' }, { id: 'laptop', usd: 1_100, due: '2027-06-05' },
] as const;
export type Tap = (typeof TAPS)[number];

// What the six things cost elsewhere: roughly, and round. Somebody who knows the real price types it in.
const RATE: Record<string, number> = { USD: 1, EUR: .86, GBP: .75, TRY: 43, CAD: 1.38, AUD: 1.5, JPY: 155, INR: 89, BRL: 5.4, CHF: .8, SEK: 9.5, PLN: 3.6, KRW: 1_450, TWD: 31.5, PHP: 59, IDR: 16_600, THB: 32.5, VND: 26_300, BDT: 122, PKR: 281, AED: 3.67, SAR: 3.75, UAH: 42, RON: 4.4, MXN: 18.5 };
export function tapPrice(usd: number, currency: string): number {
  const n = usd * (RATE[currency] ?? 1), step = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / step) * step;
}

// ask, the six keys, the names on the paper (the trip to Japan has its name in lib/paper), and how to keep a picture where a browser cannot save files.
const KEYS = ['ask', 'home', 'car', 'japan', 'sea', 'rings', 'laptop', 'homeName', 'carName', 'seaName', 'ringsName', 'laptopName', 'hold'] as const;
const say = (...s: string[]) => Object.fromEntries(KEYS.map((k, i) => [k, s[i]])) as Record<(typeof KEYS)[number], string>;
export const TAP: Record<HomeLang, ReturnType<typeof say>> = {
  en: say('What do you want in 2027? Tap it.', 'Home', 'Car', 'Japan', 'Beach', 'Wedding', 'Laptop', 'The deposit on my own place', 'My own car', 'A week by the sea', 'Our wedding', 'A new laptop', 'Press and hold to save it, or take a screenshot.'),
  es: say('¿Qué quieres en 2027? Tócalo.', 'Casa', 'Coche', 'Japón', 'Playa', 'Boda', 'Portátil', 'La entrada de mi propia casa', 'Mi propio coche', 'Una semana en la playa', 'Nuestra boda', 'Un portátil nuevo', 'Mantén pulsado para guardar o haz una captura.'),
  pt: say('O que você quer em 2027? Toque.', 'Casa', 'Carro', 'Japão', 'Praia', 'Casamento', 'Notebook', 'A entrada da minha casa', 'Meu próprio carro', 'Uma semana na praia', 'Nosso casamento', 'Um notebook novo', 'Segure para salvar ou tire um print.'),
  fr: say('Tu veux quoi en 2027 ? Touche.', 'Maison', 'Voiture', 'Japon', 'Plage', 'Mariage', 'Ordi', 'L’apport pour mon chez-moi', 'Ma propre voiture', 'Une semaine à la mer', 'Notre mariage', 'Un nouvel ordinateur', 'Appuie longuement pour enregistrer ou fais une capture.'),
  de: say('Was willst du 2027? Tipp drauf.', 'Wohnung', 'Auto', 'Japan', 'Strand', 'Hochzeit', 'Laptop', 'Die Anzahlung für mein Zuhause', 'Mein eigenes Auto', 'Eine Woche am Meer', 'Unsere Hochzeit', 'Ein neuer Laptop', 'Zum Sichern gedrückt halten oder Screenshot machen.'),
  it: say('Cosa vuoi nel 2027? Toccalo.', 'Casa', 'Auto', 'Giappone', 'Mare', 'Nozze', 'Portatile', 'L’anticipo per casa mia', 'Un’auto tutta mia', 'Una settimana al mare', 'Il nostro matrimonio', 'Un portatile nuovo', 'Tieni premuto per salvare o fai uno screenshot.'),
  tr: say('2027’de ne istiyorsun? Dokun, bassın.', 'Ev', 'Araba', 'Japonya', 'Tatil', 'Düğün', 'Laptop', 'Kendi evimin peşinatı', 'Kendi arabam', 'Denizde bir hafta', 'Düğünümüz', 'Yeni laptop', 'Kaydetmek için basılı tut ya da ekran görüntüsü al.'),
  ja: say('2027年に欲しいものをタップ', '家', '車', '旅行', '海', '結婚式', 'パソコン', 'マイホームの頭金', '自分の車', '海辺で1週間', 'ふたりの結婚式', '新しいノートパソコン', '長押しで保存、またはスクリーンショットを撮ってください。'),
  ko: say('2027년에 원하는 것을 눌러 보세요', '집', '차', '일본', '바다', '결혼식', '노트북', '내 집 마련 계약금', '내 차', '바다에서 일주일', '우리 결혼식', '새 노트북', '길게 눌러 저장하거나 화면을 캡처하세요.'),
  zh: say('2027 年想要什麼？點一下', '房子', '車子', '日本', '海邊', '婚禮', '筆電', '自己房子的頭期款', '自己的車', '海邊度假一週', '我們的婚禮', '新筆電', '長按儲存，或直接截圖。'),
  fil: say('Ano ang gusto mo sa 2027? I-tap mo.', 'Bahay', 'Kotse', 'Japan', 'Beach', 'Kasal', 'Laptop', 'Down payment ng sariling bahay', 'Sariling kotse', 'Isang linggo sa beach', 'Ang kasal natin', 'Bagong laptop', 'Pindutin nang matagal para i-save, o mag-screenshot.'),
  id: say('Mau apa di 2027? Ketuk saja.', 'Rumah', 'Mobil', 'Jepang', 'Pantai', 'Nikah', 'Laptop', 'DP rumah sendiri', 'Mobil sendiri', 'Seminggu di pantai', 'Pernikahan kita', 'Laptop baru', 'Tekan lama untuk menyimpan, atau ambil tangkapan layar.'),
  th: say('ปี 2027 อยากได้อะไร แตะเลย', 'บ้าน', 'รถ', 'ญี่ปุ่น', 'ทะเล', 'แต่งงาน', 'โน้ตบุ๊ก', 'เงินดาวน์บ้านของตัวเอง', 'รถของตัวเอง', 'ไปทะเลหนึ่งสัปดาห์', 'งานแต่งงานของเรา', 'โน้ตบุ๊กเครื่องใหม่', 'กดค้างเพื่อบันทึก หรือแคปหน้าจอ'),
  vi: say('Bạn muốn gì năm 2027? Chạm vào.', 'Nhà', 'Xe hơi', 'Nhật Bản', 'Biển', 'Cưới', 'Laptop', 'Tiền trả trước cho căn nhà riêng', 'Chiếc xe của riêng mình', 'Một tuần ở biển', 'Đám cưới của mình', 'Laptop mới', 'Nhấn giữ để lưu, hoặc chụp màn hình.'),
  bn: say('২০২৭ সালে কী চান? ছুঁয়ে দিন।', 'বাড়ি', 'গাড়ি', 'জাপান', 'সমুদ্র', 'বিয়ে', 'ল্যাপটপ', 'নিজের বাড়ির ডাউন পেমেন্ট', 'নিজের গাড়ি', 'সমুদ্রের ধারে এক সপ্তাহ', 'আমাদের বিয়ে', 'নতুন ল্যাপটপ', 'সেভ করতে চেপে ধরে রাখুন, অথবা স্ক্রিনশট নিন।'),
  hi: say('2027 में क्या चाहिए? टैप करो।', 'घर', 'कार', 'जापान', 'समुद्र', 'शादी', 'लैपटॉप', 'अपने घर का डाउन पेमेंट', 'अपनी कार', 'समुद्र किनारे एक हफ़्ता', 'हमारी शादी', 'नया लैपटॉप', 'सेव करने के लिए दबाकर रखो, या स्क्रीनशॉट लो।'),
  ur: say('2027 میں کیا چاہیے؟ چھوئیں۔', 'گھر', 'گاڑی', 'جاپان', 'سمندر', 'شادی', 'لیپ ٹاپ', 'اپنے گھر کی ڈاؤن پیمنٹ', 'اپنی گاڑی', 'سمندر کنارے ایک ہفتہ', 'ہماری شادی', 'نیا لیپ ٹاپ', 'محفوظ کرنے کے لیے دبا کر رکھیں، یا اسکرین شاٹ لیں۔'),
  ar: say('ماذا تريد في 2027؟ المسه.', 'بيت', 'سيارة', 'اليابان', 'البحر', 'زفاف', 'لابتوب', 'الدفعة الأولى لبيتي', 'سيارتي الخاصة', 'أسبوع على البحر', 'حفل زفافنا', 'لابتوب جديد', 'اضغط مطولاً للحفظ، أو التقط صورة للشاشة.'),
  el: say('Τι θέλεις το 2027; Πάτησέ το.', 'Σπίτι', 'Αμάξι', 'Ιαπωνία', 'Θάλασσα', 'Γάμος', 'Λάπτοπ', 'Η προκαταβολή για δικό μου σπίτι', 'Δικό μου αμάξι', 'Μια εβδομάδα στη θάλασσα', 'Ο γάμος μας', 'Καινούργιο λάπτοπ', 'Κράτα πατημένο για αποθήκευση ή βγάλε στιγμιότυπο οθόνης.'),
  uk: say('Чого хочеш у 2027? Торкнись.', 'Дім', 'Авто', 'Японія', 'Море', 'Весілля', 'Ноутбук', 'Перший внесок за власне житло', 'Власне авто', 'Тиждень на морі', 'Наше весілля', 'Новий ноутбук', 'Утримуй, щоб зберегти, або зроби знімок екрана.'),
  ro: say('Ce vrei în 2027? Atinge.', 'Casă', 'Mașină', 'Japonia', 'Mare', 'Nuntă', 'Laptop', 'Avansul pentru casa mea', 'Mașina mea', 'O săptămână la mare', 'Nunta noastră', 'Un laptop nou', 'Ține apăsat ca să salvezi sau fă o captură de ecran.'),
  pl: say('Czego chcesz w 2027? Dotknij.', 'Dom', 'Auto', 'Japonia', 'Morze', 'Ślub', 'Laptop', 'Wkład własny na mieszkanie', 'Własne auto', 'Tydzień nad morzem', 'Nasz ślub', 'Nowy laptop', 'Przytrzymaj, żeby zapisać, albo zrób zrzut ekranu.'),
  nl: say('Wat wil je in 2027? Tik erop.', 'Huis', 'Auto', 'Japan', 'Strand', 'Bruiloft', 'Laptop', 'De aanbetaling voor mijn eigen huis', 'Mijn eigen auto', 'Een week aan zee', 'Onze bruiloft', 'Een nieuwe laptop', 'Houd ingedrukt om te bewaren, of maak een screenshot.'),
  sv: say('Vad vill du ha 2027? Tryck på det.', 'Hem', 'Bil', 'Japan', 'Strand', 'Bröllop', 'Laptop', 'Kontantinsatsen till mitt eget hem', 'Min egen bil', 'En vecka vid havet', 'Vårt bröllop', 'En ny laptop', 'Håll inne för att spara, eller ta en skärmbild.'),
};
