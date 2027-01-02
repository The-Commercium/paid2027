// Two things around the kit: the questions people ask before they make a board, and the page with the free wallpapers.
// The words are the ones people type into a search box in each language: 'görselleri', 'à imprimer', 'zum Ausdrucken', '素材'.
import { KIT, type KitLang } from './kit.ts';

// head: the title in a list of search results. ask: what, how and when. wall: title, description, heading and first line of the wallpaper page.
type More = { head: string; ask: [string, string][]; wall: [title: string, about: string, h1: string, lead: string] };
export const MORE: Record<KitLang, More> = {
  en: { head: 'Free 2027 vision board printables: 24 pictures to print (PDF)', ask: [
    ['What is a vision board?', 'A board with pictures and words for the things you want, put where you see it every day. This kit does it with receipts: each one says the thing is already paid.'],
    ['How do I make one?', 'Print the PDF, cut out the receipts that are yours, add your own photos and words, and stick everything on one board. On a phone, use one as your lock screen.'],
    ['When is National Vision Board Day 2027?', 'Saturday 9 January 2027, the second Saturday of January. Any other day works just as well.']],
    wall: ['2027 vision board wallpapers: free lock screens for your phone', 'Twelve free 2027 lock screens for iPhone and Android: a receipt for the year you want, already paid. The keys, the trip, the savings. No sign-up.', 'Your 2027 vision board, on your lock screen.', 'Pick the receipt you want to see every morning. Tap it, save the picture and set it as your wallpaper.'] },
  es: { head: 'Imágenes para tu vision board 2027: 24 para imprimir, PDF gratis', ask: [
    ['¿Qué es un vision board?', 'Un tablero con imágenes y palabras de lo que quieres, puesto donde lo veas cada día. Aquí son recibos: cada uno dice que ya está pagado.'],
    ['¿Cómo se hace?', 'Imprime el PDF, recorta los recibos que son tuyos, añade tus fotos y tus frases y pégalo todo en un tablero. En el teléfono, úsalo como fondo de pantalla.'],
    ['¿Cuándo se hace?', 'Cuando quieras. Mucha gente lo hace en las primeras semanas de enero.']],
    wall: ['Fondos de pantalla para manifestar 2027: vision board gratis', 'Doce fondos de pantalla 2027 para iPhone y Android: un recibo del año que quieres, ya pagado. Las llaves, el viaje, los ahorros. Gratis y sin registro.', 'Tu vision board 2027, en la pantalla de bloqueo.', 'Elige el recibo que quieres ver cada mañana. Tócalo, guarda la imagen y ponla de fondo.'] },
  pt: { head: 'Imagens para vision board 2027: 24 para imprimir, PDF grátis', ask: [
    ['O que é um vision board?', 'Um quadro com imagens e palavras do que você quer, num lugar que você vê todo dia. Aqui são recibos: cada um diz que já está pago.'],
    ['Como fazer?', 'Imprima o PDF, recorte os recibos que são seus, junte suas fotos e frases e cole tudo num quadro. No celular, use como papel de parede.'],
    ['Quando fazer?', 'Quando quiser. Muita gente faz nas primeiras semanas de janeiro.']],
    wall: ['Papel de parede vision board 2027: grátis para celular', 'Doze papéis de parede 2027 para iPhone e Android: um recibo do ano que você quer, já pago. As chaves, a viagem, a reserva. Grátis e sem cadastro.', 'Seu vision board 2027, na tela de bloqueio.', 'Escolha o recibo que você quer ver toda manhã. Toque nele, salve a imagem e use como papel de parede.'] },
  fr: { head: 'Vision board 2027 à imprimer : kit gratuit, 24 images en PDF', ask: [
    ['C’est quoi, un vision board ?', 'Un tableau avec les images et les mots de ce que tu veux, placé là où tu le vois chaque jour. Ici, ce sont des tickets : chacun dit que c’est déjà payé.'],
    ['Comment le faire ?', 'Imprime le PDF, découpe les tickets qui te ressemblent, ajoute tes photos et tes mots, et colle le tout sur un tableau. Sur ton téléphone, mets-en un en fond d’écran.'],
    ['Quand le faire ?', 'Quand tu veux. Beaucoup le font pendant les premières semaines de janvier.']],
    wall: ['Fond d’écran vision board 2027 : gratuit pour téléphone', 'Douze fonds d’écran 2027 pour iPhone et Android : un ticket de l’année que tu veux, déjà payé. Les clés, le voyage, l’épargne. Gratuit, sans inscription.', 'Ton vision board 2027, sur ton écran de verrouillage.', 'Choisis le ticket que tu veux voir chaque matin. Touche-le, enregistre l’image et mets-la en fond d’écran.'] },
  de: { head: 'Vision Board 2027 zum Ausdrucken: kostenlose Vorlage als PDF', ask: [
    ['Was ist ein Vision Board?', 'Eine Tafel mit Bildern und Worten für das, was du willst, dort, wo du sie jeden Tag siehst. Hier sind es Kassenbons: Auf jedem steht, dass es schon bezahlt ist.'],
    ['Wie macht man eins?', 'PDF ausdrucken, die passenden Bons ausschneiden, eigene Fotos und Worte dazulegen und alles auf eine Tafel kleben. Auf dem Handy wird ein Bon zum Sperrbildschirm.'],
    ['Wann macht man es?', 'Wann du willst. Viele machen es in den ersten Januarwochen.']],
    wall: ['Vision Board Hintergrundbild 2027: kostenlos fürs Handy', 'Zwölf Hintergrundbilder 2027 für iPhone und Android: ein Bon für das Jahr, das du willst, schon bezahlt. Der Schlüssel, die Reise, das Ersparte. Kostenlos, ohne Anmeldung.', 'Dein Vision Board 2027 auf dem Sperrbildschirm.', 'Such dir den Bon aus, den du jeden Morgen sehen willst. Antippen, Bild sichern, als Hintergrund einstellen.'] },
  it: { head: 'Vision board 2027 da stampare: kit gratis in PDF, 24 immagini', ask: [
    ['Che cos’è una vision board?', 'Una bacheca con le immagini e le parole di quello che vuoi, messa dove la vedi ogni giorno. Qui sono scontrini: ognuno dice che è già pagato.'],
    ['Come si fa?', 'Stampa il PDF, ritaglia gli scontrini che senti tuoi, aggiungi le tue foto e le tue parole e incolla tutto su una bacheca. Sul telefono, usane uno come sfondo.'],
    ['Quando si fa?', 'Quando vuoi. Molti la fanno nelle prime settimane di gennaio.']],
    wall: ['Sfondi vision board 2027: gratis per il telefono', 'Dodici sfondi 2027 per iPhone e Android: uno scontrino dell’anno che vuoi, già pagato. Le chiavi, il viaggio, i risparmi. Gratis e senza registrazione.', 'La tua vision board 2027, sulla schermata di blocco.', 'Scegli lo scontrino che vuoi vedere ogni mattina. Toccalo, salva l’immagine e impostala come sfondo.'] },
  tr: { head: '2027 vision board görselleri: 24 hazır fiş, ücretsiz PDF', ask: [
    ['Vision board nedir?', 'İstediklerinin resimlerini ve sözlerini bir araya getirip her gün göreceğin yere koyduğun pano. Hayal panosu da deniyor. Burada hepsi birer fiş: her birinde ödendiği yazıyor.'],
    ['Vision board nasıl yapılır?', 'PDF’i yazdır, sana ait olan fişleri kes, kendi fotoğraflarını ve sözlerini ekle, hepsini bir panoya yapıştır. Telefonda duvar kağıdı olarak da kullanabilirsin.'],
    ['Ne zaman yapılır?', 'Ne zaman istersen. Birçok kişi ocağın ilk haftalarında yapıyor.']],
    wall: ['2027 manifest duvar kağıdı: telefona ücretsiz vision board', 'iPhone ve Android için on iki ücretsiz 2027 duvar kağıdı: istediğin yılın fişi, çoktan ödenmiş. Evin anahtarı, seyahat, birikim. Üyelik yok.', '2027 vision board’un kilit ekranında.', 'Her sabah görmek istediğin fişi seç. Dokun, resmi kaydet, duvar kağıdı yap.'] },
  pl: { head: 'Vision board 2027 do druku: mapa marzeń za darmo, PDF', ask: [
    ['Co to jest vision board?', 'Tablica ze zdjęciami i słowami o tym, czego chcesz, w miejscu, które widzisz codziennie. Po polsku mówi się też mapa marzeń. Tutaj to paragony: na każdym jest napisane, że już zapłacone.'],
    ['Jak ją zrobić?', 'Wydrukuj PDF, wytnij swoje paragony, dodaj własne zdjęcia i słowa i przyklej wszystko na tablicy. W telefonie ustaw jeden jako tapetę.'],
    ['Kiedy ją zrobić?', 'Kiedy chcesz. Wiele osób robi ją w pierwszych tygodniach stycznia.']],
    wall: ['Tapety vision board 2027: za darmo na telefon', 'Dwanaście tapet na 2027 rok, na iPhone’a i Androida: paragon na rok, którego chcesz, już zapłacony. Klucze, podróż, oszczędności. Bez rejestracji.', 'Twoja mapa marzeń 2027 na ekranie blokady.', 'Wybierz paragon, który chcesz widzieć każdego ranka. Dotknij, zapisz obraz i ustaw jako tapetę.'] },
  nl: { head: 'Vision board 2027 printen: gratis kit in pdf, 24 afbeeldingen', ask: [
    ['Wat is een vision board?', 'Een bord met beelden en woorden van wat je wilt, op een plek waar je het elke dag ziet. Hier zijn het kassabonnen: op elke bon staat dat het al betaald is.'],
    ['Hoe maak je er een?', 'Print de pdf, knip de bonnen uit die bij jou horen, leg je eigen foto’s en woorden erbij en plak alles op een bord. Op je telefoon wordt een bon je achtergrond.'],
    ['Wanneer maak je het?', 'Wanneer je wilt. Veel mensen doen het in de eerste weken van januari.']],
    wall: ['Vision board achtergrond 2027: gratis voor je telefoon', 'Twaalf achtergronden voor 2027, voor iPhone en Android: een bon voor het jaar dat jij wilt, al betaald. De sleutels, de reis, het spaargeld. Zonder account.', 'Jouw vision board 2027 op je vergrendelscherm.', 'Kies de bon die je elke ochtend wilt zien. Tik erop, bewaar de afbeelding en stel die in als achtergrond.'] },
  ja: { head: 'ビジョンボードの無料素材：2027年のレシート24枚（PDF）', ask: [
    ['ビジョンボードとは？', '叶えたいことの写真や言葉を集めて、毎日目に入る場所に置くボードです。このキットではそれがレシートになっていて、どれも「支払い済み」です。'],
    ['作り方は？', 'PDFを印刷し、自分に合うレシートを切り取り、写真や言葉を足して、1枚のボードに貼るだけ。スマホなら待ち受けにも使えます。'],
    ['いつ作る？', 'いつでも大丈夫。1月の最初の数週間に作る人が多いです。']],
    wall: ['2027年の待ち受け画像、無料：レシートのビジョンボード壁紙', 'iPhoneとAndroid用の2027年スマホ壁紙12枚。叶えたい一年のレシートが、もう支払い済み。家の鍵、旅行、貯金。無料、登録不要。', '2027年のビジョンボードを、待ち受けに。', '毎朝見たいレシートを選んでください。タップして画像を保存し、壁紙に設定するだけ。'] },
  ko: { head: '2027 비전보드 이미지 무료: 인쇄용 영수증 24장 PDF', ask: [
    ['비전보드란?', '원하는 것의 사진과 글을 모아 매일 보이는 곳에 두는 보드예요. 이 키트에서는 영수증으로 만들어요. 한 장 한 장 이미 결제 완료라고 적혀 있어요.'],
    ['어떻게 만드나요?', 'PDF를 인쇄하고, 내 영수증을 오려서, 내 사진과 글을 더해 보드 하나에 붙이세요. 휴대폰에서는 배경화면으로 쓸 수 있어요.'],
    ['언제 만드나요?', '언제든 좋아요. 1월 첫 몇 주에 만드는 사람이 많아요.']],
    wall: ['2027 배경화면 무료: 비전보드 영수증 잠금화면', 'iPhone과 Android용 2027 배경화면 12장. 원하는 한 해의 영수증이 이미 결제 완료. 집 열쇠, 여행, 저축. 무료, 가입 없음.', '2027 비전보드를 잠금화면에.', '매일 아침 보고 싶은 영수증을 고르세요. 누르고, 이미지를 저장하고, 배경화면으로 설정하면 끝.'] },
  zh: { head: '2027 願景板素材免費下載：24 張可列印收據 PDF', ask: [
    ['願景板是什麼？', '把想要的事物的照片和文字放在同一塊板子上，擺在每天看得到的地方。這裡用的是收據：每一張都寫著已付清。'],
    ['願景板怎麼做？', '把 PDF 印出來，剪下屬於你的收據，加上自己的照片和文字，全部貼到一塊板子上。也可以當手機桌布。'],
    ['什麼時候做？', '什麼時候都可以。很多人在一月的頭幾個星期做。']],
    wall: ['2027 手機桌布免費下載：顯化願望的願景板收據', '十二張 2027 手機桌布，iPhone 和 Android 都能用：你想要的一年，一張已付清的收據。鑰匙、旅行、存款。免費，免註冊。', '把 2027 願景板放上鎖定畫面。', '選一張你每天早上想看到的收據。點一下，儲存圖片，設成桌布。'] },
  th: { head: 'Vision board 2027 ฟรี: รูปใบเสร็จ 24 ใบ พิมพ์ได้ (PDF)', ask: [
    ['Vision board คืออะไร', 'บอร์ดที่รวมรูปและคำของสิ่งที่คุณอยากได้ วางไว้ในที่ที่เห็นทุกวัน ชุดนี้ใช้ใบเสร็จ ทุกใบเขียนว่าจ่ายแล้ว'],
    ['ทำอย่างไร', 'พิมพ์ไฟล์ PDF ตัดใบที่เป็นของคุณ ใส่รูปและคำของตัวเอง แล้วแปะทั้งหมดบนบอร์ดเดียว ในมือถือใช้เป็นวอลเปเปอร์ได้'],
    ['ทำเมื่อไรดี', 'เมื่อไรก็ได้ หลายคนทำในช่วงสัปดาห์แรก ๆ ของเดือนมกราคม']],
    wall: ['วอลเปเปอร์มือถือปี 2570 ฟรี: vision board 2027', 'วอลเปเปอร์ปี 2570 สิบสองแบบ สำหรับ iPhone และ Android ใบเสร็จของปีที่คุณอยากได้ จ่ายครบแล้ว ทั้งกุญแจบ้าน ทริป และเงินเก็บ ฟรี ไม่ต้องสมัคร', 'วิชันบอร์ด 2027 บนหน้าจอล็อกของคุณ', 'เลือกใบเสร็จที่อยากเห็นทุกเช้า แตะ บันทึกรูป แล้วตั้งเป็นวอลเปเปอร์'] },
  id: { head: 'Vision board 2027 gratis: 24 gambar siap cetak (PDF)', ask: [
    ['Apa itu vision board?', 'Papan berisi gambar dan kata tentang hal yang kamu mau, ditaruh di tempat yang kamu lihat setiap hari. Di sini bentuknya struk: setiap struk bilang semuanya sudah lunas.'],
    ['Bagaimana cara membuatnya?', 'Cetak PDF-nya, gunting struk yang cocok buatmu, tambahkan foto dan kata-katamu, lalu tempel semuanya di satu papan. Di HP, pakai sebagai wallpaper.'],
    ['Kapan membuatnya?', 'Kapan saja. Banyak orang membuatnya di minggu-minggu pertama Januari.']],
    wall: ['Wallpaper vision board 2027: gratis untuk HP', 'Dua belas wallpaper 2027 untuk iPhone dan Android: struk untuk tahun yang kamu mau, sudah lunas. Kunci rumah, liburan, tabungan. Gratis, tanpa daftar.', 'Vision board 2027 di layar kuncimu.', 'Pilih struk yang mau kamu lihat setiap pagi. Ketuk, simpan gambarnya, lalu jadikan wallpaper.'] },
  ar: { head: 'فيجن بورد 2027 للطباعة: 24 صورة مجانًا (PDF)', ask: [
    ['ما هو الفيجن بورد؟', 'لوحة تجمع صور وكلمات ما تريده، وتضعها حيث تراها كل يوم. هنا هي إيصالات، وكل إيصال مكتوب عليه أنه مدفوع.'],
    ['كيف أصنعه؟', 'اطبع ملف PDF، وقصّ الإيصالات التي تخصك، وأضف صورك وكلماتك، ثم ألصق كل شيء على لوحة واحدة. وعلى الجوال استعمل واحدًا كخلفية.'],
    ['متى أصنعه؟', 'في أي وقت. كثيرون يصنعونه في الأسابيع الأولى من يناير.']],
    wall: ['خلفيات 2027 للجوال: فيجن بورد مجانًا', 'اثنتا عشرة خلفية 2027 للآيفون والأندرويد: إيصال للسنة التي تريدها، مدفوع بالكامل. مفتاح البيت والسفر والمدخرات. مجانًا وبلا تسجيل.', 'فيجن بورد 2027 على شاشة القفل.', 'اختر الإيصال الذي تريد أن تراه كل صباح. المسه واحفظ الصورة واجعلها خلفية.'] },
};
export const wallPage = (l: KitLang) => (l === 'en' ? '/vision-board-wallpaper-2027' : `/${l}/vision-board-wallpaper-2027`);
export const wallPages = Object.fromEntries((Object.keys(KIT) as KitLang[]).map((l) => [l === 'zh' ? 'zh-Hant' : l, wallPage(l)]));
