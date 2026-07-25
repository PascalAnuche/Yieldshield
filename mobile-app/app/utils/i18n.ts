/**
 * Lightweight i18n. The whole UI renders in the user's language (spec §9). English is the complete
 * base; ha/yo/ig are also complete so no visible string falls back to English. Dynamic content
 * (AI diagnosis text, user names, alert messages) carries its own language and is not keyed here.
 *
 * `translate(language, key, vars?)` interpolates `{name}`-style placeholders from `vars`.
 */

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { DiagnosisStatus, Language, UserRole } from '@shared/constants/ENUMS';

type Dictionary = Readonly<Record<string, string>>;

const en: Dictionary = {
  // Common / actions
  'common.back': 'Back',
  'common.view': 'View',
  'common.refresh': 'Refresh',
  'common.send': 'Send',
  'common.continue': 'Continue',
  'common.signOut': 'Sign out',
  'common.viewProfile': 'View profile',

  // Navigation
  'nav.home': 'Home',
  'nav.history': 'History',
  'nav.chat': 'Ask AI',
  'nav.alerts': 'Alerts',
  'nav.settings': 'Settings',
  'nav.profile': 'Profile',

  // Confidence
  'confidence.high': 'High Confidence',
  'confidence.moderate': 'Moderate Confidence',
  'confidence.low': 'Low Confidence — Seek Expert Advice',

  // Home
  'home.greet': 'Good morning',
  'home.diagSub': 'Photograph a crop, animal or fish',
  'home.recent': 'Recent checks',
  'home.seeAll': 'See all',
  'home.reminders': 'Reminders',
  'home.outbreak.title': 'Outbreak nearby',
  'home.outbreak.body': 'Fall armyworm reported near Kaduna',

  // Alerts
  'alerts.title': 'Alerts',
  'alerts.type.outbreak_alert': 'Outbreak Alert',
  'alerts.type.vaccination_reminder': 'Vaccination Reminder',
  'alerts.type.treatment_followup': 'Treatment Follow-up',
  'alerts.type.re_diagnosis': 'Re-check Reminder',
  'alerts.type.seasonal': 'Seasonal Tip',
  'alerts.type.system': 'YieldShield',
  'alerts.empty.headline': 'No alerts yet',
  'alerts.empty.body': 'Outbreak warnings, reminders, and seasonal tips will appear here.',

  // Diagnose
  'diagnose.title': 'Diagnose',
  'diagnose.cta': 'Diagnose Now',
  'diagnose.scan': 'Scan & Diagnose',
  'diagnose.scanHint': 'Point the camera and the AI diagnoses instantly.',
  'diagnose.pickCategory': 'Pick what to check',
  'diagnose.pickCategorySub': 'Choose a category to start',
  'diagnose.addPhotos': 'Add photos',
  'diagnose.tipLight': 'Good light',
  'diagnose.tipClose': 'Close-up',
  'diagnose.tipSteady': 'Hold steady',
  'diagnose.speciesLabel': 'Species or variety (optional)',
  'diagnose.speciesPlaceholder': 'e.g. Maize, Goat, Catfish',
  'diagnose.symptomsLabel': 'Symptoms (optional)',
  'diagnose.symptomsPlaceholder': 'Describe what you see',
  'diagnose.gateHint': 'Pick a category to start scanning.',
  'diagnose.analysing': 'Reading your photo…',
  'diagnose.analysingSub': 'Matching against thousands of known cases',
  'diagnose.step1': 'Photo quality checked',
  'diagnose.step2': 'Identifying the subject',
  'diagnose.step3': 'Comparing to known diseases',
  'diagnose.analysingShort': 'Analysing…',

  // Camera / capture
  'capture.frame': 'Fit the subject inside the frame',
  'capture.snap': 'Scan & Snap',
  'capture.open': 'Open camera',
  'capture.capture': 'Capture',
  'capture.flip': 'Flip camera',
  'capture.turnOff': 'Turn off camera',
  'capture.upload': 'Upload a picture',
  'capture.permission': 'YieldShield needs camera access to scan your crop or animal.',
  'capture.allow': 'Allow camera',
  'capture.close': 'Close camera',
  'capture.torch': 'Torch',

  // Result
  'result.title': 'Diagnosis',
  'result.confidence': 'confidence',
  'result.askAi': 'Ask AI',
  'result.treatment': 'What to do',
  'result.prevention': 'Prevent it',
  'result.alternatives': 'Other possibilities',
  'result.notSure.title': 'Not fully sure.',
  'result.notSure.body': 'Add another photo or symptoms to improve accuracy.',
  'result.disclaimer':
    'AI guidance is not a replacement for a professional vet or agronomist. For serious cases, consult an expert.',
  'result.noResult': 'No result',

  // Status
  'status.pending': 'In progress',
  'status.complete': 'Resolved',
  'status.failed': 'Failed',
  'status.referred': 'Referred',

  // History
  'history.title': 'Diagnosis History',
  'history.sub': 'Your past checks and outcomes',
  'history.filter.all': 'All',
  'history.empty.headline': 'No diagnoses yet',
  'history.empty.body': 'Take a photo of a sick crop, animal, fish, or pet to get started.',

  // Chat
  'chat.title': 'Ask AI',
  'chat.sub': 'Available 24/7, in your language',
  'chat.placeholder': 'Ask about symptoms, feeding…',
  'chat.q1': 'When should I spray?',
  'chat.q2': 'Is this contagious?',
  'chat.welcome': 'Hi! Ask me anything about your crops, animals, or fish — I reply in your language.',
  'chat.typing': 'Assistant is typing',
  'chatHistory.title': 'Chat history',
  'chatHistory.sub': 'Your past conversations',
  'chatHistory.empty.headline': 'No chats yet',
  'chatHistory.empty.body': 'Ask the AI agronomist a question to start a conversation.',

  // Profile
  'profile.title': 'Profile',
  'profile.role': 'Role',
  'profile.language': 'Language',
  'profile.goPremium': 'Go Premium',
  'profile.upgrade': 'Upgrade to Premium',
  'profile.premiumBody': 'Unlimited diagnoses, priority AI, and expert referrals when you need them most.',
  'profile.premiumNote': 'You have full access. Thank you for supporting YieldShield.',

  // Settings
  'settings.title': 'Settings',
  'settings.preferences': 'Preferences',
  'settings.legal': 'Legal',
  'settings.notifications': 'Notifications',
  'settings.terms': 'Terms of Service',
  'settings.privacy': 'Privacy Policy',
  'settings.languageSheetSub': 'Diagnoses, treatment steps, and chat follow this choice.',

  // Expert referral
  'expert.title': 'We recommend a specialist',
  'expert.body': 'We are not confident enough to be safe. Please confirm with a vet or extension officer.',

  // Offline
  'offline.banner': 'You are offline. Your work will sync when you reconnect.',

  // Categories
  'category.crop': 'Crop',
  'category.livestock': 'Livestock',
  'category.fish': 'Fish',
  'category.pet': 'Pet',
  'category.plant': 'Plant',
  'category.crop.examples': 'Maize · Cassava · Tomato · Rice',
  'category.livestock.examples': 'Goat · Cattle · Poultry · Fish',
  'category.fish.examples': 'Catfish · Tilapia · Water health',
  'category.pet.examples': 'Dog · Cat · Rabbit',
  'category.plant.examples': 'Rose · Houseplant · Garden',

  // Roles
  'role.farmer': 'Farmer',
  'role.farmer.hint': 'Crops & harvests',
  'role.animal_rearer': 'Animal Rearer',
  'role.animal_rearer.hint': 'Cattle, goats & poultry',
  'role.vet': 'Vet Doctor',
  'role.vet.hint': 'Animal health expert',
  'role.plant_owner': 'Plant Owner',
  'role.plant_owner.hint': 'Garden & houseplants',
  'role.pet_owner': 'Pet Owner',
  'role.pet_owner.hint': 'Dogs, cats & more',
  'role.fish_farmer': 'Fish Farmer',
  'role.fish_farmer.hint': 'Ponds & aquaculture',

  // Setup
  'setup.language.title': 'Choose your language',
  'setup.language.greet': 'Nice to meet you.',
  'setup.language.greetNamed': 'Nice to meet you, {name}.',
  'setup.language.subtitle': 'Diagnoses, treatment steps, and chat will all speak the language you pick.',
  'setup.language.hint': 'You can change this anytime in Settings.',
  'setup.role.title': 'Who are you?',
  'setup.role.subtitle': 'Tap the one that fits you best — we’ll tailor diagnoses and tips to it.',
  'setup.role.hint': 'You can update your role anytime in your Profile.',
  'setup.role.pick': 'Pick a role to continue',

  // Relative dates
  'date.justNow': 'just now',
  'date.ago': 'ago',

  // Errors (mapped from ApiErrorCode)
  'error.VALIDATION_ERROR': 'Please check the highlighted fields and try again.',
  'error.INVALID_FILE_FORMAT': 'That file type is not supported. Please use a JPG, PNG, or WEBP image.',
  'error.FILE_TOO_LARGE': 'That image is too large. Please choose one under 10MB.',
  'error.IMAGE_QUALITY_LOW': 'This photo is too blurry or dark to read. Move closer, hold steady, and retake.',
  'error.UNAUTHENTICATED': 'Please sign in to continue.',
  'error.UNAUTHORIZED': 'You do not have access to this.',
  'error.TIER_REQUIRED': 'This feature is part of Premium. Upgrade to unlock it.',
  'error.NOT_FOUND': 'We could not find what you were looking for.',
  'error.DUPLICATE': 'You have already added this image. Keep it or replace it.',
  'error.DIAGNOSIS_LIMIT_REACHED': 'You have used your free diagnoses for this month. Upgrade for unlimited.',
  'error.RATE_LIMITED': 'You are going a bit fast. Please wait a moment and try again.',
  'error.AI_UNAVAILABLE': 'Our diagnosis service is busy right now. Please try again shortly.',
  'error.INTERNAL_ERROR': 'Something went wrong. Please try again.',
  'error.generic': 'Something went wrong. Please try again.',
};

const ha: Dictionary = {
  'common.back': 'Baya',
  'common.view': 'Duba',
  'common.refresh': 'Sabunta',
  'common.send': 'Aika',
  'common.continue': 'Ci gaba',
  'common.signOut': 'Fita',
  'common.viewProfile': 'Duba bayani',

  'nav.home': 'Gida',
  'nav.history': 'Tarihi',
  'nav.chat': 'Tambayi AI',
  'nav.alerts': 'Sanarwa',
  'nav.settings': 'Saituna',
  'nav.profile': 'Bayani',

  'confidence.high': 'Tabbaci Mai Ƙarfi',
  'confidence.moderate': 'Matsakaicin Tabbaci',
  'confidence.low': 'Ƙarancin Tabbaci — Nemi Shawarar Gwani',

  'home.greet': 'Ina kwana',
  'home.diagSub': 'Dauki hoton shuka, dabba ko kifi',
  'home.recent': 'Binciken baya',
  'home.seeAll': 'Duba duka',
  'home.reminders': 'Tunatarwa',
  'home.outbreak.title': 'Annoba kusa',
  'home.outbreak.body': 'An ga tsutsa kusa da Kaduna',

  'alerts.title': 'Sanarwa',
  'alerts.type.outbreak_alert': 'Sanarwar Annoba',
  'alerts.type.vaccination_reminder': 'Tunatarwar Riga-kafi',
  'alerts.type.treatment_followup': 'Bibiyar Magani',
  'alerts.type.re_diagnosis': 'Tunatarwar Sake Dubawa',
  'alerts.type.seasonal': 'Shawarar Lokaci',
  'alerts.type.system': 'YieldShield',
  'alerts.empty.headline': 'Babu sanarwa tukuna',
  'alerts.empty.body': 'Gargaɗin annoba, tunatarwa, da shawarwarin lokaci za su bayyana anan.',

  'diagnose.title': 'Bincika',
  'diagnose.cta': 'Bincika Yanzu',
  'diagnose.scan': 'Duba & Bincika',
  'diagnose.scanHint': 'Ka nuna kyamara sai AI ta bincika nan take.',
  'diagnose.pickCategory': 'Zaɓi abin dubawa',
  'diagnose.pickCategorySub': 'Zaɓi rukuni don farawa',
  'diagnose.addPhotos': 'Ƙara hoto',
  'diagnose.tipLight': 'Haske mai kyau',
  'diagnose.tipClose': 'Kusa',
  'diagnose.tipSteady': 'Riƙe da kyau',
  'diagnose.speciesLabel': 'Nau’i ko iri (na zaɓi)',
  'diagnose.speciesPlaceholder': 'misali Masara, Akuya, Kifi',
  'diagnose.symptomsLabel': 'Alamomi (na zaɓi)',
  'diagnose.symptomsPlaceholder': 'Bayyana abin da kake gani',
  'diagnose.gateHint': 'Zaɓi rukuni don fara dubawa.',
  'diagnose.analysing': 'Ana karanta hoton…',
  'diagnose.analysingSub': 'Ana kwatanta da dubban sanannun cututtuka',
  'diagnose.step1': 'An duba ingancin hoto',
  'diagnose.step2': 'Ana gane abin',
  'diagnose.step3': 'Ana kwatanta da cututtuka',
  'diagnose.analysingShort': 'Ana bincika…',

  'capture.frame': 'Sa hoto cikin firam',
  'capture.snap': 'Ɗauki Hoto',
  'capture.open': 'Buɗe kyamara',
  'capture.capture': 'Ɗauka',
  'capture.flip': 'Juya kyamara',
  'capture.turnOff': 'Kashe kyamara',
  'capture.upload': 'Loda hoto',
  'capture.permission': 'YieldShield na buƙatar izinin kyamara don dubawar shuka ko dabbarka.',
  'capture.allow': 'Ba da izinin kyamara',
  'capture.close': 'Rufe kyamara',
  'capture.torch': 'Fitila',

  'result.title': 'Sakamako',
  'result.confidence': 'tabbaci',
  'result.askAi': 'Tambayi AI',
  'result.treatment': 'Abin yi',
  'result.prevention': 'Hana shi',
  'result.alternatives': 'Sauran yiwuwa',
  'result.notSure.title': 'Ba tabbas sosai.',
  'result.notSure.body': 'Ƙara wani hoto ko alamomi don ƙara inganci.',
  'result.disclaimer':
    'Shawarar AI ba ta maye gurbin likitan dabbobi ko gwani ba. Ka tuntuɓi gwani don muggan lamura.',
  'result.noResult': 'Babu sakamako',

  'status.pending': 'Ana kan aiki',
  'status.complete': 'An warware',
  'status.failed': 'Ya gaza',
  'status.referred': 'An tura',

  'history.title': 'Tarihin Bincike',
  'history.sub': 'Binciken da ka yi a baya',
  'history.filter.all': 'Duka',
  'history.empty.headline': 'Babu bincike tukuna',
  'history.empty.body': 'Dauki hoton shuka, dabba, kifi ko dabbar gida mai rashin lafiya don farawa.',

  'chat.title': 'Tambayi AI',
  'chat.sub': 'Akwai 24/7, da harshenka',
  'chat.placeholder': 'Tambaya game da alamomi, ciyarwa…',
  'chat.q1': 'Yaushe zan yi feshi?',
  'chat.q2': 'Yana kamuwa?',
  'chat.welcome': 'Sannu! Tambaye ni komai game da shuke-shuke, dabbobi ko kifi — zan amsa da harshenka.',
  'chat.typing': 'Mataimaki na rubutu',
  'chatHistory.title': 'Tarihin Hira',
  'chatHistory.sub': 'Hirarrakin da ka yi a baya',
  'chatHistory.empty.headline': 'Babu hira tukuna',
  'chatHistory.empty.body': 'Tambayi gwanin AI tambaya don fara hira.',

  'profile.title': 'Bayani',
  'profile.role': 'Matsayi',
  'profile.language': 'Harshe',
  'profile.goPremium': 'Ka ɗauki Premium',
  'profile.upgrade': 'Haɓaka zuwa Premium',
  'profile.premiumBody': 'Bincike marar iyaka, AI mai fifiko, da tura ga gwani lokacin da kake buƙata.',
  'profile.premiumNote': 'Kana da cikakken shiga. Na gode da goyon bayan YieldShield.',

  'settings.title': 'Saituna',
  'settings.preferences': 'Zaɓuɓɓuka',
  'settings.legal': 'Shari’a',
  'settings.notifications': 'Sanarwa',
  'settings.terms': 'Sharuɗɗan Amfani',
  'settings.privacy': 'Manufar Sirri',
  'settings.languageSheetSub': 'Bincike, matakan magani, da hira suna bin wannan zaɓin.',

  'expert.title': 'Muna ba da shawarar gwani',
  'expert.body': 'Ba mu da isasshen tabbaci don tsaro. Ka tabbatar da likitan dabbobi ko jami’in noma.',

  'offline.banner': 'Kana layi. Aikinka zai daidaita idan ka sake haɗuwa.',

  'category.crop': 'Shuka',
  'category.livestock': 'Dabbobi',
  'category.fish': 'Kifi',
  'category.pet': 'Dabbar gida',
  'category.plant': 'Tsire',
  'category.crop.examples': 'Masara · Rogo · Tumatir · Shinkafa',
  'category.livestock.examples': 'Akuya · Shanu · Kaji · Kifi',
  'category.fish.examples': 'Kifi · Tilapia · Lafiyar ruwa',
  'category.pet.examples': 'Kare · Kyanwa · Zomo',
  'category.plant.examples': 'Fure · Tsiron gida · Lambu',

  'role.farmer': 'Manomi',
  'role.farmer.hint': 'Shuke-shuke & girbi',
  'role.animal_rearer': 'Mai Kiwo',
  'role.animal_rearer.hint': 'Shanu, awaki & kaji',
  'role.vet': 'Likitan Dabbobi',
  'role.vet.hint': 'Gwani kan lafiyar dabbobi',
  'role.plant_owner': 'Mai Tsiro',
  'role.plant_owner.hint': 'Lambu & tsiron gida',
  'role.pet_owner': 'Mai Dabbar Gida',
  'role.pet_owner.hint': 'Karnuka, kyanwa & sauransu',
  'role.fish_farmer': 'Manomin Kifi',
  'role.fish_farmer.hint': 'Tafki & kiwon kifi',

  'setup.language.title': 'Zaɓi harshenka',
  'setup.language.greet': 'Na yi murnar saduwa da kai.',
  'setup.language.greetNamed': 'Na yi murnar saduwa da kai, {name}.',
  'setup.language.subtitle': 'Bincike, matakan magani, da hira duk za su yi maganar harshen da ka zaɓa.',
  'setup.language.hint': 'Kana iya canza wannan a Saituna kowane lokaci.',
  'setup.role.title': 'Wane ne kai?',
  'setup.role.subtitle': 'Danna wanda ya dace da kai — za mu daidaita bincike da shawarwari da shi.',
  'setup.role.hint': 'Kana iya sabunta matsayinka a Bayaninka kowane lokaci.',
  'setup.role.pick': 'Zaɓi matsayi don ci gaba',

  'date.justNow': 'yanzu-yanzu',
  'date.ago': 'da suka wuce',

  'error.VALIDATION_ERROR': 'Da fatan za a duba wuraren da aka nuna ka sake gwadawa.',
  'error.INVALID_FILE_FORMAT': 'Ba a goyi bayan wannan nau’in fayil ba. Yi amfani da hoto na JPG, PNG ko WEBP.',
  'error.FILE_TOO_LARGE': 'Wannan hoto ya yi girma. Zaɓi wanda bai kai 10MB ba.',
  'error.IMAGE_QUALITY_LOW': 'Wannan hoto ya yi duhu ko rikici. Matso kusa, riƙe da kyau, sai ka sake ɗauka.',
  'error.UNAUTHENTICATED': 'Da fatan za a shiga don ci gaba.',
  'error.UNAUTHORIZED': 'Ba ka da izinin wannan.',
  'error.TIER_REQUIRED': 'Wannan fasalin na Premium ne. Haɓaka don buɗe shi.',
  'error.NOT_FOUND': 'Ba mu sami abin da kake nema ba.',
  'error.DUPLICATE': 'Ka riga ka ƙara wannan hoto. Ka riƙe shi ko ka maye.',
  'error.DIAGNOSIS_LIMIT_REACHED': 'Ka gama binciken kyauta na wannan wata. Haɓaka don marar iyaka.',
  'error.RATE_LIMITED': 'Kana gaggawa kaɗan. Jira ɗan lokaci ka sake gwadawa.',
  'error.AI_UNAVAILABLE': 'Sabis ɗin binciken mu na aiki yanzu. Da fatan za a sake gwadawa nan da nan.',
  'error.INTERNAL_ERROR': 'Wani abu ya faskara. Da fatan za a sake gwadawa.',
  'error.generic': 'Wani abu ya faskara. Da fatan za a sake gwadawa.',
};

const yo: Dictionary = {
  'common.back': 'Padà',
  'common.view': 'Wò ó',
  'common.refresh': 'Sọ dọtun',
  'common.send': 'Fi ránṣẹ́',
  'common.continue': 'Tẹ̀síwájú',
  'common.signOut': 'Jáde',
  'common.viewProfile': 'Wo àkọọ́lẹ̀',

  'nav.home': 'Ilé',
  'nav.history': 'Ìtàn',
  'nav.chat': 'Bi AI',
  'nav.alerts': 'Ìkìlọ̀',
  'nav.settings': 'Ètò',
  'nav.profile': 'Àkọọ́lẹ̀',

  'confidence.high': 'Ìdánilójú Gíga',
  'confidence.moderate': 'Ìdánilójú Àárín',
  'confidence.low': 'Ìdánilójú Kékeré — Wá Ìmọ̀ràn Ọ̀mọ̀wé',

  'home.greet': 'E ku aaro',
  'home.diagSub': 'Ya àwòrán irúgbìn, ẹranko tàbí ẹja',
  'home.recent': 'Àyẹ̀wò àìpẹ́',
  'home.seeAll': 'Wo gbogbo',
  'home.reminders': 'Ìránnilétí',
  'home.outbreak.title': 'Àjàkálẹ̀ nítòsí',
  'home.outbreak.body': 'A rí kòkòrò nítòsí Kaduna',

  'alerts.title': 'Ìkìlọ̀',
  'alerts.type.outbreak_alert': 'Ìkìlọ̀ Àjàkálẹ̀',
  'alerts.type.vaccination_reminder': 'Ìránnilétí Abẹ́rẹ́',
  'alerts.type.treatment_followup': 'Àtẹ̀lé Ìtọ́jú',
  'alerts.type.re_diagnosis': 'Ìránnilétí Àtúnyẹ̀wò',
  'alerts.type.seasonal': 'Ìmọ̀ràn Àkókò',
  'alerts.type.system': 'YieldShield',
  'alerts.empty.headline': 'Kò sí ìkìlọ̀ síbẹ̀',
  'alerts.empty.body': 'Ìkìlọ̀ àjàkálẹ̀, ìránnilétí, àti ìmọ̀ràn àkókò yóò farahàn níbí.',

  'diagnose.title': 'Ṣàyẹ̀wò',
  'diagnose.cta': 'Ṣàyẹ̀wò Báyìí',
  'diagnose.scan': 'Yẹ̀wò & Ṣàyẹ̀wò',
  'diagnose.scanHint': 'Tọ́ka kámẹ́rà sí i, AI yóò ṣàyẹ̀wò lẹ́sẹ̀kẹsẹ̀.',
  'diagnose.pickCategory': 'Yan ohun tó fẹ́ ṣàyẹ̀wò',
  'diagnose.pickCategorySub': 'Yan ẹ̀ka láti bẹ̀rẹ̀',
  'diagnose.addPhotos': 'Fi àwòrán',
  'diagnose.tipLight': 'Ìmọ́lẹ̀ tó dára',
  'diagnose.tipClose': 'Súnmọ́',
  'diagnose.tipSteady': 'Dúró ṣinṣin',
  'diagnose.speciesLabel': 'Irú tàbí ẹ̀yà (àṣàyàn)',
  'diagnose.speciesPlaceholder': 'b.a. Àgbàdo, Ewúrẹ́, Ẹja',
  'diagnose.symptomsLabel': 'Àwọn àmì àrùn (àṣàyàn)',
  'diagnose.symptomsPlaceholder': 'Ṣàpèjúwe ohun tí o rí',
  'diagnose.gateHint': 'Yan ẹ̀ka láti bẹ̀rẹ̀ àyẹ̀wò.',
  'diagnose.analysing': 'Ń ka àwòrán rẹ…',
  'diagnose.analysingSub': 'Ń fiwé ẹgbẹ̀rún àrùn tí a mọ̀',
  'diagnose.step1': 'A ti yẹ àwòrán wò',
  'diagnose.step2': 'Ń dá ohun náà mọ̀',
  'diagnose.step3': 'Ń fiwé àwọn àrùn',
  'diagnose.analysingShort': 'Ń ṣàyẹ̀wò…',

  'capture.frame': 'Fi ohun sínú férémù',
  'capture.snap': 'Ya àwòrán',
  'capture.open': 'Ṣí kámẹ́rà',
  'capture.capture': 'Ya àwòrán',
  'capture.flip': 'Yí kámẹ́rà padà',
  'capture.turnOff': 'Pa kámẹ́rà',
  'capture.upload': 'Gbé àwòrán wọlé',
  'capture.permission': 'YieldShield nílò àṣẹ kámẹ́rà láti ṣàyẹ̀wò irúgbìn tàbí ẹranko rẹ.',
  'capture.allow': 'Gba kámẹ́rà láàyè',
  'capture.close': 'Ti kámẹ́rà',
  'capture.torch': 'Iná',

  'result.title': 'Àbájáde',
  'result.confidence': 'ìdánilójú',
  'result.askAi': 'Bi AI',
  'result.treatment': 'Ohun tó yẹ ṣe',
  'result.prevention': 'Dènà rẹ̀',
  'result.alternatives': 'Àwọn ìṣeéṣe mìíràn',
  'result.notSure.title': 'Kò dájú pátápátá.',
  'result.notSure.body': 'Fi àwòrán mìíràn tàbí àmì àrùn kún.',
  'result.disclaimer': 'Ìmọ̀ràn AI kò rọ́pò dókítà ẹranko tàbí ọ̀mọ̀wé. Kàn sí ọ̀mọ̀wé fún ọ̀ràn tó le.',
  'result.noResult': 'Kò sí àbájáde',

  'status.pending': 'Ń lọ lọ́wọ́',
  'status.complete': 'A ti yanjú',
  'status.failed': 'Ó kùnà',
  'status.referred': 'A ránṣẹ́ sí ọ̀mọ̀wé',

  'history.title': 'Ìtàn Àyẹ̀wò',
  'history.sub': 'Àwọn àyẹ̀wò àti àbájáde rẹ',
  'history.filter.all': 'Gbogbo',
  'history.empty.headline': 'Kò sí àyẹ̀wò síbẹ̀',
  'history.empty.body': 'Ya àwòrán irúgbìn, ẹranko, ẹja tàbí ohun ọ̀sìn tó ń ṣàìsàn láti bẹ̀rẹ̀.',

  'chat.title': 'Bi AI',
  'chat.sub': 'Wà ní 24/7, ní èdè rẹ',
  'chat.placeholder': 'Bèèrè nípa àmì àrùn, ìfunni…',
  'chat.q1': 'Ìgbà wo ni màá fọ́n?',
  'chat.q2': 'Ṣé ó ń ràn?',
  'chat.welcome': 'Bàwo! Bi mí nípa irúgbìn, ẹranko tàbí ẹja rẹ — màá dáhùn ní èdè rẹ.',
  'chat.typing': 'Olùrànlọ́wọ́ ń kọ̀wé',
  'chatHistory.title': 'Ìtàn Ìjíròrò',
  'chatHistory.sub': 'Àwọn ìjíròrò rẹ tẹ́lẹ̀',
  'chatHistory.empty.headline': 'Kò sí ìjíròrò síbẹ̀',
  'chatHistory.empty.body': 'Bi ọ̀mọ̀wé àgbẹ̀ AI ìbéèrè láti bẹ̀rẹ̀ ìjíròrò.',

  'profile.title': 'Àkọọ́lẹ̀',
  'profile.role': 'Ipò',
  'profile.language': 'Èdè',
  'profile.goPremium': 'Lọ sí Premium',
  'profile.upgrade': 'Gbé sí Premium',
  'profile.premiumBody': 'Àyẹ̀wò aláìlópin, AI pàtàkì, àti ìtọ́kasí ọ̀mọ̀wé nígbà tí o nílò rẹ̀ jùlọ.',
  'profile.premiumNote': 'O ní ìráyèsí kíkún. O ṣeun fún àtìlẹ́yìn YieldShield.',

  'settings.title': 'Ètò',
  'settings.preferences': 'Àwọn ìfẹ́',
  'settings.legal': 'Òfin',
  'settings.notifications': 'Ìfitónilétí',
  'settings.terms': 'Àwọn Òfin Iṣẹ́',
  'settings.privacy': 'Ìlànà Àṣírí',
  'settings.languageSheetSub': 'Àyẹ̀wò, ìgbésẹ̀ ìtọ́jú, àti ìbánisọ̀rọ̀ máa tẹ̀lé àṣàyàn yìí.',

  'expert.title': 'A dábàá ọ̀mọ̀wé',
  'expert.body': 'A kò ní ìdánilójú tó fún àìléwu. Jọ̀wọ́ jẹ́rìí pẹ̀lú dókítà ẹranko tàbí òṣìṣẹ́ ìgbélárugẹ.',

  'offline.banner': 'O wà lọ́fẹ̀ẹ́. Iṣẹ́ rẹ yóò mú deede nígbà tí o bá tún darapọ̀.',

  'category.crop': 'Irúgbìn',
  'category.livestock': 'Ẹran ọ̀sìn',
  'category.fish': 'Ẹja',
  'category.pet': 'Ohun ọ̀sìn',
  'category.plant': 'Ohun ọ̀gbìn',
  'category.crop.examples': 'Àgbàdo · Ẹ̀gẹ́ · Tòmátì · Ìrẹsì',
  'category.livestock.examples': 'Ewúrẹ́ · Màlúù · Adìẹ · Ẹja',
  'category.fish.examples': 'Ẹja abìwọ̀ · Tilapia · Ìlera omi',
  'category.pet.examples': 'Ajá · Ológbò · Ehoro',
  'category.plant.examples': 'Òdòdó · Ohun ọ̀gbìn ilé · Ọgbà',

  'role.farmer': 'Àgbẹ̀',
  'role.farmer.hint': 'Irúgbìn & ìkórè',
  'role.animal_rearer': 'Olùtọ́jú Ẹranko',
  'role.animal_rearer.hint': 'Màlúù, ewúrẹ́ & adìẹ',
  'role.vet': 'Dókítà Ẹranko',
  'role.vet.hint': 'Ọ̀mọ̀wé ìlera ẹranko',
  'role.plant_owner': 'Olóhun Ọ̀gbìn',
  'role.plant_owner.hint': 'Ọgbà & ohun ọ̀gbìn ilé',
  'role.pet_owner': 'Olóhun Ọ̀sìn',
  'role.pet_owner.hint': 'Ajá, ológbò & bẹ́ẹ̀ bẹ́ẹ̀ lọ',
  'role.fish_farmer': 'Àgbẹ̀ Ẹja',
  'role.fish_farmer.hint': 'Adágún & ìtọ́jú ẹja',

  'setup.language.title': 'Yan èdè rẹ',
  'setup.language.greet': 'Inú mi dùn láti pàdé rẹ.',
  'setup.language.greetNamed': 'Inú mi dùn láti pàdé rẹ, {name}.',
  'setup.language.subtitle': 'Àyẹ̀wò, ìgbésẹ̀ ìtọ́jú, àti ìbánisọ̀rọ̀ yóò sọ èdè tí o yàn.',
  'setup.language.hint': 'O lè yí èyí padà nígbàkigbà nínú Ètò.',
  'setup.role.title': 'Ta ni ọ́?',
  'setup.role.subtitle': 'Tẹ èyí tó bá ọ mu jùlọ — a óò ṣe àtúnṣe àyẹ̀wò àti ìmọ̀ràn sí i.',
  'setup.role.hint': 'O lè ṣàtúnṣe ipò rẹ nígbàkigbà nínú Àkọọ́lẹ̀ rẹ.',
  'setup.role.pick': 'Yan ipò kan láti tẹ̀síwájú',

  'date.justNow': 'ìsinsìnyí',
  'date.ago': 'sẹ́yìn',

  'error.VALIDATION_ERROR': 'Jọ̀wọ́ ṣàyẹ̀wò àwọn àyè tí a samì sí kí o sì tún gbìyànjú.',
  'error.INVALID_FILE_FORMAT': 'A kò ṣe àtìlẹ́yìn irú fáìlì yìí. Lo àwòrán JPG, PNG tàbí WEBP.',
  'error.FILE_TOO_LARGE': 'Àwòrán yìí tóbi jù. Yan èyí tó kéré sí 10MB.',
  'error.IMAGE_QUALITY_LOW': 'Àwòrán yìí ṣú tàbí kò ṣe kedere. Súnmọ́, dúró ṣinṣin, kí o sì tún ya.',
  'error.UNAUTHENTICATED': 'Jọ̀wọ́ wọlé láti tẹ̀síwájú.',
  'error.UNAUTHORIZED': 'O kò ní ìráyèsí sí èyí.',
  'error.TIER_REQUIRED': 'Ẹ̀yà yìí jẹ́ ti Premium. Gbé sókè láti ṣí i.',
  'error.NOT_FOUND': 'A kò rí ohun tí o ń wá.',
  'error.DUPLICATE': 'O ti fi àwòrán yìí kún tẹ́lẹ̀. Pa á mọ́ tàbí rọ́pò rẹ̀.',
  'error.DIAGNOSIS_LIMIT_REACHED': 'O ti lo àyẹ̀wò ọ̀fẹ́ rẹ fún oṣù yìí. Gbé sókè fún aláìlópin.',
  'error.RATE_LIMITED': 'O ń yára díẹ̀. Dúró fún ìṣẹ́jú kí o sì tún gbìyànjú.',
  'error.AI_UNAVAILABLE': 'Iṣẹ́ àyẹ̀wò wa ń ṣiṣẹ́ báyìí. Jọ̀wọ́ tún gbìyànjú láìpẹ́.',
  'error.INTERNAL_ERROR': 'Nǹkan kan ṣàṣìṣe. Jọ̀wọ́ tún gbìyànjú.',
  'error.generic': 'Nǹkan kan ṣàṣìṣe. Jọ̀wọ́ tún gbìyànjú.',
};

const ig: Dictionary = {
  'common.back': 'Azụ',
  'common.view': 'Lee',
  'common.refresh': 'Megharịa',
  'common.send': 'Zipu',
  'common.continue': 'Gaa n’ihu',
  'common.signOut': 'Pụọ',
  'common.viewProfile': 'Lee profaịlụ',

  'nav.home': 'Ụlọ',
  'nav.history': 'Akụkọ',
  'nav.chat': 'Jụọ AI',
  'nav.alerts': 'Ọkwa',
  'nav.settings': 'Ntọala',
  'nav.profile': 'Profaịlụ',

  'confidence.high': 'Ntụkwasị Obi Dị Elu',
  'confidence.moderate': 'Ntụkwasị Obi Dị Ọkara',
  'confidence.low': 'Ntụkwasị Obi Dị Ala — Chọọ Ndụmọdụ Ọkachamara',

  'home.greet': 'Ụtụtụ ọma',
  'home.diagSub': 'See foto ihe ọkụkụ, anụ ma ọ bụ azụ',
  'home.recent': 'Nyocha ọhụrụ',
  'home.seeAll': 'Hụ ha niile',
  'home.reminders': 'Ncheta',
  'home.outbreak.title': 'Ntiwa dị nso',
  'home.outbreak.body': 'A hụrụ ahụhụ nso Kaduna',

  'alerts.title': 'Ọkwa',
  'alerts.type.outbreak_alert': 'Ọkwa Ntiwa',
  'alerts.type.vaccination_reminder': 'Ncheta Ọgwụ mgbochi',
  'alerts.type.treatment_followup': 'Nleba Ọgwụgwọ',
  'alerts.type.re_diagnosis': 'Ncheta Nyochaghachi',
  'alerts.type.seasonal': 'Ndụmọdụ Oge',
  'alerts.type.system': 'YieldShield',
  'alerts.empty.headline': 'Enweghị ọkwa ma',
  'alerts.empty.body': 'Ịdọ aka ná ntị ntiwa, ncheta, na ndụmọdụ oge ga-apụta ebe a.',

  'diagnose.title': 'Nyochaa',
  'diagnose.cta': 'Nyochaa Ugbu a',
  'diagnose.scan': 'Nyoo & Nyochaa',
  'diagnose.scanHint': 'Tụọ igwefoto ya, AI ga-enyocha ozugbo.',
  'diagnose.pickCategory': 'Họrọ ihe ị ga-enyocha',
  'diagnose.pickCategorySub': 'Họrọ otu ụdị ka ị malite',
  'diagnose.addPhotos': 'Tinye foto',
  'diagnose.tipLight': 'Ọkụ dị mma',
  'diagnose.tipClose': 'Nso',
  'diagnose.tipSteady': 'Jide ya',
  'diagnose.speciesLabel': 'Ụdị ma ọ bụ agbụrụ (nhọrọ)',
  'diagnose.speciesPlaceholder': 'd.ọ. Ọka, Ewu, Azụ',
  'diagnose.symptomsLabel': 'Ihe mgbaàmà (nhọrọ)',
  'diagnose.symptomsPlaceholder': 'Kọwaa ihe ị na-ahụ',
  'diagnose.gateHint': 'Họrọ otu ụdị ka ị malite nyocha.',
  'diagnose.analysing': 'Na-agụ foto gị…',
  'diagnose.analysingSub': 'Na-atụnyere ọtụtụ puku ọrịa amaara',
  'diagnose.step1': 'Enyochaala foto',
  'diagnose.step2': 'Na-achọpụta ihe ahụ',
  'diagnose.step3': 'Na-atụnyere ọrịa',
  'diagnose.analysingShort': 'Na-enyocha…',

  'capture.frame': 'Tinye ihe ahụ n’ime freem',
  'capture.snap': 'See foto',
  'capture.open': 'Mepee igwefoto',
  'capture.capture': 'See ya',
  'capture.flip': 'Gbanwee igwefoto',
  'capture.turnOff': 'Gbanyụọ igwefoto',
  'capture.upload': 'Bulite foto',
  'capture.permission': 'YieldShield chọrọ ikike igwefoto iji nyochaa ihe ọkụkụ ma ọ bụ anụ gị.',
  'capture.allow': 'Kwe igwefoto',
  'capture.close': 'Mechie igwefoto',
  'capture.torch': 'Ọkụ',

  'result.title': 'Nyocha',
  'result.confidence': 'ntụkwasị obi',
  'result.askAi': 'Jụọ AI',
  'result.treatment': 'Ihe ị ga-eme',
  'result.prevention': 'Gbochie ya',
  'result.alternatives': 'Ihe ndị ọzọ',
  'result.notSure.title': 'Ejighị n’aka.',
  'result.notSure.body': 'Tinye foto ọzọ ma ọ bụ ihe mgbaàmà.',
  'result.disclaimer':
    'Ndụmọdụ AI anaghị anọchi dọkịta anụ ma ọ bụ ọkachamara. Gakwuru ọkachamara maka ọnọdụ siri ike.',
  'result.noResult': 'Enweghị nsonaazụ',

  'status.pending': 'Na-aga n’ihu',
  'status.complete': 'Edozila ya',
  'status.failed': 'Ọ dara',
  'status.referred': 'Ezigara ya',

  'history.title': 'Akụkọ Nyocha',
  'history.sub': 'Nyocha gara aga na nsonaazụ',
  'history.filter.all': 'Niile',
  'history.empty.headline': 'Enweghị nyocha ma',
  'history.empty.body': 'See foto ihe ọkụkụ, anụ, azụ ma ọ bụ anụ ụlọ na-arịa ọrịa ka ị malite.',

  'chat.title': 'Jụọ AI',
  'chat.sub': 'Dị 24/7, n’asụsụ gị',
  'chat.placeholder': 'Jụọ maka mgbaàmà, nri…',
  'chat.q1': 'Olee mgbe m ga-efesa?',
  'chat.q2': 'Ọ na-efe efe?',
  'chat.welcome': 'Ndeewo! Jụọ m ihe ọ bụla gbasara ihe ọkụkụ, anụ ma ọ bụ azụ gị — m ga-aza n’asụsụ gị.',
  'chat.typing': 'Onye enyemaka na-ede',
  'chatHistory.title': 'Akụkọ Mkparịta ụka',
  'chatHistory.sub': 'Mkparịta ụka gị gara aga',
  'chatHistory.empty.headline': 'Enweghị mkparịta ụka ma',
  'chatHistory.empty.body': 'Jụọ ọkachamara ọrụ ugbo AI ajụjụ iji malite mkparịta ụka.',

  'profile.title': 'Profaịlụ',
  'profile.role': 'Ọrụ',
  'profile.language': 'Asụsụ',
  'profile.goPremium': 'Banye Premium',
  'profile.upgrade': 'Kwalite na Premium',
  'profile.premiumBody': 'Nyocha na-enweghị ngwụcha, AI kachasị, na nzipu ọkachamara mgbe ị chọrọ ya.',
  'profile.premiumNote': 'Ị nwere ohere zuru oke. Daalụ maka nkwado YieldShield.',

  'settings.title': 'Ntọala',
  'settings.preferences': 'Nhọrọ',
  'settings.legal': 'Iwu',
  'settings.notifications': 'Ọkwa',
  'settings.terms': 'Usoro Ọrụ',
  'settings.privacy': 'Amụma Nzuzo',
  'settings.languageSheetSub': 'Nyocha, usoro ọgwụgwọ, na mkparịta ụka na-eso nhọrọ a.',

  'expert.title': 'Anyị na-atụ aro ọkachamara',
  'expert.body': 'Anyị enweghị ntụkwasị obi zuru ezu maka nchekwa. Biko kwenye na dọkịta anụ ma ọ bụ onye ọrụ ndọtị.',

  'offline.banner': 'Ị nọ n’èzí ịntanetị. A ga-emekọrịta ọrụ gị mgbe ị jikọrọ ọzọ.',

  'category.crop': 'Ihe Ọkụkụ',
  'category.livestock': 'Anụ ụlọ',
  'category.fish': 'Azụ',
  'category.pet': 'Anụ ụlọ',
  'category.plant': 'Osisi',
  'category.crop.examples': 'Ọka · Akpụ · Tomato · Osikapa',
  'category.livestock.examples': 'Ewu · Ehi · Ọkụkọ · Azụ',
  'category.fish.examples': 'Azụ · Tilapia · Ahụike mmiri',
  'category.pet.examples': 'Nkịta · Nwamba · Oke bekee',
  'category.plant.examples': 'Okoko · Osisi ụlọ · Ubi',

  'role.farmer': 'Onye Ọrụ Ugbo',
  'role.farmer.hint': 'Ihe ọkụkụ & owuwe ihe ubi',
  'role.animal_rearer': 'Onye Na-azụ Anụ',
  'role.animal_rearer.hint': 'Ehi, ewu & ọkụkọ',
  'role.vet': 'Dọkịta Anụ',
  'role.vet.hint': 'Ọkachamara ahụike anụ',
  'role.plant_owner': 'Onye Nwe Osisi',
  'role.plant_owner.hint': 'Ubi & osisi ụlọ',
  'role.pet_owner': 'Onye Nwe Anụ Ụlọ',
  'role.pet_owner.hint': 'Nkịta, nwamba & ndị ọzọ',
  'role.fish_farmer': 'Onye Ọrụ Ugbo Azụ',
  'role.fish_farmer.hint': 'Ọdọ mmiri & ịzụ azụ',

  'setup.language.title': 'Họrọ asụsụ gị',
  'setup.language.greet': 'Obi dị m ụtọ izute gị.',
  'setup.language.greetNamed': 'Obi dị m ụtọ izute gị, {name}.',
  'setup.language.subtitle': 'Nyocha, usoro ọgwụgwọ, na mkparịta ụka niile ga-asụ asụsụ ị họọrọ.',
  'setup.language.hint': 'Ị nwere ike ịgbanwe nke a mgbe ọ bụla na Ntọala.',
  'setup.role.title': 'Ònye ka ị bụ?',
  'setup.role.subtitle': 'Pịa nke dabara gị kacha — anyị ga-ahazi nyocha na ndụmọdụ maka ya.',
  'setup.role.hint': 'Ị nwere ike ịhazigharị ọrụ gị mgbe ọ bụla na Profaịlụ gị.',
  'setup.role.pick': 'Họrọ ọrụ ka ị gaa n’ihu',

  'date.justNow': 'ugbu a',
  'date.ago': 'gara aga',

  'error.VALIDATION_ERROR': 'Biko lelee ubi ndị e depụtara wee nwaa ọzọ.',
  'error.INVALID_FILE_FORMAT': 'A naghị akwado ụdị faịlụ a. Jiri foto JPG, PNG ma ọ bụ WEBP.',
  'error.FILE_TOO_LARGE': 'Foto a buru ibu. Họrọ nke dị ala karịa 10MB.',
  'error.IMAGE_QUALITY_LOW': 'Foto a gbara ọchịchịrị ma ọ bụ ghara ịdị doro anya. Bịaruo nso, jide ya, wee seghachi.',
  'error.UNAUTHENTICATED': 'Biko banye ka ị gaa n’ihu.',
  'error.UNAUTHORIZED': 'Ị nweghị ohere na nke a.',
  'error.TIER_REQUIRED': 'Njirimara a bụ akụkụ Premium. Kwalite iji mepee ya.',
  'error.NOT_FOUND': 'Anyị achọtaghị ihe ị na-achọ.',
  'error.DUPLICATE': 'Ị tinyelarị foto a. Debe ya ma ọ bụ dochie ya.',
  'error.DIAGNOSIS_LIMIT_REACHED': 'I jirila nyocha efu gị maka ọnwa a. Kwalite maka nke na-enweghị ngwụcha.',
  'error.RATE_LIMITED': 'Ị na-eme ọsọ ọsọ. Chere ntakịrị wee nwaa ọzọ.',
  'error.AI_UNAVAILABLE': 'Ọrụ nyocha anyị na-arụsi ọrụ ike ugbu a. Biko nwaa ọzọ n’oge na-adịghị anya.',
  'error.INTERNAL_ERROR': 'Ihe adịghị mma mere. Biko nwaa ọzọ.',
  'error.generic': 'Ihe adịghị mma mere. Biko nwaa ọzọ.',
};

const DICTIONARIES: Readonly<Record<Language, Dictionary>> = {
  [Language.EN]: en,
  [Language.HA]: ha,
  [Language.YO]: yo,
  [Language.IG]: ig,
};

/** Translate a key for a locale, falling back to English then the key itself. `vars` fills
 *  `{placeholder}` tokens in the resolved string. */
export function translate(language: Language, key: string, vars?: Readonly<Record<string, string>>): string {
  const template = DICTIONARIES[language]?.[key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
}

/** Localized message for an API error code. */
export function translateError(language: Language, code: ApiErrorCode): string {
  return translate(language, `error.${code}`);
}

/** i18n key for a diagnosis status label. */
export function diagnosisStatusKey(status: DiagnosisStatus): string {
  switch (status) {
    case DiagnosisStatus.COMPLETE:
      return 'status.complete';
    case DiagnosisStatus.REFERRED:
      return 'status.referred';
    case DiagnosisStatus.FAILED:
      return 'status.failed';
    case DiagnosisStatus.PENDING:
    default:
      return 'status.pending';
  }
}

/** i18n key for a user role. */
export function roleKey(role: UserRole): string {
  return `role.${role}`;
}
