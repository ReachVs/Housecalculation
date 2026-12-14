import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Tags,
  Download,
  CheckCircle2,
  Loader2,
  ArrowRightLeft,
  Languages,
  SlidersHorizontal,
  Cloud,
  CloudOff,
  LogOut,
  X,
} from 'lucide-react';
import { Category, Language, TextScale } from '../types/ledger';
import { getCategoryLabel, TRANSLATIONS } from '../utils/i18n';
import { CloudSyncState } from '../services/firebaseSync';

interface ToolbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  textScale: TextScale;
  onTextScaleChange: (scale: TextScale) => void;
  eventTitle: string;
  onEventTitleChange: (title: string) => void;
  eventDate: string;
  onEventDateChange: (date: string) => void;
  exchangeRate: number;
  onExchangeRateChange: (rate: number) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategoryId: string;
  onSelectedCategoryChange: (id: string) => void;
  categories: Category[];
  saveStatus: 'saved' | 'saving' | 'error';
  hasPopulatedEntries: boolean;
  onAddRow: () => void;
  onOpenCategoryManager: () => void;
  onExportXlsx: () => void;
  onLoadSampleData: () => void;
  syncState: CloudSyncState;
  roomCode: string;
  onOpenCloudSync: () => void;
  userEmail?: string | null;
  onSignOut?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  language,
  onLanguageChange,
  textScale,
  onTextScaleChange,
  eventTitle,
  onEventTitleChange,
  eventDate,
  onEventDateChange,
  exchangeRate,
  onExchangeRateChange,
  searchQuery,
  onSearchChange,
  selectedCategoryId,
  onSelectedCategoryChange,
  categories,
  saveStatus,
  hasPopulatedEntries,
  onAddRow,
  onOpenCategoryManager,
  onExportXlsx,
  onLoadSampleData,
  syncState,
  roomCode,
  onOpenCloudSync,
  userEmail,
  onSignOut,
}) => {
  const t = TRANSLATIONS[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="apple-glass-bar border-b border-[#e4e3f0] shrink-0 z-30">
      {/* MOBILE HEADER (< md): Slim 2-row non-stacking chrome + collapsible tools drawer */}
      <div className="md:hidden">
        {/* Mobile Row 1: Brand + Title + Save Status + Menu Toggle + Primary Add */}
        <div className="px-3 py-2 flex items-center gap-2 border-b border-[#f0eff7]">
          <div className="w-7 h-7 rounded-lg bg-[#252340] text-white flex items-center justify-center shadow-xs shrink-0">
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#d8daf9]" />
          </div>

          <input
            type="text"
            value={eventTitle}
            onChange={(e) => onEventTitleChange(e.target.value)}
            aria-label="Event Title"
            placeholder={t.eventTitlePlaceholder}
            className="font-bold text-sm text-[#1c1a30] bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#564ec2] rounded-lg px-1.5 py-0.5 -ml-1 flex-1 min-w-0 truncate"
          />

          <span
            aria-label={
              saveStatus === 'saved'
                ? t.saved
                : saveStatus === 'saving'
                ? t.saving
                : t.saveError
            }
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
              saveStatus === 'saved'
                ? 'bg-[#eeedfa] text-[#3f3a75]'
                : saveStatus === 'saving'
                ? 'bg-amber-50 text-amber-800'
                : 'bg-rose-50 text-rose-800'
            }`}
          >
            {saveStatus === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
          </span>

          <button
            type="button"
            onClick={onOpenCloudSync}
            aria-label={t.cloudSyncTitle}
            title={roomCode ? `${t.cloudSyncTitle} (${roomCode})` : t.cloudSyncTitle}
            className={`apple-press inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] ${
              syncState === 'synced'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : syncState === 'pending'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : syncState === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-[#f3f2fa] text-[#252340] border-[#dcdaf0]'
            }`}
          >
            {syncState === 'connecting' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : syncState === 'local' || syncState === 'pending' ? (
              <CloudOff className="w-4 h-4" />
            ) : (
              <Cloud className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Settings and tools"
            className={`apple-press inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] ${
              mobileMenuOpen
                ? 'bg-[#252340] text-white border-[#252340]'
                : 'bg-[#f3f2fa] text-[#252340] border-[#dcdaf0]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <SlidersHorizontal className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onAddRow}
            aria-label={t.addGuestBtn}
            className="apple-press inline-flex items-center gap-1 px-2.5 h-8 text-xs font-semibold text-white bg-[#252340] hover:bg-[#35325a] rounded-full shadow-xs shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2]"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>{t.addBtn}</span>
          </button>
        </div>

        {/* Mobile Expandable Settings & Actions Panel */}
        {mobileMenuOpen && (
          <div className="animate-apple-sheet px-3 py-2.5 bg-[#f7f6fc] border-b border-[#dcdaf0] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              {/* Language Switcher */}
              <div
                className="inline-flex items-center bg-white border border-[#dcdaf0] rounded-full p-0.5"
                role="group"
                aria-label="Language Selector"
              >
                <Languages className="w-3.5 h-3.5 text-[#564ec2] ml-2 mr-1" />
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  aria-pressed={language === 'en'}
                  className={`apple-press px-2.5 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                    language === 'en'
                      ? 'bg-[#252340] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('km')}
                  aria-pressed={language === 'km'}
                  className={`apple-press px-2.5 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                    language === 'km'
                      ? 'bg-[#252340] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  ខ្មែរ
                </button>
              </div>

              {/* Text Size Switcher */}
              <div
                className="inline-flex items-center bg-white border border-[#dcdaf0] rounded-full p-0.5"
                role="group"
                aria-label="Text Size"
              >
                <button
                  type="button"
                  onClick={() => onTextScaleChange('comfortable')}
                  aria-pressed={textScale === 'comfortable'}
                  className={`apple-press px-2.5 py-1 text-xs font-bold rounded-full cursor-pointer ${
                    textScale === 'comfortable'
                      ? 'bg-[#252340] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => onTextScaleChange('large')}
                  aria-pressed={textScale === 'large'}
                  className={`apple-press px-2.5 py-1 text-xs font-bold rounded-full cursor-pointer ${
                    textScale === 'large'
                      ? 'bg-[#252340] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  A+
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-1.5 bg-white border border-[#dcdaf0] rounded-full px-2.5 py-1 min-w-0">
                <ArrowRightLeft className="w-3.5 h-3.5 text-[#564ec2] shrink-0" />
                <span className="text-xs font-bold text-[#1c1a30] whitespace-nowrap">
                  1$ =
                </span>
                <input
                  type="number"
                  min={100}
                  step={10}
                  value={exchangeRate || ''}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > 0) onExchangeRateChange(val);
                  }}
                  aria-label="Exchange Rate KHR per USD"
                  className="w-full min-w-0 text-right text-xs font-bold tabular-nums text-[#252340] bg-[#f7f6fc] border border-[#dcdaf0] rounded-full px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                />
                <span className="text-xs font-bold text-[#252340] shrink-0">៛</span>
              </div>

              <input
                type="date"
                value={eventDate}
                onChange={(e) => onEventDateChange(e.target.value)}
                aria-label="Ceremony Date"
                className="text-xs font-medium text-slate-700 bg-white border border-[#dcdaf0] rounded-full px-2.5 py-1 shrink-0 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCloudSync();
                }}
                className={`apple-press flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-full border whitespace-nowrap cursor-pointer ${
                  syncState === 'synced'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : syncState === 'pending'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : syncState === 'error'
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : 'bg-white text-[#252340] border-[#d5d3e8]'
                }`}
              >
                {syncState === 'local' || syncState === 'pending' ? (
                  <CloudOff className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {roomCode ? roomCode : t.cloudSyncBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCategoryManager();
                }}
                className="apple-press flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#252340] bg-white border border-[#d5d3e8] rounded-full whitespace-nowrap cursor-pointer"
              >
                <Tags className="w-3.5 h-3.5 text-[#564ec2] shrink-0" />
                <span className="truncate">{t.categoriesBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onExportXlsx();
                }}
                className="apple-press flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#252340] bg-[#ecebfa] border border-[#cfccef] rounded-full whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#3f3a75] shrink-0" />
                <span className="truncate">{t.exportExcelBtn}</span>
              </button>
            </div>

            {!hasPopulatedEntries && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLoadSampleData();
                }}
                className="apple-press w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#3f3a75] bg-white border border-[#d0cef0] rounded-full whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.loadExample}</span>
              </button>
            )}

            {onSignOut && (
              <div className="pt-2 border-t border-[#e4e3f0] flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600 truncate">
                  {userEmail ?? ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="apple-press inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-full whitespace-nowrap cursor-pointer shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  {t.signOutBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mobile Row 2: Single-line Search + Category Filter */}
        <div className="px-3 py-1.5 flex items-center gap-2 bg-[#fafafd]">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-8 pr-6 py-1 text-xs text-[#1c1a30] placeholder:text-slate-500 bg-white border border-[#d5d3e8] rounded-full focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.clearSearchLabel}
                className="apple-press absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-[#1c1a30] rounded-full p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <select
            value={selectedCategoryId}
            onChange={(e) => onSelectedCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="text-xs font-medium bg-white border border-[#d5d3e8] rounded-full px-2.5 py-1 text-[#1c1a30] w-[42%] max-w-[155px] shrink-0 truncate focus:outline-none focus:ring-2 focus:ring-[#564ec2] cursor-pointer"
          >
            <option value="all">
              {t.allCategories} ({categories.length})
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {getCategoryLabel(cat, language)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DESKTOP / TABLET HEADER (>= md): Clean 2-row toolbar */}
      <div className="hidden md:block">
        {/* Top Minimal Brand, Language Switcher & Exchange Rate Bar */}
        <div className="px-4 py-2 flex items-center justify-between gap-2 border-b border-[#f0eff7]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* App icon badge */}
            <div className="w-8 h-8 rounded-xl bg-[#252340] text-white flex items-center justify-center shadow-xs shrink-0">
              <FileSpreadsheet className="w-4 h-4 text-[#d8daf9]" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => onEventTitleChange(e.target.value)}
                  aria-label="Event Title"
                  placeholder={t.eventTitlePlaceholder}
                  className="font-bold text-base text-[#1c1a30] bg-transparent hover:bg-[#f3f2fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#564ec2] rounded-lg px-1.5 py-0.5 -ml-1.5 w-full max-w-[260px] xl:max-w-[340px] truncate"
                />
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                    saveStatus === 'saved'
                      ? 'bg-[#eeedfa] text-[#3f3a75]'
                      : saveStatus === 'saving'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-rose-50 text-rose-800'
                  }`}
                >
                  {saveStatus === 'saving' ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3" />
                  )}
                  <span className="hidden lg:inline">
                    {saveStatus === 'saved'
                      ? t.saved
                      : saveStatus === 'saving'
                      ? t.saving
                      : t.saveError}
                  </span>
                </span>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => onEventDateChange(e.target.value)}
                  aria-label="Ceremony Date"
                  className="text-xs font-medium text-slate-600 bg-transparent hover:bg-[#f3f2fa] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#564ec2] rounded px-1.5 py-0.5 shrink-0 hidden lg:block"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Dynamic Text Size Switcher (A / A+) */}
            <div
              className="inline-flex items-center bg-[#f3f2fa] border border-[#dcdaf0] rounded-full p-0.5"
              role="group"
              aria-label="Text Size"
            >
              <button
                type="button"
                onClick={() => onTextScaleChange('comfortable')}
                aria-pressed={textScale === 'comfortable'}
                title="Standard comfortable text"
                className={`apple-press px-2.5 py-1 text-xs font-bold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] ${
                  textScale === 'comfortable'
                    ? 'bg-[#252340] text-white shadow-2xs'
                    : 'text-slate-700 hover:text-[#1c1a30]'
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => onTextScaleChange('large')}
                aria-pressed={textScale === 'large'}
                title="Larger text size"
                className={`apple-press px-2.5 py-1 text-xs font-bold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] ${
                  textScale === 'large'
                    ? 'bg-[#252340] text-white shadow-2xs'
                    : 'text-slate-700 hover:text-[#1c1a30]'
                }`}
              >
                A+
              </button>
            </div>

            {/* Pill Language Switcher (EN / ខ្មែរ) */}
            <div
              className="inline-flex items-center bg-[#f3f2fa] border border-[#dcdaf0] rounded-full p-0.5"
              role="group"
              aria-label="Language Selector"
            >
              <Languages className="w-3.5 h-3.5 text-[#564ec2] ml-2 mr-1" />
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                aria-pressed={language === 'en'}
                className={`apple-press px-2.5 py-1 text-xs font-semibold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1 ${
                  language === 'en'
                    ? 'bg-[#252340] text-white shadow-2xs'
                    : 'text-slate-700 hover:text-[#1c1a30]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('km')}
                aria-pressed={language === 'km'}
                className={`apple-press px-2.5 py-1 text-xs font-semibold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1 ${
                  language === 'km'
                    ? 'bg-[#252340] text-white shadow-2xs'
                    : 'text-slate-700 hover:text-[#1c1a30]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>

            {/* Pill Exchange Rate Control */}
            <div className="flex items-center gap-1.5 bg-[#f5f4fc] border border-[#dcdaf0] rounded-full px-3 py-1">
              <ArrowRightLeft className="w-3.5 h-3.5 text-[#564ec2] shrink-0" />
              <span className="text-xs font-bold text-[#1c1a30] whitespace-nowrap">
                1 USD =
              </span>
              <input
                type="number"
                min={100}
                step={10}
                value={exchangeRate || ''}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0) onExchangeRateChange(val);
                }}
                aria-label="Exchange Rate KHR per USD"
                className="w-20 text-right text-sm font-bold tabular-nums text-[#252340] bg-white border border-[#cbc8e6] rounded-full px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
              />
              <span className="text-xs font-bold text-[#252340]">៛</span>
            </div>

            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                title={userEmail ? `${t.signOutBtn} (${userEmail})` : t.signOutBtn}
                className="apple-press inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{t.signOutBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Action Ribbon */}
        <div className="px-4 py-2 flex items-center justify-between gap-2 bg-[#fafafd]">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-[140px] max-w-xs">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-7 py-1.5 text-sm text-[#1c1a30] placeholder:text-slate-500 bg-white border border-[#d5d3e8] rounded-full focus:outline-none focus:ring-2 focus:ring-[#564ec2] focus:border-[#564ec2]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={t.clearSearchLabel}
                  className="apple-press absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-[#1c1a30] rounded-full p-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2]"
                  title={t.clearSearchLabel}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={selectedCategoryId}
              onChange={(e) => onSelectedCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="text-sm font-medium bg-white border border-[#d5d3e8] rounded-full px-3 py-1.5 text-[#1c1a30] max-w-[190px] truncate focus:outline-none focus:ring-2 focus:ring-[#564ec2] cursor-pointer"
            >
              <option value="all">
                {t.allCategories} ({categories.length})
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryLabel(cat, language)}
                </option>
              ))}
            </select>

            {selectedCategoryId !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectedCategoryChange('all')}
                className="text-xs font-semibold text-[#564ec2] hover:text-[#252340] underline underline-offset-2 px-1 whitespace-nowrap cursor-pointer"
              >
                {t.showAll}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCloudSync}
              className={`apple-press inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-full border whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1 ${
                syncState === 'synced'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : syncState === 'pending'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : syncState === 'error'
                  ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  : 'bg-white text-[#252340] border-[#d5d3e8] hover:bg-[#f3f2fa]'
              }`}
              title={t.cloudSyncTitle}
            >
              {syncState === 'connecting' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : syncState === 'local' || syncState === 'pending' ? (
                <CloudOff className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Cloud className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="max-w-[110px] truncate">
                {roomCode ? roomCode : t.cloudSyncBtn}
              </span>
            </button>

            {!hasPopulatedEntries && (
              <button
                type="button"
                onClick={onLoadSampleData}
                className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-[#3f3a75] bg-[#efeffc] hover:bg-[#e3e2f9] border border-[#d0cef0] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1"
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{t.loadExample}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCategoryManager}
              className="apple-press inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold text-[#252340] bg-white hover:bg-[#f3f2fa] border border-[#d5d3e8] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1"
            >
              <Tags className="w-3.5 h-3.5 text-[#564ec2]" />
              {t.categoriesBtn}
            </button>

            <button
              type="button"
              onClick={onExportXlsx}
              className="apple-press inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold text-[#252340] bg-[#ecebfa] hover:bg-[#dfddf7] border border-[#cfccef] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1"
            >
              <Download className="w-3.5 h-3.5 text-[#3f3a75]" />
              {t.exportExcelBtn}
            </button>

            <button
              type="button"
              onClick={onAddRow}
              className="apple-press inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold text-white bg-[#252340] hover:bg-[#35325a] rounded-full shadow-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1"
            >
              <Plus className="w-4 h-4" />
              {t.addGuestBtn}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
