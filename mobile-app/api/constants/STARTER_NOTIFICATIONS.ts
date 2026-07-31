/**
 * Notifications seeded when an account is created, so the notifications screen has something real
 * in it from the first visit rather than an empty list.
 *
 * These are stored as text at creation time, which means they keep the language the account had
 * when it was written — the same way a sent email does. Later notifications produced by reminders
 * and diagnoses behave identically.
 */

import { Language, NotificationType } from '@shared/constants/ENUMS';

export interface StarterNotification {
  readonly type: NotificationType;
  readonly title: string;
  /** One-line summary shown in the list. */
  readonly message: string;
  /** Fuller detail shown when opened. */
  readonly body: string;
  /** How long before "now" it should appear to have arrived, so the list isn't all one timestamp. */
  readonly ageMinutes: number;
}

const EN: readonly StarterNotification[] = [
  {
    type: NotificationType.SYSTEM,
    title: 'Welcome to YieldShield',
    message: 'Photograph a sick crop or animal and get a diagnosis in seconds.',
    body:
      'Tap Diagnose to photograph a crop, animal, fish, pet, or plant. You will get the most likely ' +
      'condition, how confident the assistant is, and what to do about it.\n\n' +
      'When the assistant is unsure it will say so and point you to a vet or extension officer — ' +
      'an honest "I am not certain" is more useful than a confident wrong answer.',
    ageMinutes: 3,
  },
  {
    type: NotificationType.VACCINATION_REMINDER,
    title: 'Set your first reminder',
    message: 'Never miss a dose, a vaccination, or a watering again.',
    body:
      'Open Settings → Reminders to schedule medication, vaccinations, feeding, watering, or a ' +
      'check-up. Reminders can repeat daily, weekly, fortnightly, or monthly.\n\n' +
      'When one falls due it appears here, and your phone will alert you even if the app is closed.',
    ageMinutes: 45,
  },
  {
    type: NotificationType.SEASONAL,
    title: 'Rainy season is coming',
    message: 'Clear drainage around your beds before the first heavy rains.',
    body:
      'Standing water invites root rot and fungal disease. Clear the channels between beds, and ' +
      'lift anything sitting directly on wet soil.\n\n' +
      'If you see yellowing lower leaves with soft, brown roots after a downpour, photograph it — ' +
      'root rot is treatable when it is caught early.',
    ageMinutes: 26 * 60,
  },
];

const HA: readonly StarterNotification[] = [
  {
    type: NotificationType.SYSTEM,
    title: 'Barka da zuwa YieldShield',
    message: 'Ɗauki hoton amfanin gona ko dabba mara lafiya ka samu bincike cikin daƙiƙa.',
    body:
      'Danna Bincika don ɗaukar hoton amfanin gona, dabba, kifi, dabbar gida, ko shuka. Za ka samu ' +
      'cutar da ta fi yiwuwa, matakin tabbaci, da abin da za ka yi.\n\n' +
      'Idan mataimakin bai tabbata ba zai faɗa maka kuma ya tura ka ga likitan dabbobi ko jami’in ' +
      'noma — gaskiya "ban tabbata ba" ya fi amsa mara daidai amma da ƙarfin gwiwa.',
    ageMinutes: 3,
  },
  {
    type: NotificationType.VACCINATION_REMINDER,
    title: 'Saita tunatarwarka ta farko',
    message: 'Kada ka sake mantawa da magani, rigakafi, ko shayarwa.',
    body:
      'Buɗe Saituna → Tunatarwa don tsara magani, rigakafi, ciyarwa, shayarwa, ko duba lafiya. ' +
      'Tunatarwa na iya maimaituwa kullum, kowane mako, kowane mako biyu, ko kowane wata.\n\n' +
      'Idan lokaci ya yi za ta bayyana anan, wayarka kuma za ta sanar da kai ko da manhajar a rufe take.',
    ageMinutes: 45,
  },
  {
    type: NotificationType.SEASONAL,
    title: 'Damina na zuwa',
    message: 'Share hanyoyin ruwa kewaye da gadajen shuka kafin ruwan sama mai ƙarfi.',
    body:
      'Ruwan da ya tsaya yana kawo ruɓewar saiwa da cututtukan fungi. Share hanyoyin tsakanin gadaje, ' +
      'ka kuma ɗaga duk abin da ke kwance kan jiƙaƙƙen ƙasa.\n\n' +
      'Idan ka ga ganyen ƙasa suna rawaya da saiwoyi masu laushi da launin ruwan ƙasa bayan ruwan sama, ' +
      'ɗauki hoto — ana iya magance ruɓewar saiwa idan an kama ta da wuri.',
    ageMinutes: 26 * 60,
  },
];

const YO: readonly StarterNotification[] = [
  {
    type: NotificationType.SYSTEM,
    title: 'Káàbọ̀ sí YieldShield',
    message: 'Ya àwòrán irugbin tàbí ẹranko tí ó ń ṣàìsàn kí o sì gba àyẹ̀wò ní ìṣẹ́jú àáyá.',
    body:
      'Tẹ Àyẹ̀wò láti ya àwòrán irugbin, ẹranko, ẹja, ohun ọ̀sìn, tàbí ewéko. Wàá gba àrùn tí ó ṣeé ṣe ' +
      'jùlọ, ìwọ̀n ìdánilójú, àti ohun tí o lè ṣe.\n\n' +
      'Nígbà tí olùrànlọ́wọ́ kò bá dá lójú yóò sọ bẹ́ẹ̀ yóò sì tọ́ ọ sí ọ̀dọ̀ oníṣègùn ẹranko — ' +
      '"n kò dá mi lójú" tí ó jẹ́ òtítọ́ sàn ju èsì tí kò tọ̀nà ṣùgbọ́n tí ó gbójú lọ.',
    ageMinutes: 3,
  },
  {
    type: NotificationType.VACCINATION_REMINDER,
    title: 'Ṣètò ìránnilétí àkọ́kọ́ rẹ',
    message: 'Má ṣe gbàgbé oògùn, àjẹsára, tàbí ìbomirin mọ́.',
    body:
      'Ṣí Ètò → Ìránnilétí láti ṣètò oògùn, àjẹsára, ìfúnni oúnjẹ, ìbomirin, tàbí àyẹ̀wò. ' +
      'Ìránnilétí lè tún ṣẹlẹ̀ lójoojúmọ́, lọ́sọ̀ọ̀sẹ̀, ní ọ̀sẹ̀ méjì, tàbí lóṣooṣù.\n\n' +
      'Nígbà tí ó bá tó, yóò farahàn níbí, fóònù rẹ yóò sì pè ọ́ kódà tí app bá ti tì.',
    ageMinutes: 45,
  },
  {
    type: NotificationType.SEASONAL,
    title: 'Àkókò òjò ń bọ̀',
    message: 'Tú ọ̀nà omi ní àyíká ibùsùn ọgbà rẹ kí òjò ńlá tó dé.',
    body:
      'Omi tí ó dúró ń mú ìbàjẹ́ gbòǹgbò àti àrùn fungus wá. Tú àwọn ọ̀nà láàrin ibùsùn, kí o sì gbé ' +
      'ohunkóhun tí ó dùbúlẹ̀ lórí ilẹ̀ tútù sókè.\n\n' +
      'Bí o bá rí ewé ìsàlẹ̀ tí ń pọn pẹ̀lú gbòǹgbò rírọ̀ tí ó ti di aláwọ̀ brown lẹ́yìn òjò, ya àwòrán ' +
      '— a lè tọ́jú ìbàjẹ́ gbòǹgbò bí a bá mú un ní kùtùkùtù.',
    ageMinutes: 26 * 60,
  },
];

const IG: readonly StarterNotification[] = [
  {
    type: NotificationType.SYSTEM,
    title: 'Nnọọ na YieldShield',
    message: 'See foto ihe ọkụkụ ma ọ bụ anụ na-arịa ọrịa ka ị nweta nyocha na sekọnd ole na ole.',
    body:
      'Pịa Nyocha ka i see foto ihe ọkụkụ, anụ ụlọ, azụ, anụ ụlọ, ma ọ bụ ahịhịa. Ị ga-enweta ọrịa ' +
      'kachasị nwee ike ịbụ, ogo obi ike, na ihe ị ga-eme.\n\n' +
      'Mgbe onye enyemaka ejighị n’aka ọ ga-agwa gị ma zigara gị dọkịnta anụ ụlọ — ikwu eziokwu ' +
      '"ejighị m n’aka" baara uru karịa azịza na-ezighị ezi mana nwere obi ike.',
    ageMinutes: 3,
  },
  {
    type: NotificationType.VACCINATION_REMINDER,
    title: 'Tọọ ncheta mbụ gị',
    message: 'Echefukwala ọgwụ, ọgwụ mgbochi, ma ọ bụ ịgba mmiri ọzọ.',
    body:
      'Mepee Ntọala → Ncheta ka ị tọọ ọgwụ, ọgwụ mgbochi, inye nri, ịgba mmiri, ma ọ bụ nyocha ahụike. ' +
      'Ncheta nwere ike ime kwa ụbọchị, kwa izu, kwa izu abụọ, ma ọ bụ kwa ọnwa.\n\n' +
      'Mgbe oge ruru ọ ga-apụta ebe a, ekwentị gị ga-akpọkwa gị ọ bụrụgodị na ngwa emechiri.',
    ageMinutes: 45,
  },
  {
    type: NotificationType.SEASONAL,
    title: 'Oge udu mmiri na-abịa',
    message: 'Kpochapụ ụzọ mmiri gburugburu ihe ọkụkụ gị tupu nnukwu mmiri ozuzo.',
    body:
      'Mmiri kwụ ọtọ na-akpata ire ere mgbọrọgwụ na ọrịa fungus. Kpochapụ ụzọ dị n’etiti ihe ọkụkụ, ' +
      'welie ihe ọ bụla dinara n’ala mmiri.\n\n' +
      'Ọ bụrụ na ị hụ akwụkwọ ndị dị ala na-acha odo odo yana mgbọrọgwụ dị nro na-acha aja aja mgbe ' +
      'mmiri zochara, see foto — a na-agwọ ire ere mgbọrọgwụ ma ọ bụrụ na achọpụtara ya n’oge.',
    ageMinutes: 26 * 60,
  },
];

const BY_LANGUAGE: Readonly<Record<Language, readonly StarterNotification[]>> = {
  [Language.EN]: EN,
  [Language.HA]: HA,
  [Language.YO]: YO,
  [Language.IG]: IG,
};

export const starterNotificationsFor = (language: Language): readonly StarterNotification[] =>
  BY_LANGUAGE[language] ?? EN;
