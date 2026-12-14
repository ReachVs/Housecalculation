import { Category, GiftType, Language } from '../types/ledger';
import { CrudErrorCode } from './crud';

export interface Translations {
  defaultEventTitle: string;
  eventTitlePlaceholder: string;
  ceremonyDate: string;
  saved: string;
  saving: string;
  saveError: string;
  exchangeRate: string;
  searchPlaceholder: string;
  allCategories: string;
  showAll: string;
  loadExample: string;
  categoriesBtn: string;
  addGuestBtn: string;
  exportExcelBtn: string;
  totalGuests: string;
  recordedGiftEntries: string;
  cashReceivedUsd: string;
  rawUsdSum: string;
  cashReceivedKhr: string;
  rawKhrSum: string;
  combinedGrandTotal: string;
  hideBalance: string;
  showBalance: string;
  categorySummaryTitle: string;
  clickCategoryToFilter: string;
  colCategory: string;
  colGuests: string;
  colUsd: string;
  colKhr: string;
  colCombinedUsd: string;
  colCombinedKhr: string;
  colShare: string;
  colGuestName: string;
  colCategoryGroup: string;
  colGiftType: string;
  colTotalUsd: string;
  colNotes: string;
  guestNamePlaceholder: string;
  notesPlaceholder: string;
  noMatchingGuests: string;
  noGuestsYet: string;
  addNewRowHint: string;
  filteredSum: string;
  grandTotal: string;
  rateLabel: string;
  guestSingular: string;
  guestPlural: string;
  deleteRowTitle: string;
  manageCategoriesTitle: string;
  manageCategoriesSubtitle: string;
  newCategoryPlaceholder: string;
  addBtn: string;
  badgeColor: string;
  doneBtn: string;
  deleteCategoryMinTooltip: string;
  deleteCategoryReassignTooltip: string;
  deleteCategoryTooltip: string;
  sampleLoadedToast: string;
  exportSuccessToast: string;
  exportFailedToast: string;
  giftTypes: Record<GiftType, string>;
  sheetGuestList: string;
  sheetCategorySummary: string;
  tabGuestList: string;
  tabCategorySummary: string;
  undoBtn: string;
  deletedGuestToast: string;
  restoredGuestToast: string;
  clearSearchLabel: string;
  closeModalLabel: string;
  addGuestModalTitle: string;
  addGuestModalSubtitle: string;
  saveGuestBtn: string;
  cancelBtn: string;
  deleteBtn: string;
  allowDuplicateNameLabel: string;
  confirmDeleteGuestTitle: string;
  confirmDeleteGuestDesc: string;
  guestCreatedToast: string;
  crudErrors: Record<CrudErrorCode, string>;
  totalLabel: string;
  offlineReadyToast: string;
  offlineModeBadge: string;
  cloudSyncBtn: string;
  cloudSyncTitle: string;
  cloudSyncSubtitle: string;
  cloudStatusLocal: string;
  cloudStatusConnecting: string;
  cloudStatusSynced: string;
  cloudStatusPending: string;
  cloudStatusError: string;
  eventCodeLabel: string;
  eventCodePlaceholder: string;
  eventCodeHint: string;
  generateCodeBtn: string;
  connectSyncBtn: string;
  disconnectSyncBtn: string;
  copyJoinLinkBtn: string;
  linkCopiedToast: string;
  firebaseConfigLabel: string;
  firebaseConfigPlaceholder: string;
  firebaseConfigMissingHint: string;
  firebaseConfigSavedBadge: string;
  firebaseConfigEnvBadge: string;
  saveConfigBtn: string;
  clearConfigBtn: string;
  invalidFirebaseConfigError: string;
  invalidEventCodeError: string;
  loginTitle: string;
  loginSubtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  signInBtn: string;
  signingInBtn: string;
  signOutBtn: string;
  loginInvalidCredentials: string;
  loginTooManyAttempts: string;
  loginNetworkError: string;
  loginConfigMissing: string;
  checkingSession: string;
}

const EN: Translations = {
  defaultEventTitle: 'Housewarming Ceremony Ledger',
  eventTitlePlaceholder: 'Housewarming Ceremony Ledger',
  ceremonyDate: 'Ceremony Date:',
  saved: 'Saved',
  saving: 'Saving...',
  saveError: 'Save Error',
  exchangeRate: 'Exchange Rate:',
  searchPlaceholder: 'Search guest name (EN / ខ្មែរ) or notes...',
  allCategories: 'All Categories',
  showAll: 'Show all',
  loadExample: 'Load Example',
  categoriesBtn: 'Categories',
  addGuestBtn: 'Add Guest',
  exportExcelBtn: 'Export Excel',
  totalGuests: 'Total Guests',
  recordedGiftEntries: 'Recorded gift entries',
  cashReceivedUsd: 'Cash Received (USD)',
  rawUsdSum: 'Raw USD column sum',
  cashReceivedKhr: 'Cash Received (KHR)',
  rawKhrSum: 'Raw KHR column sum',
  combinedGrandTotal: 'Combined Grand Total',
  hideBalance: 'Hide balances',
  showBalance: 'Show balances',
  categorySummaryTitle: 'Category Summary & Breakdown',
  clickCategoryToFilter: '(Click any category to filter the table)',
  colCategory: 'Category',
  colGuests: 'Guests',
  colUsd: 'USD ($)',
  colKhr: 'KHR (៛)',
  colCombinedUsd: 'Combined (USD)',
  colCombinedKhr: 'Combined (KHR)',
  colShare: 'Share',
  colGuestName: 'Guest Name',
  colCategoryGroup: 'Category / Group',
  colGiftType: 'Gift Type',
  colTotalUsd: 'Total (USD)',
  colNotes: 'Notes / Gift Item',
  guestNamePlaceholder: 'Type guest name (EN or ខ្មែរ)...',
  notesPlaceholder: 'e.g. ABA, Envelope, Gift item...',
  noMatchingGuests: 'No matching guests found. Try clearing your search/filter or add a new guest.',
  noGuestsYet: 'No guests recorded yet. Click Add Guest to start.',
  addNewRowHint: 'Add new guest row (or press Enter on the last row)',
  filteredSum: 'FILTERED SUM',
  grandTotal: 'GRAND TOTAL',
  rateLabel: 'Rate',
  guestSingular: 'guest',
  guestPlural: 'guests',
  deleteRowTitle: 'Delete row',
  manageCategoriesTitle: 'Manage Guest Categories',
  manageCategoriesSubtitle: "Customize relationship groups (e.g., Neighbor, Sibling's Friend, VIP)",
  newCategoryPlaceholder: 'New category name (e.g. Neighbor, អ្នកជិតខាង)...',
  addBtn: 'Add',
  badgeColor: 'Badge color:',
  doneBtn: 'Done',
  deleteCategoryMinTooltip: 'At least one category is required',
  deleteCategoryReassignTooltip: 'Delete category (guests will be reassigned to the first remaining category)',
  deleteCategoryTooltip: 'Delete category',
  sampleLoadedToast: 'Loaded sample ceremony guests',
  exportSuccessToast: 'Exported to',
  exportFailedToast: 'Failed to export Excel workbook',
  giftTypes: {
    cash: 'Cash',
    bank_qr: 'Bank / QR',
    physical: 'Physical Gift',
  },
  sheetGuestList: 'Guest List',
  sheetCategorySummary: 'Category Summary',
  tabGuestList: 'Guest List',
  tabCategorySummary: 'Category Summary',
  undoBtn: 'Undo',
  deletedGuestToast: 'Guest row removed',
  restoredGuestToast: 'Guest row restored',
  clearSearchLabel: 'Clear search',
  closeModalLabel: 'Close dialog',
  addGuestModalTitle: 'Add Guest Gift',
  addGuestModalSubtitle: 'Validated entry — all required fields are checked before saving.',
  saveGuestBtn: 'Save Guest',
  cancelBtn: 'Cancel',
  deleteBtn: 'Delete',
  allowDuplicateNameLabel: 'Allow duplicate guest name',
  confirmDeleteGuestTitle: 'Delete guest entry?',
  confirmDeleteGuestDesc: 'This will remove the recorded gift entry from totals. You can still Undo right after.',
  guestCreatedToast: 'Guest added',
  crudErrors: {
    GUEST_NAME_REQUIRED: 'Guest name is required.',
    GUEST_NAME_TOO_LONG: 'Guest name is too long (max 120 characters).',
    DUPLICATE_GUEST_NAME: 'A guest with this name already exists. Check "Allow duplicate" if this is another person.',
    INVALID_CATEGORY: 'Selected category does not exist.',
    INVALID_GIFT_TYPE: 'Invalid gift type selected.',
    INVALID_AMOUNT: 'Amount must be a valid non-negative number.',
    AMOUNT_REQUIRED_FOR_CASH: 'Enter a USD or KHR amount greater than 0 for Cash / Bank gifts.',
    NOTES_TOO_LONG: 'Notes are too long (max 300 characters).',
    ENTRY_NOT_FOUND: 'Guest entry no longer exists.',
    CATEGORY_NAME_REQUIRED: 'Category name cannot be empty.',
    CATEGORY_NAME_TOO_LONG: 'Category name is too long (max 50 characters).',
    DUPLICATE_CATEGORY_NAME: 'A category with this name already exists.',
    INVALID_CATEGORY_COLOR: 'Invalid category color.',
    CATEGORY_NOT_FOUND: 'Category not found.',
    LAST_CATEGORY_FORBIDDEN: 'At least one category must remain.',
    CATEGORY_IN_USE: 'Category has guests — reassign them before deleting.',
    INVALID_EXCHANGE_RATE: 'Exchange rate must be between 100 and 100,000 KHR.',
  },
  totalLabel: 'TOTAL',
  offlineReadyToast: 'Ready to work offline',
  offlineModeBadge: 'Offline',
  cloudSyncBtn: 'Sync',
  cloudSyncTitle: 'Cloud Sync (Multi-Device)',
  cloudSyncSubtitle: 'Share one Event Code across phones & laptops. Edits work offline and sync automatically when reconnected.',
  cloudStatusLocal: 'Local Only',
  cloudStatusConnecting: 'Connecting...',
  cloudStatusSynced: 'Synced Live',
  cloudStatusPending: 'Saved offline · will sync',
  cloudStatusError: 'Sync Error',
  eventCodeLabel: 'Shared Event Code',
  eventCodePlaceholder: 'e.g. SOKHA-2026',
  eventCodeHint: '6–32 letters, numbers, or hyphens. Enter the same code on every device.',
  generateCodeBtn: 'Generate',
  connectSyncBtn: 'Connect & Sync',
  disconnectSyncBtn: 'Disconnect (Local Only)',
  copyJoinLinkBtn: 'Copy Share Link',
  linkCopiedToast: 'Share link copied!',
  firebaseConfigLabel: 'Firebase Web Config',
  firebaseConfigPlaceholder: 'Paste firebaseConfig JSON from Firebase Console...',
  firebaseConfigMissingHint: 'Add VITE_FIREBASE_* in .env or paste your Firebase Web App config below (enable Firestore + Anonymous Auth).',
  firebaseConfigSavedBadge: 'Configured (In-App)',
  firebaseConfigEnvBadge: 'Configured (.env)',
  saveConfigBtn: 'Save Config',
  clearConfigBtn: 'Reset Config',
  invalidFirebaseConfigError: 'Could not read Firebase config. Make sure apiKey, authDomain, projectId, and appId are included.',
  invalidEventCodeError: 'Event code must be 6–32 characters (letters, numbers, or hyphens).',
  loginTitle: 'Authorized Staff Sign In',
  loginSubtitle: 'Sign in with your authorized account to access and sync the gift ledger.',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter password',
  signInBtn: 'Sign In',
  signingInBtn: 'Signing in...',
  signOutBtn: 'Sign Out',
  loginInvalidCredentials: 'Invalid email or password.',
  loginTooManyAttempts: 'Too many failed attempts. Please wait a few minutes and try again.',
  loginNetworkError: 'Network error. Connect to the internet to sign in for the first time.',
  loginConfigMissing: 'Authentication is not configured. Contact the administrator.',
  checkingSession: 'Verifying session...',
};

const KM: Translations = {
  defaultEventTitle: 'បញ្ជីចំណងដៃឡើងផ្ទះថ្មី / មង្គលការ',
  eventTitlePlaceholder: 'បញ្ជីចំណងដៃឡើងផ្ទះថ្មី',
  ceremonyDate: 'កាលបរិច្ឆេទកម្មវិធី៖',
  saved: 'បានរក្សាទុក',
  saving: 'កំពុងរក្សាទុក...',
  saveError: 'រក្សាទុកមិនជោគជ័យ',
  exchangeRate: 'អត្រាប្តូរប្រាក់៖',
  searchPlaceholder: 'ស្វែងរកឈ្មោះភ្ញៀវ ឬ កំណត់សម្គាល់...',
  allCategories: 'ក្រុមភ្ញៀវទាំងអស់',
  showAll: 'បង្ហាញទាំងអស់',
  loadExample: 'ដាក់ទិន្នន័យគំរូ',
  categoriesBtn: 'ក្រុមភ្ញៀវ',
  addGuestBtn: 'បន្ថែមភ្ញៀវ',
  exportExcelBtn: 'នាំចេញ Excel',
  totalGuests: 'ចំនួនភ្ញៀវសរុប',
  recordedGiftEntries: 'ចំនួនភ្ញៀវបានកត់ត្រា',
  cashReceivedUsd: 'ប្រាក់ដុល្លារសរុប (USD)',
  rawUsdSum: 'សរុបជួរឈរប្រាក់ដុល្លារ',
  cashReceivedKhr: 'ប្រាក់រៀលសរុប (KHR)',
  rawKhrSum: 'សរុបជួរឈរប្រាក់រៀល',
  combinedGrandTotal: 'សរុបទឹកប្រាក់ទាំងអស់',
  hideBalance: 'លាក់ទឹកប្រាក់សរុប',
  showBalance: 'បង្ហាញទឹកប្រាក់សរុប',
  categorySummaryTitle: 'សង្ខេបតាមក្រុមភ្ញៀវ',
  clickCategoryToFilter: '(ចុចលើក្រុមណាមួយដើម្បីត្រងតារាង)',
  colCategory: 'ក្រុមភ្ញៀវ',
  colGuests: 'ចំនួនភ្ញៀវ',
  colUsd: 'ដុល្លារ ($)',
  colKhr: 'រៀល (៛)',
  colCombinedUsd: 'សរុបជាដុល្លារ',
  colCombinedKhr: 'សរុបជារៀល',
  colShare: 'ភាគរយ',
  colGuestName: 'ឈ្មោះភ្ញៀវ',
  colCategoryGroup: 'ក្រុម / ទំនាក់ទំនង',
  colGiftType: 'ប្រភេទចំណងដៃ',
  colTotalUsd: 'សរុប (USD)',
  colNotes: 'កំណត់សម្គាល់ / វត្ថុអនុស្សាវរីយ៍',
  guestNamePlaceholder: 'វាយឈ្មោះភ្ញៀវ (ខ្មែរ ឬ អង់គ្លេស)...',
  notesPlaceholder: 'ឧ. ABA, ស្រោមសំបុត្រ, ឆ្នាំងបាយ...',
  noMatchingGuests: 'រកមិនឃើញឈ្មោះភ្ញៀវទេ។ សូមសម្អាតការស្វែងរក ឬ បន្ថែមភ្ញៀវថ្មី។',
  noGuestsYet: 'មិនទាន់មានទិន្នន័យភ្ញៀវនៅឡើយទេ។ សូមចុច បន្ថែមភ្ញៀវ ដើម្បីចាប់ផ្តើម។',
  addNewRowHint: 'បន្ថែមជួរភ្ញៀវថ្មី (ឬ ចុច Enter នៅជួរចុងក្រោយ)',
  filteredSum: 'សរុបដែលបានត្រង',
  grandTotal: 'សរុបរួមទាំងអស់',
  rateLabel: 'អត្រា',
  guestSingular: 'នាក់',
  guestPlural: 'នាក់',
  deleteRowTitle: 'លុបជួរនេះ',
  manageCategoriesTitle: 'គ្រប់គ្រងក្រុមភ្ញៀវ',
  manageCategoriesSubtitle: 'បន្ថែម ឬ កែប្រែក្រុមទំនាក់ទំនង (ឧ. អ្នកជិតខាង, មិត្តភក្តិបងប្អូន, VIP)',
  newCategoryPlaceholder: 'ឈ្មោះក្រុមថ្មី (ឧ. អ្នកជិតខាង, VIP)...',
  addBtn: 'បន្ថែម',
  badgeColor: 'ពណ៌សម្គាល់៖',
  doneBtn: 'រួចរាល់',
  deleteCategoryMinTooltip: 'ត្រូវមានយ៉ាងហោចណាស់មួយក្រុម',
  deleteCategoryReassignTooltip: 'លុបក្រុមនេះ (ភ្ញៀវនឹងត្រូវផ្លាស់ទៅក្រុមដំបូងដែលនៅសល់)',
  deleteCategoryTooltip: 'លុបក្រុមនេះ',
  sampleLoadedToast: 'បានបញ្ចូលទិន្នន័យភ្ញៀវគំរូរួចរាល់',
  exportSuccessToast: 'បាននាំចេញទៅកាន់',
  exportFailedToast: 'នាំចេញឯកសារ Excel មិនជោគជ័យទេ',
  giftTypes: {
    cash: 'សាច់ប្រាក់',
    bank_qr: 'ធនាគារ / QR',
    physical: 'កាដូ / វត្ថុអនុស្សាវរីយ៍',
  },
  sheetGuestList: 'Guest List',
  sheetCategorySummary: 'Category Summary',
  tabGuestList: 'បញ្ជីភ្ញៀវ',
  tabCategorySummary: 'សង្ខេបតាមក្រុមភ្ញៀវ',
  undoBtn: 'ត្រឡប់វិញ',
  deletedGuestToast: 'បានលុបជួរភ្ញៀវ',
  restoredGuestToast: 'បានស្តារជួរភ្ញៀវវិញ',
  clearSearchLabel: 'សម្អាតការស្វែងរក',
  closeModalLabel: 'បិទផ្ទាំង',
  addGuestModalTitle: 'បន្ថែមចំណងដៃភ្ញៀវ',
  addGuestModalSubtitle: 'ប្រព័ន្ធនឹងផ្ទៀងផ្ទាត់ទិន្នន័យឱ្យត្រឹមត្រូវមុនពេលរក្សាទុក។',
  saveGuestBtn: 'រក្សាទុកភ្ញៀវ',
  cancelBtn: 'បោះបង់',
  deleteBtn: 'លុប',
  allowDuplicateNameLabel: 'អនុញ្ញាតឱ្យប្រើឈ្មោះភ្ញៀវដូចគ្នា',
  confirmDeleteGuestTitle: 'លុបទិន្នន័យភ្ញៀវនេះមែនទេ?',
  confirmDeleteGuestDesc: 'ទឹកប្រាក់ចំណងដៃរបស់ភ្ញៀវនេះនឹងត្រូវដកចេញពីសរុប។ អ្នកនៅតែអាចចុច ត្រឡប់វិញ ភ្លាមៗបាន។',
  guestCreatedToast: 'បានបន្ថែមភ្ញៀវរួចរាល់',
  crudErrors: {
    GUEST_NAME_REQUIRED: 'សូមបញ្ចូលឈ្មោះភ្ញៀវ។',
    GUEST_NAME_TOO_LONG: 'ឈ្មោះភ្ញៀវវែងពេក (អតិបរមា 120 តួអក្សរ)។',
    DUPLICATE_GUEST_NAME: 'មានឈ្មោះភ្ញៀវនេះរួចហើយ។ សូមធីក "អនុញ្ញាតឱ្យប្រើឈ្មោះដូចគ្នា" បើជាភ្ញៀវផ្សេងគ្នា។',
    INVALID_CATEGORY: 'ក្រុមភ្ញៀវដែលជ្រើសរើសមិនត្រឹមត្រូវទេ។',
    INVALID_GIFT_TYPE: 'ប្រភេទចំណងដៃមិនត្រឹមត្រូវទេ។',
    INVALID_AMOUNT: 'ចំនួនទឹកប្រាក់ត្រូវតែជាលេខវិជ្ជមាន។',
    AMOUNT_REQUIRED_FOR_CASH: 'សូមបញ្ចូលទឹកប្រាក់ USD ឬ KHR ធំជាង 0 សម្រាប់សាច់ប្រាក់ ឬ ធនាគារ។',
    NOTES_TOO_LONG: 'កំណត់សម្គាល់វែងពេក (អតិបរមា 300 តួអក្សរ)។',
    ENTRY_NOT_FOUND: 'រកមិនឃើញទិន្នន័យភ្ញៀវនេះទេ។',
    CATEGORY_NAME_REQUIRED: 'ឈ្មោះក្រុមភ្ញៀវមិនអាចទទេបានទេ។',
    CATEGORY_NAME_TOO_LONG: 'ឈ្មោះក្រុមភ្ញៀវវែងពេក (អតិបរមា 50 តួអក្សរ)។',
    DUPLICATE_CATEGORY_NAME: 'មានឈ្មោះក្រុមភ្ញៀវនេះរួចហើយ។',
    INVALID_CATEGORY_COLOR: 'ពណ៌ក្រុមមិនត្រឹមត្រូវទេ។',
    CATEGORY_NOT_FOUND: 'រកមិនឃើញក្រុមភ្ញៀវនេះទេ។',
    LAST_CATEGORY_FORBIDDEN: 'ត្រូវតែមានក្រុមភ្ញៀវយ៉ាងហោចណាស់មួយ។',
    CATEGORY_IN_USE: 'ក្រុមនេះមានភ្ញៀវ — សូមផ្លាស់ប្តូរក្រុមភ្ញៀវមុនពេលលុប។',
    INVALID_EXCHANGE_RATE: 'អត្រាប្តូរប្រាក់ត្រូវតែនៅចន្លោះ 100 ដល់ 100,000 រៀល។',
  },
  totalLabel: 'សរុប',
  offlineReadyToast: 'រួចរាល់សម្រាប់ប្រើប្រាស់ដោយគ្មានអ៊ីនធឺណិត',
  offlineModeBadge: 'គ្មានអ៊ីនធឺណិត',
  cloudSyncBtn: 'សមកាលកម្ម',
  cloudSyncTitle: 'សមកាលកម្មពពក (ច្រើនឧបករណ៍)',
  cloudSyncSubtitle: 'ប្រើកូដកម្មវិធីដូចគ្នាលើទូរស័ព្ទ និងកុំព្យូទ័រ។ អាចកែប្រែដោយគ្មានអ៊ីនធឺណិត ហើយនឹងសមកាលកម្មស្វ័យប្រវត្តិពេលមានអ៊ីនធឺណិតវិញ។',
  cloudStatusLocal: 'រក្សាទុកក្នុងឧបករណ៍តែប៉ុណ្ណោះ',
  cloudStatusConnecting: 'កំពុងភ្ជាប់...',
  cloudStatusSynced: 'បានសមកាលកម្មផ្ទាល់',
  cloudStatusPending: 'រក្សាទុក Offline · នឹងផ្ញើពេលមានអ៊ីនធឺណិត',
  cloudStatusError: 'មានបញ្ហាសមកាលកម្ម',
  eventCodeLabel: 'កូដកម្មវិធីរួម (Event Code)',
  eventCodePlaceholder: 'ឧ. SOKHA-2026',
  eventCodeHint: '៦–៣២ តួអក្សរ (អក្សរអង់គ្លេស លេខ ឬ -)។ វាយកូដដូចគ្នាលើឧបករណ៍នីមួយៗ។',
  generateCodeBtn: 'បង្កើតកូដ',
  connectSyncBtn: 'ភ្ជាប់ និងសមកាលកម្ម',
  disconnectSyncBtn: 'ផ្តាច់ (ប្រើតែក្នុងឧបករណ៍)',
  copyJoinLinkBtn: 'ចម្លងតំណភ្ជាប់ចែករំលែក',
  linkCopiedToast: 'បានចម្លងតំណភ្ជាប់រួចរាល់!',
  firebaseConfigLabel: 'ការកំណត់ Firebase Web Config',
  firebaseConfigPlaceholder: 'បិទភ្ជាប់ firebaseConfig JSON ពី Firebase Console...',
  firebaseConfigMissingHint: 'បន្ថែម VITE_FIREBASE_* ក្នុង .env ឬ បិទភ្ជាប់ Firebase Web App config ខាងក្រោម (បើក Firestore + Anonymous Auth)។',
  firebaseConfigSavedBadge: 'បានកំណត់ (ក្នុងកម្មវិធី)',
  firebaseConfigEnvBadge: 'បានកំណត់ (.env)',
  saveConfigBtn: 'រក្សាទុកការកំណត់',
  clearConfigBtn: 'លុបការកំណត់',
  invalidFirebaseConfigError: 'មិនអាចអានការកំណត់ Firebase បានទេ។ សូមពិនិត្យថាមាន apiKey, authDomain, projectId និង appId។',
  invalidEventCodeError: 'កូដកម្មវិធីត្រូវមាន ៦–៣២ តួអក្សរ (អក្សរអង់គ្លេស លេខ ឬ -)។',
  loginTitle: 'ចូលប្រើប្រាស់សម្រាប់អ្នកគ្រប់គ្រង',
  loginSubtitle: 'សូមចូលគណនីដែលបានអនុញ្ញាត ដើម្បីចូលមើល និងកត់ត្រាបញ្ជីចំណងដៃ។',
  emailLabel: 'អ៊ីមែល',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'ពាក្យសម្ងាត់',
  passwordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់',
  signInBtn: 'ចូលប្រើប្រាស់',
  signingInBtn: 'កំពុងផ្ទៀងផ្ទាត់...',
  signOutBtn: 'ចាកចេញ',
  loginInvalidCredentials: 'អ៊ីមែល ឬ ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។',
  loginTooManyAttempts: 'ព្យាយាមខុសច្រើនដងពេក។ សូមរង់ចាំបន្តិចរួចសាកល្បងម្តងទៀត។',
  loginNetworkError: 'មិនមានអ៊ីនធឺណិត។ សូមភ្ជាប់អ៊ីនធឺណិតដើម្បីចូលប្រើប្រាស់លើកដំបូង។',
  loginConfigMissing: 'មិនទាន់បានកំណត់ប្រព័ន្ធផ្ទៀងផ្ទាត់ទេ។ សូមទាក់ទងអ្នកគ្រប់គ្រង។',
  checkingSession: 'កំពុងពិនិត្យសិទ្ធិចូលប្រើ...',
};

export const TRANSLATIONS: Record<Language, Translations> = {
  en: EN,
  km: KM,
};

const DEFAULT_KM_BY_ID: Record<string, string> = {
  'dad-relative': 'សាច់ញាតិខាងឪពុក',
  'dad-coworker': 'មិត្តរួមការងារឪពុក',
  'dad-friend': 'មិត្តភក្តិឪពុក',
  'mom-relative': 'សាច់ញាតិខាងម្តាយ',
  'mom-friend': 'មិត្តភក្តិម្តាយ',
  'my-friend': 'មិត្តភក្តិខ្ញុំ',
};

/**
 * Returns the display label for a category in the active language.
 * Custom categories (without nameKm) show their user-entered name in both languages.
 */
export function getCategoryLabel(category: Category, lang: Language): string {
  if (lang === 'km') {
    return category.nameKm || DEFAULT_KM_BY_ID[category.id] || category.name;
  }
  return category.name;
}
