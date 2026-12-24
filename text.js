// Every word in the game. The game itself still explains nothing: these are only names, numbers and the menu.
const TEXT = {
  en: { dir: 'ltr', title: 'Soot', cont: 'Continue', fresh: 'New game', chapters: 'Chapters', sound: 'Sound', on: 'on', off: 'off', other: 'فارسی', resume: 'Continue', again: 'Try this part again', home: 'Main menu', back: 'Back', stage: 'Stage', of: 'of', end: 'The end', new: 'new', chapter: n => 'Chapter ' + n, num: n => String(n) },
  fa: { dir: 'rtl', title: 'دوده', cont: 'ادامه', fresh: 'بازی تازه', chapters: 'فصل‌ها', sound: 'صدا', on: 'روشن', off: 'خاموش', other: 'English', resume: 'ادامه', again: 'از نو، همین مرحله', home: 'منوی اصلی', back: 'برگشت', stage: 'مرحله‌ی', of: 'از', end: 'پایان', new: 'تازه', chapter: n => 'فصل ' + 'اول دوم سوم چهارم پنجم ششم هفتم هشتم نهم دهم یازدهم دوازدهم سیزدهم چهاردهم پانزدهم شانزدهم هفدهم هجدهم نوزدهم بیستم'.split(' ')[n - 1], num: n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) }
};
const NAMES = {
  forest: ['Waking', 'بیداری'], swamp: ['Sleeping Water', 'آب‌های خفته'], cave: ['The Mouth of the Mountain', 'دهان کوه'], valley: ['Valley of Wind', 'دره‌ی باد'], river: ['The River Goes One Way', 'رودی که برنمی‌گردد'],
  village: ['The Silent Village', 'روستای بی‌صدا'], wheat: ['The Scarecrows', 'مترسک‌ها'], mine: ['Under Stone', 'زیر سنگ'], train: ['The Last Train', 'آخرین قطار'], circus: ['The Empty Tent', 'چادر خالی'],
  street: ['City of Smoke', 'شهر دود'], house: ['The House That Was', 'خانه‌ای که بود'], under: ['Further Down', 'پایین‌تر'], factory: ['The Furnace', 'کوره'], harbor: ['The Quay', 'اسکله'],
  ship: ['The Leaning Ship', 'کشتی کج'], roofs: ['Above the Smoke', 'بالای دودها'], clock: ['Five to Midnight', 'پنج دقیقه به نیمه‌شب'], ice: ['Thin Ice', 'یخ نازک'], snow: ['Home', 'خانه']
};
