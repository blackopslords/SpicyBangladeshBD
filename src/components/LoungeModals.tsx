import { useState } from 'react';
import { Check, Flag, Mic, ShieldCheck, Volume2, X } from 'lucide-react';
import {
  AVATAR_CHOICES,
  INTEREST_OPTIONS,
  type AudioSettings,
  type ModalView,
  type UserProfile,
} from '../data/loungeData';

interface LoungeModalsProps {
  activeModal: ModalView;
  profile: UserProfile;
  settings: AudioSettings;
  micLevel: number;
  sessionCalls: number;
  icebreakersSent: number;
  strangerLabel: string;
  onClose: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onUpdateSettings: (next: AudioSettings) => void;
  onSubmitReport: (reason: string, notes: string) => void;
}

const REPORT_REASONS = [
  'Harassment or disrespectful language',
  'Loud background noise or spam',
  'Inappropriate content',
  'Underage safety concern',
  'Other safety issue',
];

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[#4A3B7A]/10 last:border-b-0">
      <div>
        <div className="text-sm font-semibold text-[#241D42]">{label}</div>
        <div className="text-xs text-[#645A85]">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-[#6B5CE7]' : 'bg-[#CBC4E0]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function LoungeModals({
  activeModal,
  profile,
  settings,
  micLevel,
  sessionCalls,
  icebreakersSent,
  strangerLabel,
  onClose,
  onUpdateProfile,
  onUpdateSettings,
  onSubmitReport,
}: LoungeModalsProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [reportNotes, setReportNotes] = useState('');
  const [reportSent, setReportSent] = useState(false);

  if (!activeModal) return null;

  const toggleInterest = (interest: string) => {
    const exists = profile.interests.includes(interest);
    const updated = exists
      ? profile.interests.filter((i) => i !== interest)
      : [...profile.interests.slice(-4), interest];
    onUpdateProfile({ ...profile, interests: updated });
  };

  const handleReportSubmit = () => {
    onSubmitReport(selectedReason, reportNotes);
    setReportSent(true);
    setTimeout(() => {
      setReportSent(false);
      setReportNotes('');
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#191330]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[520px] max-h-[88vh] overflow-y-auto rounded-[28px] bg-gradient-to-br from-[#F9F6FF] via-[#FFFFFF] to-[#FFF4ED] border border-white/85 shadow-[0_24px_64px_rgba(24,16,52,0.38)] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#4A3B7A]/12">
          <h2 className="font-display text-xl font-extrabold text-[#241D42]">
            {activeModal === 'account' && 'Account & Profile'}
            {activeModal === 'settings' && 'Voice & Room Settings'}
            {activeModal === 'report' && 'Report Safety Issue'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#EFEAFC] hover:bg-[#E2D8FA] flex items-center justify-center text-[#3A2F63] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Content */}
        {activeModal === 'account' && (
          <div className="mt-5 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={profile.avatarSrc}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover ring-4 ring-[#EAE3FF] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-bold text-[#241D42] truncate">
                  {profile.displayName}
                </div>
                <div className="text-xs font-medium text-[#6C6190]">{profile.handle}</div>
                <div className="mt-2 flex items-center gap-4 text-xs text-[#433966] tabular-nums">
                  <span>
                    <strong className="text-[#241D42]">{sessionCalls}</strong> calls joined
                  </span>
                  <span>
                    <strong className="text-[#241D42]">{icebreakersSent}</strong> icebreakers sent
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#493E6E] mb-2">Choose Avatar</label>
              <div className="flex items-center gap-3">
                {AVATAR_CHOICES.map((choice) => {
                  const selected = profile.avatarSrc === choice.src;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onUpdateProfile({ ...profile, avatarSrc: choice.src })}
                      className={`relative rounded-full p-0.5 transition-all cursor-pointer ${
                        selected ? 'ring-3 ring-[#6B5CE7] scale-105' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={choice.src}
                        alt={choice.label}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#493E6E] mb-1.5" htmlFor="acct-name">
                  Display Name
                </label>
                <input
                  id="acct-name"
                  type="text"
                  value={profile.displayName}
                  onChange={(e) => onUpdateProfile({ ...profile, displayName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-[#DED7F2] text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#6B5CE7]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#493E6E] mb-1.5" htmlFor="acct-handle">
                  Username
                </label>
                <input
                  id="acct-handle"
                  type="text"
                  value={profile.handle}
                  onChange={(e) => onUpdateProfile({ ...profile, handle: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-[#DED7F2] text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#6B5CE7]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#493E6E] mb-1.5" htmlFor="acct-bio">
                Short Bio
              </label>
              <textarea
                id="acct-bio"
                rows={2}
                value={profile.bio}
                onChange={(e) => onUpdateProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-white border border-[#DED7F2] text-[#241D42] resize-none focus:outline-none focus:ring-2 focus:ring-[#6B5CE7]"
              />
            </div>

            <div>
              <div className="text-xs font-bold text-[#493E6E] mb-2">
                Interests (shown in Duo Chat)
              </div>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((interest) => {
                  const active = profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6B5CE7] text-white'
                          : 'bg-[#F0ECFC] text-[#493E6E] hover:bg-[#E4DCFA]'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#4A3B7A]/10">
              <ToggleRow
                label="Show Online Status"
                description="Let lounge members see the green dot on your avatar"
                checked={profile.showOnlineStatus}
                onChange={(v) => onUpdateProfile({ ...profile, showOnlineStatus: v })}
              />
              <ToggleRow
                label="Stay Anonymous in Duo Room"
                description="Keep your profile hidden until you tap Reveal Profile"
                checked={profile.anonymousDuo}
                onChange={(v) => onUpdateProfile({ ...profile, anonymousDuo: v })}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white btn-warm-gradient cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        )}

        {/* Settings Content */}
        {activeModal === 'settings' && (
          <div className="mt-5 space-y-5">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#493E6E] mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-[#6B5CE7]" />
                    Microphone Gain
                  </span>
                  <span className="tabular-nums">{settings.micVolume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.micVolume}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, micVolume: Number(e.target.value) })
                  }
                  className="w-full accent-[#6B5CE7] cursor-pointer"
                />
                {/* Live mic level meter */}
                <div className="mt-2 h-2 rounded-full bg-[#ECE7F8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22C55E] via-[#FACC15] to-[#FF7B72] transition-all duration-75"
                    style={{ width: `${Math.min(100, Math.max(4, Math.round(micLevel * 100)))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#493E6E] mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#6B5CE7]" />
                    Speaker Output Volume
                  </span>
                  <span className="tabular-nums">{settings.speakerVolume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.speakerVolume}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, speakerVolume: Number(e.target.value) })
                  }
                  className="w-full accent-[#6B5CE7] cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#4A3B7A]/10">
              <ToggleRow
                label="Noise Suppression"
                description="Reduce keyboard clicks and room hum"
                checked={settings.noiseSuppression}
                onChange={(v) => onUpdateSettings({ ...settings, noiseSuppression: v })}
              />
              <ToggleRow
                label="Echo Cancellation"
                description="Prevent speaker audio from looping into your mic"
                checked={settings.echoCancellation}
                onChange={(v) => onUpdateSettings({ ...settings, echoCancellation: v })}
              />
              <ToggleRow
                label="Auto Gain Control"
                description="Keep voice volume balanced automatically"
                checked={settings.autoGain}
                onChange={(v) => onUpdateSettings({ ...settings, autoGain: v })}
              />
              <ToggleRow
                label="Push to Talk (Spacebar)"
                description="Hold Spacebar to talk instead of leaving mic open"
                checked={settings.pushToTalk}
                onChange={(v) => onUpdateSettings({ ...settings, pushToTalk: v })}
              />
              <ToggleRow
                label="Safe Space Filter"
                description="Prioritize moderated, friendly voice rooms"
                checked={settings.safeSpaceFilter}
                onChange={(v) => onUpdateSettings({ ...settings, safeSpaceFilter: v })}
              />
              <ToggleRow
                label="Lounge Sound Effects"
                description="Play subtle chime on seat join and next stranger"
                checked={settings.soundEffects}
                onChange={(v) => onUpdateSettings({ ...settings, soundEffects: v })}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white btn-warm-gradient cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {/* Report Content */}
        {activeModal === 'report' && (
          <div className="mt-5">
            {reportSent ? (
              <div className="py-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
                  <Check className="w-6 h-6" />
                </div>
                <p className="mt-3 font-display text-lg font-bold text-[#241D42]">
                  Report submitted
                </p>
                <p className="mt-1 text-xs text-[#645A85]">
                  Thank you for helping keep Stranger Lounge a safe space.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#FFF3F3] text-[#8E2A2A] text-xs font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Reporting session: <strong>{strangerLabel}</strong>. All reports are private.
                  </span>
                </div>

                <div className="space-y-2">
                  {REPORT_REASONS.map((reason) => {
                    const selected = selectedReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setSelectedReason(reason)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#F3EEFF] border-[#6B5CE7] text-[#241D42]'
                            : 'bg-white border-[#E4DEF4] text-[#4B4170] hover:bg-[#FAF8FF]'
                        }`}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#493E6E] mb-1.5" htmlFor="rep-note">
                    Optional note
                  </label>
                  <textarea
                    id="rep-note"
                    rows={3}
                    value={reportNotes}
                    onChange={(e) => setReportNotes(e.target.value)}
                    placeholder="Share any details to help moderators review..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-[#DED7F2] text-[#241D42] resize-none focus:outline-none focus:ring-2 focus:ring-[#EF5B5B]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#4B4170] bg-[#F1ECFA] hover:bg-[#E4DCF7] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleReportSubmit}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#EF5B5B] hover:bg-[#E04848] cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                    Submit Report
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
