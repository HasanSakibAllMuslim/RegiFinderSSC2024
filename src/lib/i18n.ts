export type Language = 'en' | 'bn';

export interface CopyBundle {
  navLookup: string;
  navSaved: string;
  navGuide: string;
  boardTag: string;
  heroTitle: string;
  heroSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  rollLabel: string;
  rollPlaceholder: string;
  rollHint: string;
  regLabel: string;
  regPlaceholder: string;
  regHint: string;
  searchBtn: string;
  searchingBtn: string;
  clearBtn: string;
  privacyNote: string;
  errRoll: string;
  errReg: string;
  errOffline: string;
  connectingMsg: string;
  successMsg: string;
  notFoundMsg: string;
  resultTitle: string;
  resultEmptyTitle: string;
  resultEmptyBody: string;
  printBtn: string;
  downloadBtn: string;
  saveBtn: string;
  savedBadge: string;
  savedTitle: string;
  savedSubtitle: string;
  savedEmpty: string;
  clearHistory: string;
  removeItem: string;
  offlineBanner: string;
  guideTitle: string;
  guideSteps: string[];
  installApp: string;
  installIOS: string;
  iosTitle: string;
  iosBody1: string;
  iosBody2: string;
  close: string;
  tabLookup: string;
  tabSaved: string;
}

export const COPY: Record<Language, CopyBundle> = {
  en: {
    navLookup: 'Lookup',
    navSaved: 'Saved',
    navGuide: 'Guide',
    boardTag: 'Mymensingh Education Board · SSC2024',
    heroTitle: 'Check your SSC2024 result quickly and save it offline.',
    heroSubtitle:
      'Enter your 6-digit roll number to look up your result. Add your 10-digit registration number (optional) for subject-wise marks.',
    formTitle: 'Student Credentials',
    formSubtitle: 'Numbers are sent directly to the Mymensingh Board endpoint.',
    rollLabel: 'Roll Number',
    rollPlaceholder: 'e.g. 123456',
    rollHint: '6 digits (required)',
    regLabel: 'Registration Number',
    regPlaceholder: 'Optional · 10 digits for full marks',
    regHint: 'Optional (10 digits)',
    searchBtn: 'Search Result',
    searchingBtn: 'Searching board...',
    clearBtn: 'Clear',
    privacyNote: 'Your roll and registration numbers are never logged on the server.',
    errRoll: 'Roll number must contain exactly 6 digits.',
    errReg: 'Registration number must be 10 digits (or leave it blank).',
    errOffline: 'You are currently offline. Reconnect to search, or open a saved result.',
    connectingMsg: 'Connecting to Mymensingh Education Board...',
    successMsg: 'Official board response received.',
    notFoundMsg: 'The board server returned no marksheet for these numbers. Verify your Roll and Registration numbers.',
    resultTitle: 'Official Board Response',
    resultEmptyTitle: 'No marksheet loaded yet',
    resultEmptyBody:
      'Submit a valid 6-digit roll number and 10-digit registration number to preview, print, or save the official marksheet here.',
    printBtn: 'Print / PDF',
    downloadBtn: 'Save HTML',
    saveBtn: 'Save Offline',
    savedBadge: 'Saved Offline',
    savedTitle: 'Saved Marksheets',
    savedSubtitle: 'Stored only on this device for offline access.',
    savedEmpty: 'No saved results yet. Valid marksheets you look up can be saved here for offline viewing.',
    clearHistory: 'Clear All',
    removeItem: 'Remove',
    offlineBanner: 'Offline mode — you can still view saved marksheets on this device.',
    guideTitle: 'How Lookup & Offline Access Work',
    guideSteps: [
      'Enter your 6-digit SSC2024 roll number and 10-digit registration number using the numeric keypad.',
      'The server forwards your request to Mymensingh Education Board and displays the official marksheet securely.',
      'Save any marksheet to access it offline later, or tap Print / PDF to export a copy.',
    ],
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    iosTitle: 'Install ResultFinder',
    iosBody1: '1. Tap the Share button in your browser toolbar.',
    iosBody2: '2. Scroll down and select Add to Home Screen.',
    close: 'Close',
    tabLookup: 'Lookup',
    tabSaved: 'Saved',
  },
  bn: {
    navLookup: 'ফলাফল খুঁজুন',
    navSaved: 'সংরক্ষিত',
    navGuide: 'নির্দেশনা',
    boardTag: 'ময়মনসিংহ শিক্ষা বোর্ড · এইচএসসি ২০২৬',
    heroTitle: 'সহজে এইচএসসি ফলাফল দেখুন এবং অফলাইনে সংরক্ষণ করুন।',
    heroSubtitle:
      'ফলাফল দেখতে আপনার ৬ সংখ্যার রোল নম্বর লিখুন। বিস্তারিত নম্বরসহ মার্কশিটের জন্য ১০ সংখ্যার রেজিস্ট্রেশন নম্বর (ঐচ্ছিক) দিন।',
    formTitle: 'শিক্ষার্থীর তথ্য',
    formSubtitle: 'তথ্য সরাসরি ময়মনসিংহ শিক্ষা বোর্ডের সার্ভারে পাঠানো হয়।',
    rollLabel: 'রোল নম্বর',
    rollPlaceholder: 'যেমন: 123456',
    rollHint: '৬ সংখ্যা (আবশ্যিক)',
    regLabel: 'রেজিস্ট্রেশন নম্বর',
    regPlaceholder: 'ঐচ্ছিক · মার্কসের জন্য ১০ সংখ্যা',
    regHint: 'ঐচ্ছিক (১০ সংখ্যা)',
    searchBtn: 'ফলাফল খুঁজুন',
    searchingBtn: 'বোর্ডে খোঁজা হচ্ছে...',
    clearBtn: 'মুছুন',
    privacyNote: 'আপনার রোল ও রেজিস্ট্রেশন নম্বর সার্ভারে সংরক্ষণ করা হয় না।',
    errRoll: 'রোল নম্বর অবশ্যই ৬ সংখ্যার হতে হবে।',
    errReg: 'রেজিস্ট্রেশন নম্বর দিলে অবশ্যই ১০ সংখ্যার হতে হবে (অথবা খালি রাখুন)।',
    errOffline: 'আপনি বর্তমানে অফলাইনে আছেন। নতুন ফলাফল খুঁজতে ইন্টারনেট সংযোগ চালু করুন অথবা সংরক্ষিত ফলাফল দেখুন।',
    connectingMsg: 'ময়মনসিংহ শিক্ষা বোর্ডের সার্ভারে সংযোগ করা হচ্ছে...',
    successMsg: 'বোর্ড থেকে ফলাফল পাওয়া গেছে।',
    notFoundMsg: 'এই তথ্যের জন্য কোনো মার্কশিট পাওয়া যায়নি। রোল ও রেজিস্ট্রেশন নম্বর যাচাই করুন।',
    resultTitle: 'বোর্ডের ফলাফল',
    resultEmptyTitle: 'এখনো কোনো ফলাফল লোড করা হয়নি',
    resultEmptyBody:
      'সঠিক ৬ সংখ্যার রোল এবং ১০ সংখ্যার রেজিস্ট্রেশন নম্বর দিয়ে অনুসন্ধান করলে অফিসিয়াল মার্কশিট এখানে দেখা যাবে।',
    printBtn: 'প্রিন্ট / PDF',
    downloadBtn: 'HTML ডাউনলোড',
    saveBtn: 'অফলাইনে সেভ',
    savedBadge: 'সেভ করা আছে',
    savedTitle: 'সংরক্ষিত ফলাফল',
    savedSubtitle: 'অফলাইনে দেখার জন্য শুধু এই ডিভাইসে সংরক্ষিত।',
    savedEmpty: 'এখনো কোনো ফলাফল সংরক্ষণ করা হয়নি। ফলাফল পাওয়ার পর তা অফলাইনে দেখার জন্য সেভ করতে পারবেন।',
    clearHistory: 'সব মুছুন',
    removeItem: 'বাদ দিন',
    offlineBanner: 'অফলাইন মোড — সংরক্ষিত ফলাফলগুলো এখনো দেখা যাবে।',
    guideTitle: 'ব্যবহারের নিয়মাবলি',
    guideSteps: [
      '৬ সংখ্যার রোল নম্বর এবং ১০ সংখ্যার রেজিস্ট্রেশন নম্বর লিখুন।',
      'অ্যাপটি সরাসরি ময়মনসিংহ শিক্ষা বোর্ড থেকে আপনার ফলাফল এনে মার্কশিট আকারে দেখাবে।',
      'পরবর্তীতে ইন্টারনেট ছাড়াই দেখতে অফলাইনে সেভ করুন অথবা প্রিন্ট / PDF হিসেবে সংরক্ষণ করুন।',
    ],
    installApp: 'অ্যাপ ইনস্টল',
    installIOS: 'iOS-এ ইনস্টল',
    iosTitle: 'ResultFinder ইনস্টল করুন',
    iosBody1: '১. আপনার ব্রাউজারের Share বাটনে ট্যাপ করুন।',
    iosBody2: '২. নিচে স্ক্রল করে Add to Home Screen নির্বাচন করুন।',
    close: 'বন্ধ করুন',
    tabLookup: 'অনুসন্ধান',
    tabSaved: 'সংরক্ষিত',
  },
};
