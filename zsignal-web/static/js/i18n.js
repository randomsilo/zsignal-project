// Screen-label translations for the language dropdown.
//
// LOCALES lists the culture codes offered in the dropdown; each points at one
// language table in STRINGS (all the Arabic locales share "ar", and so on)
// and says whether the script is right-to-left.
//
// Tables marked `review: true` were machine-drafted and have NOT been checked
// by a native speaker -- have one check them before relying on them in the
// field. A missing key falls back to English. ks-Arab-IN has no Kashmiri
// table yet and uses Urdu (same script, widely read in Kashmir).
//
// usb_auto / no_device / import / export and the popup messages
// (action_failed .. clear_confirm) were machine-drafted in every table,
// English aside -- have a speaker check them too. In the messages, {0} and
// {1} are filled in by tf(): button labels (already translated) or text
// from the server, which stays as it is.
//
// RX / TX / PTT / GPIO / HEX are left as-is on purpose: they're radio and
// hardware terms operators recognize in any language.

var LOCALES = [
  ["am-ET", "am", false], ["ar-IL", "ar", true], ["ar-LB", "ar", true],
  ["ar-PS", "ar", true], ["ar-SD", "ar", true], ["ar-SO", "ar", true],
  ["ar-SS", "ar", true], ["ar-SY", "ar", true], ["ar-YE", "ar", true],
  ["bm-ML", "bm", false], ["en-IN", "en", false], ["en-NG", "en", false],
  ["en-PK", "en", false], ["en-SD", "en", false], ["en-SS", "en", false],
  ["en-US", "en", false], ["es-CO", "es", false], ["es-MX", "es", false],
  ["es-US", "es", false], ["fa-AF", "fa", true], ["fa-IR", "fa", true],
  ["fr-BF", "fr", false], ["fr-CD", "fr", false], ["fr-HT", "fr", false],
  ["fr-ML", "fr", false], ["fr-NE", "fr", false], ["ha-NE", "ha", false],
  ["ha-NG", "ha", false], ["he-IL", "he", true], ["hi-IN", "hi", false],
  ["ht-HT", "ht", false], ["ig-NG", "ig", false], ["km-KH", "km", false],
  ["ko-KP", "ko", false], ["ko-KR", "ko", false], ["ks-Arab-IN", "ur", true],
  ["ln-CD", "ln", false], ["my-MM", "my", false], ["om-ET", "om", false],
  ["ps-AF", "ps", true], ["ps-PK", "ps", true], ["ru-RU", "ru", false],
  ["ru-UA", "ru", false], ["so-SO", "so", false], ["sw-CD", "sw", false],
  ["th-TH", "th", false], ["ti-ET", "ti", false], ["uk-UA", "uk", false],
  ["ur-PK", "ur", true], ["yo-NG", "yo", false]
];

// Scripts other than Latin/Cyrillic: letter-spacing breaks Arabic joining and
// Thai/Khmer/Burmese clusters, and monospace fonts rarely cover them.
var COMPLEX_SCRIPT = { am: 1, ar: 1, fa: 1, he: 1, hi: 1, km: 1, ko: 1, my: 1, ps: 1, th: 1, ti: 1, ur: 1 };

var STRINGS = {
  en: {
    _name: "English",
    station: "STATION", echo_mode: "ECHO MODE", overwatch: "OVERWATCH", send: "SEND",
    listen: "LISTEN", settings: "SETTINGS", language: "LANGUAGE", transmit: "TRANSMIT",
    from: "FROM", to: "TO", optional: "OPTIONAL", structure: "STRUCTURE", message: "MESSAGE",
    message_ph: "Message to transmit...", messages: "MESSAGES", clear: "CLEAR",
    promote: "PROMOTE", promoted: "PROMOTED", unfiltered: "UNFILTERED",
    no_traffic: "-- NO TRAFFIC --", required: "FROM, TO and MESSAGE are required.",
    raw_payload: "RAW PAYLOAD", sent_log: "SENT LOG", hex_dump: "HEX DUMP",
    audio_device: "AUDIO DEVICE", ptt_serial: "PTT SERIAL PORT", ptt_pin: "PTT GPIO PIN",
    ptt_lead: "PTT LEAD DELAY", ptt_tail: "PTT TAIL DELAY", save: "SAVE", saved: "SAVED.",
    usb_auto: "USB AUTO", no_device: "NO DEVICE", import: "IMPORT", export: "EXPORT",
    action_failed: "{0} failed: {1}",
    echo_need_from: "Set {0} (your callsign) before turning on {1}.",
    echo_need_rx: "{0} needs the receiver: {1}",
    usb_off: "USB AUTO is off",
    usb_using: "Using {0}, PTT {1}",
    usb_none: "No device found. Missing: {0}",
    import_done: "Messages imported: {0}. Already in the log: {1}.",
    import_rows_skipped: "Rows skipped: {0}",
    clear_confirm: "Delete every sent and received message from the log? This can't be undone.\n\nUse {0} first to keep a copy."
  },
  es: {
    _name: "Español",
    station: "ESTACIÓN", echo_mode: "MODO ECO", overwatch: "PUESTO DE MANDO", send: "ENVIAR",
    listen: "ESCUCHAR", settings: "AJUSTES", language: "IDIOMA", transmit: "TRANSMITIR",
    from: "DE", to: "PARA", optional: "OPCIONAL", structure: "ESTRUCTURA", message: "MENSAJE",
    message_ph: "Mensaje a transmitir...", messages: "MENSAJES", clear: "BORRAR",
    promote: "DIFUNDIR", promoted: "DIFUNDIDO", unfiltered: "SIN FILTRO",
    no_traffic: "-- SIN TRÁFICO --", required: "DE, PARA y MENSAJE son obligatorios.",
    raw_payload: "DATOS SIN FORMATO", sent_log: "REGISTRO DE ENVÍOS", hex_dump: "VOLCADO HEX",
    audio_device: "DISPOSITIVO DE AUDIO", ptt_serial: "PUERTO SERIE PTT", ptt_pin: "PIN GPIO PTT",
    ptt_lead: "RETARDO PTT INICIAL", ptt_tail: "RETARDO PTT FINAL", save: "GUARDAR", saved: "GUARDADO.",
    usb_auto: "USB AUTO", no_device: "SIN DISPOSITIVO", import: "IMPORTAR", export: "EXPORTAR",
    action_failed: "Error en {0}: {1}",
    echo_need_from: "Escriba {0} (su indicativo) antes de activar {1}.",
    echo_need_rx: "{0} necesita el receptor: {1}",
    usb_off: "USB AUTO está desactivado",
    usb_using: "Usando {0}, PTT {1}",
    usb_none: "No se encontró ningún dispositivo. Falta: {0}",
    import_done: "Mensajes importados: {0}. Ya estaban en el registro: {1}.",
    import_rows_skipped: "Filas omitidas: {0}",
    clear_confirm: "¿Borrar todos los mensajes enviados y recibidos del registro? No se puede deshacer.\n\nUse {0} antes para guardar una copia."
  },
  fr: {
    _name: "Français",
    station: "STATION", echo_mode: "MODE ÉCHO", overwatch: "POSTE DE COMMANDEMENT", send: "ENVOYER",
    listen: "ÉCOUTER", settings: "PARAMÈTRES", language: "LANGUE", transmit: "TRANSMETTRE",
    from: "DE", to: "À", optional: "OPTIONNEL", structure: "STRUCTURE", message: "MESSAGE",
    message_ph: "Message à transmettre...", messages: "MESSAGES", clear: "EFFACER",
    promote: "DIFFUSER", promoted: "DIFFUSÉ", unfiltered: "SANS FILTRE",
    no_traffic: "-- AUCUN TRAFIC --", required: "DE, À et MESSAGE sont obligatoires.",
    raw_payload: "DONNÉES BRUTES", sent_log: "JOURNAL D'ENVOI", hex_dump: "VIDAGE HEX",
    audio_device: "PÉRIPHÉRIQUE AUDIO", ptt_serial: "PORT SÉRIE PTT", ptt_pin: "BROCHE GPIO PTT",
    ptt_lead: "DÉLAI PTT AVANT", ptt_tail: "DÉLAI PTT APRÈS", save: "ENREGISTRER", saved: "ENREGISTRÉ.",
    usb_auto: "USB AUTO", no_device: "AUCUN APPAREIL", import: "IMPORTER", export: "EXPORTER",
    action_failed: "Échec de {0} : {1}",
    echo_need_from: "Renseignez {0} (votre indicatif) avant d’activer {1}.",
    echo_need_rx: "{0} a besoin du récepteur : {1}",
    usb_off: "USB AUTO est désactivé",
    usb_using: "Utilise {0}, PTT {1}",
    usb_none: "Aucun appareil trouvé. Manquant : {0}",
    import_done: "Messages importés : {0}. Déjà dans le journal : {1}.",
    import_rows_skipped: "Lignes ignorées : {0}",
    clear_confirm: "Supprimer tous les messages envoyés et reçus du journal ? Action irréversible.\n\nUtilisez d’abord {0} pour en garder une copie."
  },
  ar: {
    _name: "العربية",
    station: "المحطة", echo_mode: "وضع الصدى", overwatch: "مركز القيادة", send: "إرسال",
    listen: "استماع", settings: "الإعدادات", language: "اللغة", transmit: "بث",
    from: "من", to: "إلى", optional: "اختياري", structure: "الهيكل", message: "الرسالة",
    message_ph: "الرسالة المراد بثها...", messages: "الرسائل", clear: "مسح",
    promote: "تعميم", promoted: "تم التعميم", unfiltered: "بدون تصفية",
    no_traffic: "-- لا توجد حركة --", required: "الحقول من وإلى والرسالة مطلوبة.",
    raw_payload: "بيانات خام", sent_log: "سجل المرسل", hex_dump: "تفريغ ست عشري",
    audio_device: "جهاز الصوت", ptt_serial: "منفذ PTT التسلسلي", ptt_pin: "منفذ GPIO للـ PTT",
    ptt_lead: "تأخير PTT قبل الصوت", ptt_tail: "تأخير PTT بعد الصوت", save: "حفظ", saved: "تم الحفظ.",
    usb_auto: "USB تلقائي", no_device: "لا يوجد جهاز", import: "استيراد", export: "تصدير",
    action_failed: "فشل {0}: {1}",
    echo_need_from: "أدخل {0} (رمز النداء الخاص بك) قبل تشغيل {1}.",
    echo_need_rx: "يحتاج {0} إلى جهاز الاستقبال: {1}",
    usb_off: "USB AUTO متوقف",
    usb_using: "يستخدم {0}، PTT {1}",
    usb_none: "لم يُعثر على جهاز. الناقص: {0}",
    import_done: "الرسائل المستوردة: {0}. الموجودة مسبقًا في السجل: {1}.",
    import_rows_skipped: "الصفوف المتخطاة: {0}",
    clear_confirm: "حذف كل الرسائل المرسلة والمستلمة من السجل؟ لا يمكن التراجع عن ذلك.\n\nاستخدم {0} أولًا للاحتفاظ بنسخة."
  },
  fa: {
    _name: "فارسی",
    station: "ایستگاه", echo_mode: "حالت پژواک", overwatch: "مرکز فرماندهی", send: "ارسال",
    listen: "گوش دادن", settings: "تنظیمات", language: "زبان", transmit: "مخابره",
    from: "از", to: "به", optional: "اختیاری", structure: "ساختار", message: "پیام",
    message_ph: "پیام برای مخابره...", messages: "پیام‌ها", clear: "پاک کردن",
    promote: "انتشار", promoted: "منتشر شد", unfiltered: "بدون فیلتر",
    no_traffic: "-- بدون ترافیک --", required: "فیلدهای از، به و پیام الزامی هستند.",
    raw_payload: "داده خام", sent_log: "گزارش ارسال‌ها", hex_dump: "نمایش هگز",
    audio_device: "دستگاه صوتی", ptt_serial: "درگاه سریال PTT", ptt_pin: "پین GPIO برای PTT",
    ptt_lead: "تأخیر PTT پیش از صدا", ptt_tail: "تأخیر PTT پس از صدا", save: "ذخیره", saved: "ذخیره شد.",
    usb_auto: "USB خودکار", no_device: "دستگاهی نیست", import: "وارد کردن", export: "صادر کردن",
    action_failed: "{0} ناموفق بود: {1}",
    echo_need_from: "پیش از روشن کردن {1}، {0} (نشانه تماس خود) را وارد کنید.",
    echo_need_rx: "{0} به گیرنده نیاز دارد: {1}",
    usb_off: "USB AUTO خاموش است",
    usb_using: "استفاده از {0}، PTT {1}",
    usb_none: "دستگاهی پیدا نشد. موارد ناموجود: {0}",
    import_done: "پیام‌های واردشده: {0}. از قبل در گزارش: {1}.",
    import_rows_skipped: "ردیف‌های ردشده: {0}",
    clear_confirm: "همه پیام‌های ارسالی و دریافتی از گزارش حذف شوند؟ این کار برگشت‌پذیر نیست.\n\nبرای نگه‌داشتن یک نسخه، ابتدا از {0} استفاده کنید."
  },
  ps: {
    _name: "پښتو", review: true,
    station: "سټیشن", echo_mode: "د انعکاس حالت", overwatch: "د قوماندې مرکز", send: "لېږل",
    listen: "اورېدل", settings: "امستنې", language: "ژبه", transmit: "خپرول",
    from: "له", to: "ته", optional: "اختیاري", structure: "جوړښت", message: "پیغام",
    message_ph: "د خپرولو پیغام...", messages: "پیغامونه", clear: "پاکول",
    promote: "عامول", promoted: "عام شو", unfiltered: "بې فلټره",
    no_traffic: "-- هېڅ تګ راتګ نشته --", required: "له، ته او پیغام اړین دي.",
    raw_payload: "خام معلومات", sent_log: "د لېږل شویو لاګ", hex_dump: "هیکس ښودنه",
    audio_device: "غږیزه وسیله", ptt_serial: "د PTT سریال پورټ", ptt_pin: "د PTT GPIO پن",
    ptt_lead: "د PTT مخکینی ځنډ", ptt_tail: "د PTT وروستی ځنډ", save: "خوندي کول", saved: "خوندي شو.",
    usb_auto: "USB اتومات", no_device: "وسیله نشته", import: "واردول", export: "صادرول",
    action_failed: "{0} ناکام شو: {1}",
    echo_need_from: "د {1} له چالانولو مخکې {0} (خپل کال‌ساین) ولیکئ.",
    echo_need_rx: "{0} اخیستونکي ته اړتیا لري: {1}",
    usb_off: "USB AUTO بند دی",
    usb_using: "{0} کاروي، PTT {1}",
    usb_none: "هیڅ وسیله ونه موندل شوه. نشته: {0}",
    import_done: "وارد شوي پیغامونه: {0}. دمخه په لاګ کې: {1}.",
    import_rows_skipped: "پرېښودل شوې کرښې: {0}",
    clear_confirm: "له لاګ څخه ټول لېږل شوي او ترلاسه شوي پیغامونه ړنګ شي؟ بېرته نه راګرځي.\n\nد یوې کاپي ساتلو لپاره لومړی {0} وکاروئ."
  },
  ur: {
    _name: "اردو",
    station: "اسٹیشن", echo_mode: "ایکو موڈ", overwatch: "کمانڈ مرکز", send: "بھیجیں",
    listen: "سنیں", settings: "ترتیبات", language: "زبان", transmit: "نشر کریں",
    from: "منجانب", to: "بنام", optional: "اختیاری", structure: "ڈھانچہ", message: "پیغام",
    message_ph: "نشر کرنے کے لیے پیغام...", messages: "پیغامات", clear: "صاف کریں",
    promote: "عام کریں", promoted: "عام کر دیا گیا", unfiltered: "بغیر فلٹر",
    no_traffic: "-- کوئی ٹریفک نہیں --", required: "منجانب، بنام اور پیغام ضروری ہیں۔",
    raw_payload: "خام ڈیٹا", sent_log: "بھیجے گئے پیغامات کا لاگ", hex_dump: "ہیکس ڈمپ",
    audio_device: "آڈیو ڈیوائس", ptt_serial: "PTT سیریل پورٹ", ptt_pin: "PTT GPIO پن",
    ptt_lead: "PTT ابتدائی تاخیر", ptt_tail: "PTT آخری تاخیر", save: "محفوظ کریں", saved: "محفوظ ہو گیا۔",
    usb_auto: "USB خودکار", no_device: "کوئی ڈیوائس نہیں", import: "درآمد", export: "برآمد",
    action_failed: "{0} ناکام: {1}",
    echo_need_from: "{1} آن کرنے سے پہلے {0} (اپنا کال سائن) درج کریں۔",
    echo_need_rx: "{0} کو ریسیور درکار ہے: {1}",
    usb_off: "USB AUTO بند ہے",
    usb_using: "{0} استعمال ہو رہا ہے، PTT {1}",
    usb_none: "کوئی ڈیوائس نہیں ملی۔ غائب: {0}",
    import_done: "درآمد شدہ پیغامات: {0}۔ پہلے سے لاگ میں: {1}۔",
    import_rows_skipped: "چھوڑی گئی قطاریں: {0}",
    clear_confirm: "لاگ سے تمام بھیجے اور موصول پیغامات حذف کریں؟ یہ واپس نہیں ہو سکتا۔\n\nنقل رکھنے کے لیے پہلے {0} استعمال کریں۔"
  },
  he: {
    _name: "עברית",
    station: "תחנה", echo_mode: "מצב הד", overwatch: "מרכז שליטה", send: "שליחה",
    listen: "האזנה", settings: "הגדרות", language: "שפה", transmit: "שידור",
    from: "מאת", to: "אל", optional: "אופציונלי", structure: "מבנה", message: "הודעה",
    message_ph: "הודעה לשידור...", messages: "הודעות", clear: "ניקוי",
    promote: "הפצה", promoted: "הופץ", unfiltered: "ללא סינון",
    no_traffic: "-- אין תעבורה --", required: "השדות מאת, אל והודעה הם חובה.",
    raw_payload: "נתונים גולמיים", sent_log: "יומן שליחה", hex_dump: "תצוגת הקס",
    audio_device: "התקן שמע", ptt_serial: "יציאה טורית ל-PTT", ptt_pin: "פין GPIO ל-PTT",
    ptt_lead: "השהיית PTT לפני", ptt_tail: "השהיית PTT אחרי", save: "שמירה", saved: "נשמר.",
    usb_auto: "USB אוטומטי", no_device: "אין התקן", import: "ייבוא", export: "ייצוא",
    action_failed: "{0} נכשל: {1}",
    echo_need_from: "יש למלא {0} (אות הקריאה שלך) לפני הפעלת {1}.",
    echo_need_rx: "{0} צריך את המקלט: {1}",
    usb_off: "USB AUTO כבוי",
    usb_using: "בשימוש: {0}, PTT {1}",
    usb_none: "לא נמצא התקן. חסר: {0}",
    import_done: "הודעות שיובאו: {0}. כבר ביומן: {1}.",
    import_rows_skipped: "שורות שדולגו: {0}",
    clear_confirm: "למחוק את כל ההודעות שנשלחו והתקבלו מהיומן? לא ניתן לבטל.\n\nכדי לשמור עותק, השתמשו קודם ב-{0}."
  },
  hi: {
    _name: "हिन्दी",
    station: "स्टेशन", echo_mode: "इको मोड", overwatch: "कमान केंद्र", send: "भेजें",
    listen: "सुनें", settings: "सेटिंग्स", language: "भाषा", transmit: "प्रसारित करें",
    from: "प्रेषक", to: "प्राप्तकर्ता", optional: "वैकल्पिक", structure: "संरचना", message: "संदेश",
    message_ph: "प्रसारित करने के लिए संदेश...", messages: "संदेश सूची", clear: "साफ़ करें",
    promote: "सभी को भेजें", promoted: "सभी को भेजा गया", unfiltered: "बिना फ़िल्टर",
    no_traffic: "-- कोई ट्रैफ़िक नहीं --", required: "प्रेषक, प्राप्तकर्ता और संदेश आवश्यक हैं।",
    raw_payload: "कच्चा डेटा", sent_log: "भेजे गए संदेशों का लॉग", hex_dump: "हेक्स डंप",
    audio_device: "ऑडियो डिवाइस", ptt_serial: "PTT सीरियल पोर्ट", ptt_pin: "PTT GPIO पिन",
    ptt_lead: "PTT प्रारंभिक विलंब", ptt_tail: "PTT अंतिम विलंब", save: "सहेजें", saved: "सहेजा गया।",
    usb_auto: "USB स्वचालित", no_device: "कोई डिवाइस नहीं", import: "आयात", export: "निर्यात",
    action_failed: "{0} विफल: {1}",
    echo_need_from: "{1} चालू करने से पहले {0} (अपना कॉल साइन) भरें।",
    echo_need_rx: "{0} के लिए रिसीवर आवश्यक है: {1}",
    usb_off: "USB AUTO बंद है",
    usb_using: "{0} उपयोग में, PTT {1}",
    usb_none: "कोई डिवाइस नहीं मिला। अनुपलब्ध: {0}",
    import_done: "आयात किए गए संदेश: {0}। पहले से लॉग में: {1}।",
    import_rows_skipped: "छोड़ी गई पंक्तियाँ: {0}",
    clear_confirm: "लॉग से सभी भेजे और प्राप्त संदेश हटाएँ? इसे पूर्ववत नहीं किया जा सकता।\n\nप्रति रखने के लिए पहले {0} का उपयोग करें।"
  },
  ru: {
    _name: "Русский",
    station: "СТАНЦИЯ", echo_mode: "РЕЖИМ ЭХО", overwatch: "ШТАБ", send: "ОТПРАВКА",
    listen: "ПРИЁМ", settings: "НАСТРОЙКИ", language: "ЯЗЫК", transmit: "ПЕРЕДАТЬ",
    from: "ОТ", to: "КОМУ", optional: "ДОПОЛНИТЕЛЬНО", structure: "СТРУКТУРА", message: "СООБЩЕНИЕ",
    message_ph: "Сообщение для передачи...", messages: "СООБЩЕНИЯ", clear: "ОЧИСТИТЬ",
    promote: "РАЗОСЛАТЬ", promoted: "РАЗОСЛАНО", unfiltered: "БЕЗ ФИЛЬТРА",
    no_traffic: "-- НЕТ ТРАФИКА --", required: "Поля ОТ, КОМУ и СООБЩЕНИЕ обязательны.",
    raw_payload: "НЕОБРАБОТАННЫЕ ДАННЫЕ", sent_log: "ЖУРНАЛ ОТПРАВКИ", hex_dump: "HEX-ДАМП",
    audio_device: "АУДИОУСТРОЙСТВО", ptt_serial: "ПОСЛЕДОВАТЕЛЬНЫЙ ПОРТ PTT", ptt_pin: "GPIO-ВЫВОД PTT",
    ptt_lead: "ЗАДЕРЖКА PTT ДО", ptt_tail: "ЗАДЕРЖКА PTT ПОСЛЕ", save: "СОХРАНИТЬ", saved: "СОХРАНЕНО.",
    usb_auto: "USB АВТО", no_device: "НЕТ УСТРОЙСТВА", import: "ИМПОРТ", export: "ЭКСПОРТ",
    action_failed: "Ошибка: {0} — {1}",
    echo_need_from: "Укажите {0} (ваш позывной), прежде чем включать {1}.",
    echo_need_rx: "Для {0} нужен приёмник: {1}",
    usb_off: "USB AUTO выключен",
    usb_using: "Используется {0}, PTT {1}",
    usb_none: "Устройство не найдено. Нет: {0}",
    import_done: "Импортировано сообщений: {0}. Уже в журнале: {1}.",
    import_rows_skipped: "Пропущено строк: {0}",
    clear_confirm: "Удалить из журнала все отправленные и принятые сообщения? Это нельзя отменить.\n\nЧтобы сохранить копию, сначала нажмите {0}."
  },
  uk: {
    _name: "Українська",
    station: "СТАНЦІЯ", echo_mode: "РЕЖИМ ЛУНИ", overwatch: "ШТАБ", send: "НАДСИЛАННЯ",
    listen: "ПРИЙОМ", settings: "НАЛАШТУВАННЯ", language: "МОВА", transmit: "ПЕРЕДАТИ",
    from: "ВІД", to: "КОМУ", optional: "ДОДАТКОВО", structure: "СТРУКТУРА", message: "ПОВІДОМЛЕННЯ",
    message_ph: "Повідомлення для передачі...", messages: "ПОВІДОМЛЕННЯ", clear: "ОЧИСТИТИ",
    promote: "РОЗІСЛАТИ", promoted: "РОЗІСЛАНО", unfiltered: "БЕЗ ФІЛЬТРА",
    no_traffic: "-- НЕМАЄ ТРАФІКУ --", required: "Поля ВІД, КОМУ та ПОВІДОМЛЕННЯ обов’язкові.",
    raw_payload: "НЕОБРОБЛЕНІ ДАНІ", sent_log: "ЖУРНАЛ НАДСИЛАННЯ", hex_dump: "HEX-ДАМП",
    audio_device: "АУДІОПРИСТРІЙ", ptt_serial: "ПОСЛІДОВНИЙ ПОРТ PTT", ptt_pin: "GPIO-ВИВІД PTT",
    ptt_lead: "ЗАТРИМКА PTT ДО", ptt_tail: "ЗАТРИМКА PTT ПІСЛЯ", save: "ЗБЕРЕГТИ", saved: "ЗБЕРЕЖЕНО.",
    usb_auto: "USB АВТО", no_device: "НЕМАЄ ПРИСТРОЮ", import: "ІМПОРТ", export: "ЕКСПОРТ",
    action_failed: "Помилка: {0} — {1}",
    echo_need_from: "Вкажіть {0} (ваш позивний), перш ніж вмикати {1}.",
    echo_need_rx: "Для {0} потрібен приймач: {1}",
    usb_off: "USB AUTO вимкнено",
    usb_using: "Використовується {0}, PTT {1}",
    usb_none: "Пристрій не знайдено. Немає: {0}",
    import_done: "Імпортовано повідомлень: {0}. Вже в журналі: {1}.",
    import_rows_skipped: "Пропущено рядків: {0}",
    clear_confirm: "Видалити з журналу всі надіслані й прийняті повідомлення? Це не можна скасувати.\n\nЩоб зберегти копію, спершу натисніть {0}."
  },
  ko: {
    _name: "한국어",
    station: "무선국", echo_mode: "에코 모드", overwatch: "지휘소", send: "보내기",
    listen: "수신", settings: "설정", language: "언어", transmit: "송신",
    from: "보낸 사람", to: "받는 사람", optional: "선택 사항", structure: "구조", message: "메시지",
    message_ph: "송신할 메시지...", messages: "메시지 목록", clear: "지우기",
    promote: "전체 전파", promoted: "전파됨", unfiltered: "필터 없음",
    no_traffic: "-- 트래픽 없음 --", required: "보낸 사람, 받는 사람, 메시지는 필수입니다.",
    raw_payload: "원시 데이터", sent_log: "송신 기록", hex_dump: "16진 덤프",
    audio_device: "오디오 장치", ptt_serial: "PTT 시리얼 포트", ptt_pin: "PTT GPIO 핀",
    ptt_lead: "PTT 선행 지연", ptt_tail: "PTT 후행 지연", save: "저장", saved: "저장됨.",
    usb_auto: "USB 자동", no_device: "장치 없음", import: "가져오기", export: "내보내기",
    action_failed: "{0} 실패: {1}",
    echo_need_from: "{1}을(를) 켜기 전에 {0}(호출 부호)을(를) 입력하세요.",
    echo_need_rx: "{0}에는 수신기가 필요합니다: {1}",
    usb_off: "USB AUTO 꺼짐",
    usb_using: "사용 중: {0}, PTT {1}",
    usb_none: "장치를 찾을 수 없습니다. 없음: {0}",
    import_done: "가져온 메시지: {0}. 이미 로그에 있음: {1}.",
    import_rows_skipped: "건너뛴 행: {0}",
    clear_confirm: "로그에서 보내고 받은 모든 메시지를 삭제할까요? 되돌릴 수 없습니다.\n\n사본을 보관하려면 먼저 {0}을(를) 사용하세요."
  },
  th: {
    _name: "ไทย",
    station: "สถานี", echo_mode: "โหมดเสียงสะท้อน", overwatch: "ศูนย์บัญชาการ", send: "ส่ง",
    listen: "ฟัง", settings: "การตั้งค่า", language: "ภาษา", transmit: "ส่งสัญญาณ",
    from: "จาก", to: "ถึง", optional: "ไม่บังคับ", structure: "โครงสร้าง", message: "ข้อความ",
    message_ph: "ข้อความที่จะส่ง...", messages: "ข้อความทั้งหมด", clear: "ล้าง",
    promote: "กระจายข่าว", promoted: "กระจายแล้ว", unfiltered: "ไม่กรอง",
    no_traffic: "-- ไม่มีการรับส่ง --", required: "ต้องกรอก จาก ถึง และข้อความ",
    raw_payload: "ข้อมูลดิบ", sent_log: "บันทึกการส่ง", hex_dump: "ข้อมูลฐานสิบหก",
    audio_device: "อุปกรณ์เสียง", ptt_serial: "พอร์ตอนุกรม PTT", ptt_pin: "ขา GPIO ของ PTT",
    ptt_lead: "หน่วงเวลา PTT ก่อน", ptt_tail: "หน่วงเวลา PTT หลัง", save: "บันทึก", saved: "บันทึกแล้ว",
    usb_auto: "USB อัตโนมัติ", no_device: "ไม่พบอุปกรณ์", import: "นำเข้า", export: "ส่งออก",
    action_failed: "{0} ล้มเหลว: {1}",
    echo_need_from: "กรอก {0} (สัญญาณเรียกขานของคุณ) ก่อนเปิด {1}",
    echo_need_rx: "{0} ต้องใช้เครื่องรับ: {1}",
    usb_off: "USB AUTO ปิดอยู่",
    usb_using: "ใช้ {0}, PTT {1}",
    usb_none: "ไม่พบอุปกรณ์ ขาด: {0}",
    import_done: "นำเข้าข้อความ: {0} มีอยู่ในบันทึกแล้ว: {1}",
    import_rows_skipped: "แถวที่ข้าม: {0}",
    clear_confirm: "ลบข้อความที่ส่งและรับทั้งหมดออกจากบันทึก? ไม่สามารถย้อนกลับได้\n\nใช้ {0} ก่อนเพื่อเก็บสำเนา"
  },
  km: {
    _name: "ខ្មែរ", review: true,
    station: "ស្ថានីយ៍", echo_mode: "របៀបបន្ទរ", overwatch: "មជ្ឈមណ្ឌលបញ្ជា", send: "ផ្ញើ",
    listen: "ស្តាប់", settings: "ការកំណត់", language: "ភាសា", transmit: "បញ្ជូន",
    from: "ពី", to: "ទៅ", optional: "ជម្រើស", structure: "រចនាសម្ព័ន្ធ", message: "សារ",
    message_ph: "សារដែលត្រូវបញ្ជូន...", messages: "សារទាំងអស់", clear: "សម្អាត",
    promote: "ផ្សព្វផ្សាយ", promoted: "បានផ្សព្វផ្សាយ", unfiltered: "គ្មានតម្រង",
    no_traffic: "-- គ្មានចរាចរណ៍ --", required: "ត្រូវការ ពី ទៅ និងសារ។",
    raw_payload: "ទិន្នន័យដើម", sent_log: "កំណត់ហេតុផ្ញើ", hex_dump: "ទិន្នន័យ HEX",
    audio_device: "ឧបករណ៍សំឡេង", ptt_serial: "ច្រកសៀរៀល PTT", ptt_pin: "ជើង GPIO PTT",
    ptt_lead: "ពន្យារពេល PTT មុន", ptt_tail: "ពន្យារពេល PTT ក្រោយ", save: "រក្សាទុក", saved: "បានរក្សាទុក។",
    usb_auto: "USB ស្វ័យប្រវត្តិ", no_device: "គ្មានឧបករណ៍", import: "នាំចូល", export: "នាំចេញ",
    action_failed: "{0} បរាជ័យ៖ {1}",
    echo_need_from: "បញ្ចូល {0} (សញ្ញាហៅរបស់អ្នក) មុនបើក {1}។",
    echo_need_rx: "{0} ត្រូវការឧបករណ៍ទទួល៖ {1}",
    usb_off: "USB AUTO បានបិទ",
    usb_using: "កំពុងប្រើ {0}, PTT {1}",
    usb_none: "រកមិនឃើញឧបករណ៍។ ខ្វះ៖ {0}",
    import_done: "សារដែលបាននាំចូល៖ {0}។ មានក្នុងកំណត់ហេតុរួចហើយ៖ {1}។",
    import_rows_skipped: "ជួរដែលបានរំលង៖ {0}",
    clear_confirm: "លុបសារដែលបានផ្ញើ និងទទួលទាំងអស់ចេញពីកំណត់ហេតុ? មិនអាចត្រឡប់វិញបានទេ។\n\nប្រើ {0} ជាមុនសិន ដើម្បីរក្សាច្បាប់ចម្លង។"
  },
  my: {
    _name: "မြန်မာ", review: true,
    station: "စခန်း", echo_mode: "ပဲ့တင်မုဒ်", overwatch: "ကွပ်ကဲရေးဌာန", send: "ပို့ရန်",
    listen: "နားထောင်ရန်", settings: "ဆက်တင်များ", language: "ဘာသာစကား", transmit: "ထုတ်လွှင့်ရန်",
    from: "မှ", to: "သို့", optional: "ရွေးချယ်နိုင်", structure: "ဖွဲ့စည်းပုံ", message: "စာ",
    message_ph: "ထုတ်လွှင့်မည့်စာ...", messages: "စာများ", clear: "ရှင်းလင်းရန်",
    promote: "အားလုံးသို့ ဖြန့်ရန်", promoted: "ဖြန့်ပြီး", unfiltered: "စစ်ထုတ်မှုမရှိ",
    no_traffic: "-- အသွားအလာ မရှိ --", required: "မှ၊ သို့ နှင့် စာ လိုအပ်သည်။",
    raw_payload: "မူရင်းဒေတာ", sent_log: "ပို့ခဲ့သည့်မှတ်တမ်း", hex_dump: "HEX ဒမ့်",
    audio_device: "အသံကိရိယာ", ptt_serial: "PTT စီးရီးယယ်ပေါက်", ptt_pin: "PTT GPIO ပင်",
    ptt_lead: "PTT ရှေ့နှောင့်နှေးချိန်", ptt_tail: "PTT နောက်နှောင့်နှေးချိန်", save: "သိမ်းရန်", saved: "သိမ်းပြီး။",
    usb_auto: "USB အလိုအလျောက်", no_device: "စက်ပစ္စည်း မရှိ", import: "တင်သွင်းရန်", export: "ထုတ်ယူရန်",
    action_failed: "{0} မအောင်မြင်ပါ- {1}",
    echo_need_from: "{1} ကို မဖွင့်မီ {0} (သင့်ခေါ်ဆိုသင်္ကေတ) ကို ဖြည့်ပါ။",
    echo_need_rx: "{0} အတွက် လက်ခံစက် လိုအပ်သည်- {1}",
    usb_off: "USB AUTO ပိတ်ထားသည်",
    usb_using: "{0} ကို သုံးနေသည်၊ PTT {1}",
    usb_none: "စက်ပစ္စည်း မတွေ့ပါ။ မရှိသည်- {0}",
    import_done: "တင်သွင်းပြီးသော စာများ- {0}။ မှတ်တမ်းတွင် ရှိပြီးသား- {1}။",
    import_rows_skipped: "ကျော်ခဲ့သော အတန်းများ- {0}",
    clear_confirm: "မှတ်တမ်းမှ ပို့ထားသော နှင့် လက်ခံထားသော စာအားလုံးကို ဖျက်မလား။ ပြန်ပြင်၍ မရပါ။\n\nမိတ္တူသိမ်းရန် {0} ကို အရင်သုံးပါ။"
  },
  am: {
    _name: "አማርኛ", review: true,
    station: "ጣቢያ", echo_mode: "የማስተጋባት ሁነታ", overwatch: "የዕዝ ማዕከል", send: "ላክ",
    listen: "አዳምጥ", settings: "ቅንብሮች", language: "ቋንቋ", transmit: "አስተላልፍ",
    from: "ከ", to: "ለ", optional: "አማራጭ", structure: "መዋቅር", message: "መልእክት",
    message_ph: "የሚተላለፍ መልእክት...", messages: "መልእክቶች", clear: "አጽዳ",
    promote: "ለሁሉም አሰራጭ", promoted: "ተሰራጭቷል", unfiltered: "ያልተጣራ",
    no_traffic: "-- ምንም ትራፊክ የለም --", required: "ከ፣ ለ እና መልእክት ያስፈልጋሉ።",
    raw_payload: "ጥሬ መረጃ", sent_log: "የተላኩ መዝገብ", hex_dump: "ሄክስ ማሳያ",
    audio_device: "የድምፅ መሣሪያ", ptt_serial: "PTT ተከታታይ ወደብ", ptt_pin: "PTT GPIO ፒን",
    ptt_lead: "PTT የቅድሚያ መዘግየት", ptt_tail: "PTT የኋላ መዘግየት", save: "አስቀምጥ", saved: "ተቀምጧል።",
    usb_auto: "USB ራስ-ሰር", no_device: "መሣሪያ የለም", import: "አስመጣ", export: "ወደ ውጭ ላክ",
    action_failed: "{0} አልተሳካም፦ {1}",
    echo_need_from: "{1}ን ከማብራትዎ በፊት {0} (የጥሪ ምልክትዎን) ያስገቡ።",
    echo_need_rx: "{0} ተቀባይ ያስፈልገዋል፦ {1}",
    usb_off: "USB AUTO ጠፍቷል",
    usb_using: "{0} ጥቅም ላይ ነው፣ PTT {1}",
    usb_none: "ምንም መሣሪያ አልተገኘም። የጎደለ፦ {0}",
    import_done: "የገቡ መልእክቶች፦ {0}። ቀድሞ በመዝገቡ ውስጥ ያሉ፦ {1}።",
    import_rows_skipped: "የተዘለሉ ረድፎች፦ {0}",
    clear_confirm: "የተላኩና የደረሱ መልእክቶች ሁሉ ከመዝገቡ ይሰረዙ? መመለስ አይቻልም።\n\nቅጂ ለማስቀመጥ መጀመሪያ {0}ን ይጠቀሙ።"
  },
  ti: {
    _name: "ትግርኛ", review: true,
    station: "መደበር", echo_mode: "ኣገባብ ኣስተጋብኦ", overwatch: "ማእከል ትእዛዝ", send: "ስደድ",
    listen: "ስማዕ", settings: "ምድላዋት", language: "ቋንቋ", transmit: "ኣመሓላልፍ",
    from: "ካብ", to: "ናብ", optional: "ኣማራጺ", structure: "ኣቃውማ", message: "መልእኽቲ",
    message_ph: "ዝመሓላለፍ መልእኽቲ...", messages: "መልእኽትታት", clear: "ኣጽሪ",
    promote: "ንኹሉ ዘርግሕ", promoted: "ተዘርጊሑ", unfiltered: "ዘይተጻረየ",
    no_traffic: "-- ምንም ትራፊክ የለን --", required: "ካብ፣ ናብን መልእኽትን የድልዩ።",
    raw_payload: "ጥረ ሓበሬታ", sent_log: "መዝገብ ዝተላእኩ", hex_dump: "ሄክስ ምርኣይ",
    audio_device: "መሳርሒ ድምጺ", ptt_serial: "PTT ተኸታታሊ ወደብ", ptt_pin: "PTT GPIO ፒን",
    ptt_lead: "PTT ቅድሚ መዘግየቲ", ptt_tail: "PTT ድሕሪ መዘግየቲ", save: "ዓቅብ", saved: "ተዓቂቡ።",
    usb_auto: "USB ብርእሱ", no_device: "መሳርሒ የለን", import: "ኣእትው", export: "ኣውጽእ",
    action_failed: "{0} ኣይተዓወተን፦ {1}",
    echo_need_from: "{1} ቅድሚ ምውላዕኩም {0} (ናይ ጻውዒት ምልክትኩም) ኣእትዉ።",
    echo_need_rx: "{0} ተቐባሊ የድልዮ፦ {1}",
    usb_off: "USB AUTO ጠፊኡ ኣሎ",
    usb_using: "{0} ይጥቀም ኣሎ፣ PTT {1}",
    usb_none: "ዝኾነ መሳርሒ ኣይተረኽበን። ዝጎደለ፦ {0}",
    import_done: "ዝኣተዉ መልእኽትታት፦ {0}። ድሮ ኣብ መዝገብ ዘለዉ፦ {1}።",
    import_rows_skipped: "ዝተዘለሉ መስመራት፦ {0}",
    clear_confirm: "ኩሎም ዝተላእኩን ዝተቐበልኩምዎምን መልእኽትታት ካብ መዝገብ ይደምሰሱ ዶ? ክምለስ ኣይክእልን።\n\nቅዳሕ ንምዕቃብ ቅድም {0} ተጠቐሙ።"
  },
  om: {
    _name: "Afaan Oromoo", review: true,
    station: "BUUFATA", echo_mode: "HAALA SAGALEE DEEBII", overwatch: "WIIRTUU AJAJAA", send: "ERGI",
    listen: "DHAGEEFFADHU", settings: "QINDAA'INA", language: "AFAAN", transmit: "DABARSI",
    from: "IRRAA", to: "GARA", optional: "FILANNOO", structure: "CAASAA", message: "ERGAA",
    message_ph: "Ergaa dabarfamu...", messages: "ERGAAWWAN", clear: "QULQULLEESSI",
    promote: "HUNDAAF FACAASI", promoted: "FACAAFAMEERA", unfiltered: "HIN CALLAAFAMNE",
    no_traffic: "-- SOCHIIN HIN JIRU --", required: "IRRAA, GARA fi ERGAA barbaachisoo dha.",
    raw_payload: "ODEEFFANNOO DHEEDHII", sent_log: "GALMEE ERGAME", hex_dump: "AGARSIISA HEX",
    audio_device: "MEESHAA SAGALEE", ptt_serial: "KALLATTII SIRIIYAALAA PTT", ptt_pin: "PIINII GPIO PTT",
    ptt_lead: "TURTII PTT DURAA", ptt_tail: "TURTII PTT BOODAA", save: "OLKAA'I", saved: "OLKAA'AMEERA.",
    usb_auto: "USB OFUMAAN", no_device: "MEESHAAN HIN JIRU", import: "GALCHI", export: "BAASI",
    action_failed: "{0} hin milkoofne: {1}",
    echo_need_from: "{1} banuu keessan dura {0} (mallattoo waamicha keessanii) galchaa.",
    echo_need_rx: "{0} fudhataa barbaada: {1}",
    usb_off: "USB AUTO cufameera",
    usb_using: "{0} fayyadamaa jira, PTT {1}",
    usb_none: "Meeshaan hin argamne. Kan hin jirre: {0}",
    import_done: "Ergaawwan galfaman: {0}. Duraanuu galmee keessa jiran: {1}.",
    import_rows_skipped: "Tarreewwan irra darbaman: {0}",
    clear_confirm: "Ergaawwan ergamanii fi fudhataman hunda galmee irraa haqamu? Deebi'uu hin danda'u.\n\nGarbagalcha qabachuuf dura {0} fayyadamaa."
  },
  so: {
    _name: "Soomaali", review: true,
    station: "SALDHIG", echo_mode: "QAABKA CELCELINTA", overwatch: "XARUNTA TALISKA", send: "DIR",
    listen: "DHAGEYSO", settings: "DEJINTA", language: "LUQADDA", transmit: "GUDBI",
    from: "DIRAHA", to: "QAATAHA", optional: "IKHTIYAARI", structure: "QAAB-DHISMEED", message: "FARRIIN",
    message_ph: "Farriinta la gudbinayo...", messages: "FARRIIMAHA", clear: "TIRTIR",
    promote: "U FAAFI DHAMMAAN", promoted: "LA FAAFIYAY", unfiltered: "AAN LA SIFEYN",
    no_traffic: "-- WAX ISGAADHSIIN AH MA JIRO --", required: "DIRAHA, QAATAHA iyo FARRIINTA waa qasab.",
    raw_payload: "XOG CEYRIN", sent_log: "DIIWAANKA LA DIRAY", hex_dump: "MUUJINTA HEX",
    audio_device: "QALABKA CODKA", ptt_serial: "DEKEDDA TAXANAHA PTT", ptt_pin: "BIINKA GPIO PTT",
    ptt_lead: "DIB-U-DHIGIDDA PTT KA HOR", ptt_tail: "DIB-U-DHIGIDDA PTT KA DIB", save: "KAYDI", saved: "LA KAYDIYAY.",
    usb_auto: "USB TOOS", no_device: "QALAB MA JIRO", import: "SOO GELI", export: "U DHOOFI",
    action_failed: "{0} wuu fashilmay: {1}",
    echo_need_from: "Geli {0} (calaamaddaada wicitaanka) ka hor intaadan shidin {1}.",
    echo_need_rx: "{0} wuxuu u baahan yahay qaataha: {1}",
    usb_off: "USB AUTO waa dansan yahay",
    usb_using: "Waxaa la isticmaalayaa {0}, PTT {1}",
    usb_none: "Qalab lama helin. Waxaa maqan: {0}",
    import_done: "Farriimaha la soo geliyey: {0}. Horey diiwaanka ugu jiray: {1}.",
    import_rows_skipped: "Safafka laga booday: {0}",
    clear_confirm: "Ma tirtirtaa dhammaan farriimaha la diray iyo kuwa la helay ee diiwaanka? Dib looma celin karo.\n\nMarka hore isticmaal {0} si aad nuqul u hayso."
  },
  sw: {
    _name: "Kiswahili",
    station: "KITUO", echo_mode: "HALI YA MWANGWI", overwatch: "KITUO CHA AMRI", send: "TUMA",
    listen: "SIKILIZA", settings: "MIPANGILIO", language: "LUGHA", transmit: "RUSHA",
    from: "KUTOKA", to: "KWA", optional: "HIARI", structure: "MUUNDO", message: "UJUMBE",
    message_ph: "Ujumbe wa kurusha...", messages: "JUMBE", clear: "FUTA",
    promote: "SAMBAZA", promoted: "IMESAMBAZWA", unfiltered: "BILA KICHUJIO",
    no_traffic: "-- HAKUNA MAWASILIANO --", required: "KUTOKA, KWA na UJUMBE vinahitajika.",
    raw_payload: "DATA GHAFI", sent_log: "KUMBUKUMBU YA ZILIZOTUMWA", hex_dump: "ONYESHO LA HEX",
    audio_device: "KIFAA CHA SAUTI", ptt_serial: "MLANGO WA SERIAL WA PTT", ptt_pin: "PINI YA GPIO YA PTT",
    ptt_lead: "UCHELEWESHAJI WA PTT KABLA", ptt_tail: "UCHELEWESHAJI WA PTT BAADA", save: "HIFADHI", saved: "IMEHIFADHIWA.",
    usb_auto: "USB OTOMATIKI", no_device: "HAKUNA KIFAA", import: "INGIZA", export: "HAMISHA",
    action_failed: "{0} imeshindwa: {1}",
    echo_need_from: "Jaza {0} (alama yako ya mwito) kabla ya kuwasha {1}.",
    echo_need_rx: "{0} inahitaji kipokezi: {1}",
    usb_off: "USB AUTO imezimwa",
    usb_using: "Inatumia {0}, PTT {1}",
    usb_none: "Hakuna kifaa kilichopatikana. Kinachokosekana: {0}",
    import_done: "Jumbe zilizoingizwa: {0}. Tayari ziko kwenye kumbukumbu: {1}.",
    import_rows_skipped: "Safu zilizorukwa: {0}",
    clear_confirm: "Futa jumbe zote zilizotumwa na kupokelewa kwenye kumbukumbu? Haiwezi kutenduliwa.\n\nTumia {0} kwanza ili kuhifadhi nakala."
  },
  ha: {
    _name: "Hausa", review: true,
    station: "TASHA", echo_mode: "YANAYIN AMSA-KUWWA", overwatch: "CIBIYAR UMARNI", send: "AIKA",
    listen: "SAURARA", settings: "SAITUNA", language: "HARSHE", transmit: "WATSA",
    from: "DAGA", to: "ZUWA", optional: "NA ZAƁI", structure: "TSARI", message: "SAƘO",
    message_ph: "Saƙon da za a watsa...", messages: "SAƘONNI", clear: "SHAFE",
    promote: "YAƊA WA KOWA", promoted: "AN YAƊA", unfiltered: "BA TACE",
    no_traffic: "-- BABU ZIRGA-ZIRGA --", required: "DAGA, ZUWA da SAƘO wajibi ne.",
    raw_payload: "BAYANAN DANYE", sent_log: "RAJISTAR AIKAWA", hex_dump: "NUNIN HEX",
    audio_device: "NA'URAR SAUTI", ptt_serial: "TASHAR SERIAL NA PTT", ptt_pin: "FIL ƊIN GPIO NA PTT",
    ptt_lead: "JINKIRIN PTT KAFIN", ptt_tail: "JINKIRIN PTT BAYAN", save: "ADANA", saved: "AN ADANA.",
    usb_auto: "USB KAI-TSAYE", no_device: "BABU NA'URA", import: "SHIGO DA", export: "FITAR DA",
    action_failed: "{0} bai yi nasara ba: {1}",
    echo_need_from: "Shigar da {0} (alamar kiranka) kafin ka kunna {1}.",
    echo_need_rx: "{0} yana bukatar mai karɓa: {1}",
    usb_off: "USB AUTO a kashe yake",
    usb_using: "Ana amfani da {0}, PTT {1}",
    usb_none: "Ba a sami na'ura ba. Abin da ya ɓace: {0}",
    import_done: "Saƙonnin da aka shigo da su: {0}. Waɗanda dama suna cikin rajista: {1}.",
    import_rows_skipped: "Layukan da aka tsallake: {0}",
    clear_confirm: "A goge duk saƙonnin da aka aika da waɗanda aka karɓa daga rajista? Ba za a iya sokewa ba.\n\nYi amfani da {0} tukuna don ajiye kwafi."
  },
  yo: {
    _name: "Yorùbá", review: true,
    station: "IBÙDÓ", echo_mode: "IPÒ ÀTÚNSỌ", overwatch: "IBÙDÓ ÀṢẸ", send: "FI RÁNṢẸ́",
    listen: "GBỌ́", settings: "ÈTÒ", language: "ÈDÈ", transmit: "GBÉ JÁDE",
    from: "LÁTI", to: "SÍ", optional: "ÀṢÀYÀN", structure: "ÌGBÉKALẸ̀", message: "Ọ̀RỌ̀",
    message_ph: "Ọ̀rọ̀ tí a ó gbé jáde...", messages: "ÀWỌN Ọ̀RỌ̀", clear: "PA RẸ́",
    promote: "TÀN KÁ", promoted: "TI TÀN KÁ", unfiltered: "LÁÌSỌ́",
    no_traffic: "-- KÒ SÍ ÌBÁNISỌ̀RỌ̀ --", required: "LÁTI, SÍ àti Ọ̀RỌ̀ jẹ́ dandan.",
    raw_payload: "DÁTÀ AISE", sent_log: "ÀKỌSÍLẸ̀ ÌFIRÁNṢẸ́", hex_dump: "ÌFIHÀN HEX",
    audio_device: "ẸRỌ OHÙN", ptt_serial: "ÌBUDÓ SERIAL PTT", ptt_pin: "PIN GPIO PTT",
    ptt_lead: "ÌDÁDÚRÓ PTT ṢÁÁJÚ", ptt_tail: "ÌDÁDÚRÓ PTT LẸ́YÌN", save: "FI PAMỌ́", saved: "TI FI PAMỌ́.",
    usb_auto: "USB ALÁDÀÁṢIṢẸ́", no_device: "KÒ SÍ ẸRỌ", import: "GBÉ WỌLÉ", export: "GBÉ JÁDE",
    action_failed: "{0} kò ṣàṣeyọrí: {1}",
    echo_need_from: "Kọ {0} (àmì ìpè rẹ) kí o tó tan {1}.",
    echo_need_rx: "{0} nílò olùgbà: {1}",
    usb_off: "USB AUTO ti wà ní pípa",
    usb_using: "Ó ń lo {0}, PTT {1}",
    usb_none: "A kò rí ẹ̀rọ kankan. Èyí tí kò sí: {0}",
    import_done: "Àwọn ọ̀rọ̀ tí a gbé wọlé: {0}. Tí ó ti wà nínú àkọsílẹ̀ tẹ́lẹ̀: {1}.",
    import_rows_skipped: "Àwọn ìlà tí a fò: {0}",
    clear_confirm: "Ṣé kí a pa gbogbo ọ̀rọ̀ tí a fi ránṣẹ́ àti tí a gbà rẹ́ kúrò nínú àkọsílẹ̀? Kò ṣeé dá padà.\n\nLo {0} ná láti tọ́jú ẹ̀dà kan."
  },
  ig: {
    _name: "Igbo", review: true,
    station: "ỌDỤ", echo_mode: "ỌNỌDỤ NKWUGHACHI", overwatch: "ETITI NTUZIAKA", send: "ZIPU",
    listen: "GE NTỊ", settings: "NTỌALA", language: "ASỤSỤ", transmit: "ZIGA OZI",
    from: "SITE N'AKA", to: "NYE", optional: "NHỌRỌ", structure: "USORO", message: "OZI",
    message_ph: "Ozi a ga-eziga...", messages: "OZI NIILE", clear: "HICHAPỤ",
    promote: "GBASAA", promoted: "AGBASALA", unfiltered: "ENWEGHỊ NZACHA",
    no_traffic: "-- ENWEGHỊ OZI --", required: "SITE N'AKA, NYE na OZI dị mkpa.",
    raw_payload: "DATA NKỊTỊ", sent_log: "NDEKỌ OZI EZIGARA", hex_dump: "NGOSIPỤTA HEX",
    audio_device: "NGWA OLU", ptt_serial: "ỌDỤ SERIAL PTT", ptt_pin: "PIN GPIO PTT",
    ptt_lead: "IGBU OGE PTT TUPU", ptt_tail: "IGBU OGE PTT MGBE", save: "CHEKWAA", saved: "ECHEKWALA.",
    usb_auto: "USB AKPAAKA", no_device: "ENWEGHỊ NGWA", import: "BUBATA", export: "BUPỤ",
    action_failed: "{0} adaghị: {1}",
    echo_need_from: "Tinye {0} (akara oku gị) tupu ị gbanye {1}.",
    echo_need_rx: "{0} chọrọ ihe nnata: {1}",
    usb_off: "USB AUTO agbanyụrụ",
    usb_using: "Na-eji {0}, PTT {1}",
    usb_none: "Ahụghị ngwa ọ bụla. Ihe na-efu: {0}",
    import_done: "Ozi ebubatara: {0}. Ndị dị na ndekọ na mbụ: {1}.",
    import_rows_skipped: "Ahịrị a gafere: {0}",
    clear_confirm: "Hichapụ ozi niile ezipụrụ na ndị anatara na ndekọ? Enweghị ike ịgbanwe ya.\n\nJiri {0} mbụ iji chekwaa otu mbipụta."
  },
  ht: {
    _name: "Kreyòl ayisyen", review: true,
    station: "STASYON", echo_mode: "MÒD EKO", overwatch: "POS KÒMANDMAN", send: "VOYE",
    listen: "KOUTE", settings: "PARAMÈT", language: "LANG", transmit: "TRANSMÈT",
    from: "SOTI NAN", to: "POU", optional: "OPSYONÈL", structure: "ESTRIKTI", message: "MESAJ",
    message_ph: "Mesaj pou transmèt...", messages: "MESAJ YO", clear: "EFASE",
    promote: "DIFIZE", promoted: "LI DIFIZE", unfiltered: "SAN FILT",
    no_traffic: "-- PA GEN TRAFIK --", required: "SOTI NAN, POU ak MESAJ obligatwa.",
    raw_payload: "DONE BRIT", sent_log: "JOUNAL VOYE", hex_dump: "AFICHAJ HEX",
    audio_device: "APAREY ODYO", ptt_serial: "PÒ SERI PTT", ptt_pin: "PEN GPIO PTT",
    ptt_lead: "RETA PTT AVAN", ptt_tail: "RETA PTT APRE", save: "ANREJISTRE", saved: "LI ANREJISTRE.",
    usb_auto: "USB OTOMATIK", no_device: "PA GEN APAREY", import: "ENPÒTE", export: "EKSPÒTE",
    action_failed: "{0} echwe: {1}",
    echo_need_from: "Mete {0} (endikatif ou) anvan ou limen {1}.",
    echo_need_rx: "{0} bezwen reseptè a: {1}",
    usb_off: "USB AUTO fèmen",
    usb_using: "Ap itilize {0}, PTT {1}",
    usb_none: "Pa jwenn okenn aparèy. Sa ki manke: {0}",
    import_done: "Mesaj enpòte: {0}. Te deja nan jounal la: {1}.",
    import_rows_skipped: "Liy ki sote: {0}",
    clear_confirm: "Efase tout mesaj ki voye ak resevwa nan jounal la? Ou pa ka defèt sa.\n\nSèvi ak {0} anvan pou kenbe yon kopi."
  },
  ln: {
    _name: "Lingála", review: true,
    station: "STASIO", echo_mode: "LOLENGE YA KOZONGISA", overwatch: "ESIKA YA BOKONZI", send: "TINDA",
    listen: "YOKA", settings: "BIBONGISELI", language: "LOKÓTA", transmit: "TINDA NSANGO",
    from: "UTA", to: "EPAI YA", optional: "YA KOPONA", structure: "BOBONGISAMI", message: "NSANGO",
    message_ph: "Nsango ya kotinda...", messages: "MINSANGO", clear: "KOLONGOLA",
    promote: "PALANGANISA", promoted: "EPALANGANI", unfiltered: "KOZANGA KOPONA",
    no_traffic: "-- NSANGO MOKO TE --", required: "UTA, EPAI YA mpe NSANGO esengeli.",
    raw_payload: "BIYANO YA MBISU", sent_log: "BUKU YA MINSANGO ETINDAMI", hex_dump: "KOMONISA HEX",
    audio_device: "ESALELO YA MONGONGO", ptt_serial: "PORT SÉRIE PTT", ptt_pin: "PIN GPIO PTT",
    ptt_lead: "KOZELA PTT LIBOSO", ptt_tail: "KOZELA PTT SIMA", save: "KOBOMBA", saved: "EBOMBAMI.",
    usb_auto: "USB OTOMATIKI", no_device: "EKUWA EZALI TE", import: "KOKOTISA", export: "KOBIMISA",
    action_failed: "{0} elongi te: {1}",
    echo_need_from: "Koma {0} (elembo ya kobenga na yo) liboso ya kopelisa {1}.",
    echo_need_rx: "{0} esengeli na esimbi nsango: {1}",
    usb_off: "USB AUTO ekufi",
    usb_using: "Ezali kosalela {0}, PTT {1}",
    usb_none: "Ekuwa moko te emonani. Oyo ezangi: {0}",
    import_done: "Nsango oyo ekotisami: {0}. Oyo ezalaki kala na buku: {1}.",
    import_rows_skipped: "Milɔngɔ oyo ekatisami: {0}",
    clear_confirm: "Kolongola nsango nyonso oyo etindamaki mpe oyo ekɔmaki na buku? Ekoki kozonga te.\n\nSalela {0} liboso mpo na kobomba kopi."
  },
  bm: {
    _name: "Bamanankan", review: true,
    station: "STASIYON", echo_mode: "KAN SEGINNI COGO", overwatch: "KUNTIGIYA YƆRƆ", send: "CI",
    listen: "LAMƐN", settings: "LABƐNNI", language: "KAN", transmit: "LASE",
    from: "KA BƆ", to: "KA TA", optional: "SUGANDILI", structure: "SIGICOGO", message: "CIKAN",
    message_ph: "Cikan min bɛ ci...", messages: "CIKANW", clear: "A JOSI",
    promote: "A JƐNSƐN", promoted: "A JƐNSƐNNA", unfiltered: "SƆGƆLI T'A LA",
    no_traffic: "-- CIKAN T'A LA --", required: "KA BƆ, KA TA ani CIKAN ka kan ka sɛbɛn.",
    raw_payload: "KUNNAFONI KURA", sent_log: "CIKAN CILENW SƐBƐN", hex_dump: "HEX JIRALI",
    audio_device: "KUMAKAN MINƐN", ptt_serial: "PTT SERIAL DA", ptt_pin: "PTT GPIO PIN",
    ptt_lead: "PTT MAKƆNƆNI FƆLƆ", ptt_tail: "PTT MAKƆNƆNI LABAN", save: "A MARA", saved: "A MARALA.",
    usb_auto: "USB OTOMATIKI", no_device: "MINƐN TƐ YEN", import: "DONNI", export: "BƆLI",
    action_failed: "{0} ma se ka kɛ: {1}",
    echo_need_from: "{0} (i weleli taamasiyɛn) sɛbɛn sani i ka {1} mana.",
    echo_need_rx: "{0} mago bɛ minɛnminɛlan na: {1}",
    usb_off: "USB AUTO fagalen don",
    usb_using: "{0} bɛ baara la, PTT {1}",
    usb_none: "Minɛn si ma sɔrɔ. Min tɛ yen: {0}",
    import_done: "Cikan minnu donna: {0}. Minnu tun bɛ sɛbɛnni kɔnɔ kaban: {1}.",
    import_rows_skipped: "Siri minnu tɛmɛna: {0}",
    clear_confirm: "Cikan bɛɛ minnu cira ani minnu sɔrɔla, olu ka bɔ sɛbɛnni kɔnɔ wa? A tɛ se ka segin.\n\nA kopi marali kama, {0} kɛ fɔlɔ."
  }
};

var I18N_KEY = "zsignal.locale";
var currentLocale = "en-US";

function localeInfo(code) {
  for (var i = 0; i < LOCALES.length; i++) {
    if (LOCALES[i][0] === code) return { code: code, lang: LOCALES[i][1], rtl: LOCALES[i][2] };
  }
  return { code: "en-US", lang: "en", rtl: false };
}

// A button label to put inside a message. Scripts without capitals can't
// show it's a label by case (FROM, EXPORT), so it's quoted there instead.
function lbl(key) {
  var lang = localeInfo(currentLocale).lang, s = t(key);
  if (!COMPLEX_SCRIPT[lang]) return s;
  return /^(ar|fa|ps|ur)$/.test(lang) ? "«" + s + "»" : "“" + s + "”";
}

// t() with "{0}", "{1}", ... replaced by the arguments after the key.
function tf(key) {
  var args = arguments;
  return t(key).replace(/\{(\d+)\}/g, function (m, n) {
    var v = args[+n + 1];
    return v === undefined ? m : v;
  });
}

function t(key) {
  var table = STRINGS[localeInfo(currentLocale).lang] || STRINGS.en;
  return table[key] !== undefined ? table[key] : STRINGS.en[key];
}

// "العربية — سوريا (ar-SY)": language in its own name, region in that
// language when the browser knows it, code for the radio operator.
function localeLabel(code) {
  var info = localeInfo(code);
  var region = code.split("-").pop();
  var regionName = region;
  try { regionName = new Intl.DisplayNames([code, "en"], { type: "region" }).of(region) || region; }
  catch (e) { /* old browser or unknown locale */ }
  return STRINGS[info.lang]._name + " — " + regionName + " (" + code + ")";
}

// Apply the current locale: <html lang/dir>, and every element tagged with
// data-i18n (text) or data-i18n-ph (placeholder).
function applyLocale(code) {
  var info = localeInfo(code);
  currentLocale = info.code;
  var root = document.documentElement;
  // ks-Arab-IN borrows the Urdu table but keeps its own lang tag for fonts.
  root.lang = info.code;
  root.dir = info.rtl ? "rtl" : "ltr";
  root.classList.toggle("complex-script", !!COMPLEX_SCRIPT[info.lang]);
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) {
    el.placeholder = t(el.getAttribute("data-i18n-ph"));
  });
  try { localStorage.setItem(I18N_KEY, info.code); } catch (e) { /* storage blocked */ }
}

function savedLocale() {
  try { return localStorage.getItem(I18N_KEY) || "en-US"; } catch (e) { return "en-US"; }
}

function setupLanguageSelect(sel, onChange) {
  sel.innerHTML = "";
  LOCALES.forEach(function (l) {
    var opt = document.createElement("option");
    opt.value = l[0];
    opt.textContent = localeLabel(l[0]);
    opt.dir = l[2] ? "rtl" : "ltr";
    sel.appendChild(opt);
  });
  sel.value = localeInfo(savedLocale()).code;
  applyLocale(sel.value);
  sel.addEventListener("change", function () {
    applyLocale(sel.value);
    if (onChange) onChange();
  });
}
