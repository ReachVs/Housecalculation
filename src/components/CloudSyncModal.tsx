import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudOff,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Copy,
  Sparkles,
  X,
  KeyRound,
  Unplug,
} from 'lucide-react';
import { Language } from '../types/ledger';
import { TRANSLATIONS } from '../utils/i18n';
import {
  CloudSyncState,
  FirebaseWebConfig,
  generateRoomCode,
  getEnvFirebaseConfig,
  isValidRoomCode,
  normalizeRoomCode,
  parseFirebaseConfigInput,
} from '../services/firebaseSync';

interface CloudSyncModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
  syncState: CloudSyncState;
  syncError: string | null;
  firebaseConfig: FirebaseWebConfig | null;
  onSaveFirebaseConfig: (config: FirebaseWebConfig | null) => void;
  onConnectRoom: (code: string) => void;
  onDisconnectRoom: () => void;
  onCopyLinkSuccess: () => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  language,
  isOpen,
  onClose,
  roomCode,
  syncState,
  syncError,
  firebaseConfig,
  onSaveFirebaseConfig,
  onConnectRoom,
  onDisconnectRoom,
  onCopyLinkSuccess,
}) => {
  const t = TRANSLATIONS[language];
  const hasEnvConfig = Boolean(getEnvFirebaseConfig());

  const [codeInput, setCodeInput] = useState(roomCode);
  const [configInput, setConfigInput] = useState('');
  const [showConfigEditor, setShowConfigEditor] = useState(!firebaseConfig);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCodeInput(roomCode);
      setShowConfigEditor(!firebaseConfig);
      setErrorMsg(null);
    }
  }, [isOpen, roomCode, firebaseConfig]);

  if (!isOpen) return null;

  const handleSaveConfig = () => {
    const parsed = parseFirebaseConfigInput(configInput);
    if (!parsed) {
      setErrorMsg(t.invalidFirebaseConfigError);
      return;
    }
    setErrorMsg(null);
    onSaveFirebaseConfig(parsed);
    setConfigInput('');
    setShowConfigEditor(false);
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseConfig) {
      setErrorMsg(t.firebaseConfigMissingHint);
      setShowConfigEditor(true);
      return;
    }
    const normalized = normalizeRoomCode(codeInput);
    if (!isValidRoomCode(normalized)) {
      setErrorMsg(t.invalidEventCodeError);
      return;
    }
    setErrorMsg(null);
    setCodeInput(normalized);
    onConnectRoom(normalized);
  };

  const handleCopyShareLink = async () => {
    if (!roomCode) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', roomCode);
      await navigator.clipboard.writeText(url.toString());
      onCopyLinkSuccess();
    } catch {
      // Clipboard fallback ignored
    }
  };

  const statusBadge = () => {
    if (syncState === 'synced') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {t.cloudStatusSynced}
        </span>
      );
    }
    if (syncState === 'pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
          <CloudOff className="w-3.5 h-3.5" />
          {t.cloudStatusPending}
        </span>
      );
    }
    if (syncState === 'connecting') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#eeedfa] text-[#3f3a75] border border-[#d5d3e8]">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          {t.cloudStatusConnecting}
        </span>
      );
    }
    if (syncState === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200">
          <AlertCircle className="w-3.5 h-3.5" />
          {t.cloudStatusError}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        <CloudOff className="w-3.5 h-3.5" />
        {t.cloudStatusLocal}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1c1a30]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cloud-sync-title"
        className="animate-apple-materialize bg-white w-full max-w-md rounded-2xl border border-[#dcdaf0] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#f7f6fc] border-b border-[#e4e3f0] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#252340] text-white flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4 text-[#d8daf9]" />
              </div>
              <h2
                id="cloud-sync-title"
                className="text-base font-bold text-[#1c1a30] truncate"
              >
                {t.cloudSyncTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-600 mt-1">{t.cloudSyncSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalLabel}
            className="apple-press p-1.5 text-slate-500 hover:text-[#1c1a30] hover:bg-[#e9e7f7] rounded-full cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Status Row */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {statusBadge()}
            {firebaseConfig && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3f3a75] bg-[#f3f2fa] px-2.5 py-0.5 rounded-full">
                <KeyRound className="w-3 h-3" />
                {hasEnvConfig ? t.firebaseConfigEnvBadge : t.firebaseConfigSavedBadge}
              </span>
            )}
          </div>

          {(errorMsg || syncError) && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || syncError}</span>
            </div>
          )}

          {/* Event Code Form */}
          <form onSubmit={handleConnect} className="space-y-2.5">
            <label className="block text-xs font-bold text-[#1c1a30]">
              {t.eventCodeLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(normalizeRoomCode(e.target.value))}
                placeholder={t.eventCodePlaceholder}
                className="flex-1 min-w-0 uppercase tracking-wider font-mono text-sm font-bold text-[#1c1a30] bg-[#fafafe] border border-[#d5d3e8] rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
              />
              <button
                type="button"
                onClick={() => setCodeInput(generateRoomCode())}
                className="apple-press inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#3f3a75] bg-[#efeffc] hover:bg-[#e3e2f9] border border-[#d0cef0] rounded-xl whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.generateCodeBtn}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">{t.eventCodeHint}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="apple-press flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#252340] hover:bg-[#35325a] rounded-full shadow-xs cursor-pointer"
              >
                <Cloud className="w-4 h-4" />
                {t.connectSyncBtn}
              </button>

              {roomCode && (
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="apple-press inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#252340] bg-[#ecebfa] hover:bg-[#dfddf7] border border-[#cfccef] rounded-full cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {t.copyJoinLinkBtn}
                </button>
              )}
            </div>

            {roomCode && (
              <button
                type="button"
                onClick={() => {
                  onDisconnectRoom();
                  setCodeInput('');
                }}
                className="apple-press w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-full cursor-pointer"
              >
                <Unplug className="w-3.5 h-3.5" />
                {t.disconnectSyncBtn}
              </button>
            )}
          </form>

          {/* Firebase Config Section */}
          {!hasEnvConfig && (
            <div className="pt-3 border-t border-[#eeedf6] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1c1a30]">
                  {t.firebaseConfigLabel}
                </span>
                {firebaseConfig && (
                  <button
                    type="button"
                    onClick={() => setShowConfigEditor((prev) => !prev)}
                    className="text-xs font-semibold text-[#564ec2] hover:underline cursor-pointer"
                  >
                    {showConfigEditor ? t.cancelBtn : 'Edit'}
                  </button>
                )}
              </div>

              {showConfigEditor && (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-600">
                    {t.firebaseConfigMissingHint}
                  </p>
                  <textarea
                    rows={5}
                    value={configInput}
                    onChange={(e) => setConfigInput(e.target.value)}
                    placeholder={t.firebaseConfigPlaceholder}
                    className="w-full font-mono text-xs text-[#1c1a30] bg-[#fafafe] border border-[#d5d3e8] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveConfig}
                      className="apple-press px-3.5 py-1.5 text-xs font-semibold text-white bg-[#564ec2] hover:bg-[#4840ad] rounded-full cursor-pointer"
                    >
                      {t.saveConfigBtn}
                    </button>
                    {firebaseConfig && (
                      <button
                        type="button"
                        onClick={() => {
                          onDisconnectRoom();
                          onSaveFirebaseConfig(null);
                        }}
                        className="apple-press px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-full cursor-pointer"
                      >
                        {t.clearConfigBtn}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
