import { Crown, Radio, Settings, UserRound, UsersRound, X } from 'lucide-react';
import { StrangerLogoMark } from './BrandMark';
import type { ModalView, RoomView } from '../data/loungeData';

interface SidebarProps {
  activeRoom: RoomView;
  activeModal: ModalView;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectRoom: (room: RoomView) => void;
  onOpenModal: (modal: 'account' | 'settings') => void;
}

export function Sidebar({
  activeRoom,
  activeModal,
  mobileOpen,
  onCloseMobile,
  onSelectRoom,
  onOpenModal,
}: SidebarProps) {
  const handleRoomClick = (room: RoomView) => {
    onSelectRoom(room);
    onCloseMobile();
  };

  const handleModalClick = (modal: 'account' | 'settings') => {
    onOpenModal(modal);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full p-4 justify-between">
      <div>
        {/* Brand lockup matching reference */}
        <div className="flex items-center justify-between px-1.5 pt-1 pb-6">
          <button
            type="button"
            onClick={() => handleRoomClick('random')}
            className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none"
          >
            <StrangerLogoMark className="w-11 h-8 shrink-0" />
            <div className="leading-[1.08]">
              <div className="font-display text-[17px] font-extrabold text-[#2A224D] tracking-tight">
                Stranger
              </div>
              <div className="font-display text-[17px] font-extrabold text-[#2A224D] tracking-tight">
                Lounge
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="lg:hidden p-1.5 rounded-full text-[#4B4170] hover:bg-white/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* EXACT 4 requested menu items: Random Voice Room, Duo Room, Account, Settings */}
        <nav aria-label="Lounge navigation" className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleRoomClick('random')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[13.5px] font-semibold transition-all duration-150 cursor-pointer ${
              activeRoom === 'random' && !activeModal
                ? 'nav-active-gradient text-[#221A40]'
                : 'text-[#352C57] hover:bg-white/55'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                activeRoom === 'random' && !activeModal
                  ? 'bg-[#2C2D68] text-white'
                  : 'bg-white/60 text-[#352C57]'
              }`}
            >
              <Radio className="w-4 h-4" />
            </span>
            <span className="truncate">Random Voice Room</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoomClick('duo')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[13.5px] font-semibold transition-all duration-150 cursor-pointer ${
              activeRoom === 'duo' && !activeModal
                ? 'nav-active-gradient text-[#221A40]'
                : 'text-[#352C57] hover:bg-white/55'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                activeRoom === 'duo' && !activeModal
                  ? 'bg-[#2C2D68] text-white'
                  : 'bg-white/60 text-[#352C57]'
              }`}
            >
              <UsersRound className="w-4 h-4" />
            </span>
            <span className="truncate">Duo Room</span>
          </button>

          <div className="my-2 border-t border-[#4F3E82]/12" />

          <button
            type="button"
            onClick={() => handleModalClick('account')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[13.5px] font-semibold transition-all duration-150 cursor-pointer ${
              activeModal === 'account'
                ? 'nav-active-gradient text-[#221A40]'
                : 'text-[#352C57] hover:bg-white/55'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                activeModal === 'account'
                  ? 'bg-[#2C2D68] text-white'
                  : 'bg-white/60 text-[#352C57]'
              }`}
            >
              <UserRound className="w-4 h-4" />
            </span>
            <span className="truncate">Account</span>
          </button>

          <button
            type="button"
            onClick={() => handleModalClick('settings')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[13.5px] font-semibold transition-all duration-150 cursor-pointer ${
              activeModal === 'settings'
                ? 'nav-active-gradient text-[#221A40]'
                : 'text-[#352C57] hover:bg-white/55'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                activeModal === 'settings'
                  ? 'bg-[#2C2D68] text-white'
                  : 'bg-white/60 text-[#352C57]'
              }`}
            >
              <Settings className="w-4 h-4" />
            </span>
            <span className="truncate">Settings</span>
          </button>
        </nav>
      </div>

      {/* Bottom glowing lounge card matching reference screenshots */}
      <div className="rounded-3xl p-4 text-center border border-white/75 bg-gradient-to-br from-[#F7E8FF]/90 via-[#FFF0DE]/85 to-[#FFE0CE]/90 shadow-[0_12px_28px_rgba(128,96,194,0.18)]">
        <div className="w-9 h-9 mx-auto rounded-full bg-white/80 flex items-center justify-center shadow-sm">
          <Crown className="w-4 h-4 text-[#6B5CE7]" />
        </div>
        <div className="mt-2.5 font-display text-[14px] font-extrabold text-[#2A224D]">
          Stranger Lounge
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#5A4F7C]">
          Talk + Chill + Make Friends
        </div>
        <svg viewBox="0 0 80 12" className="w-12 h-3 mx-auto mt-2.5" aria-hidden="true">
          <path
            d="M4 6 Q18 1, 32 6 T60 6 T76 6"
            stroke="#9B85F7"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar positioned cleanly over the reference image's left sidebar column */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[14.2%] min-w-[208px] max-w-[248px] glass-sidebar border-r border-white/80 z-30 shadow-[4px_0_24px_rgba(38,24,78,0.12)]">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1B1433]/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[248px] max-w-[82vw] h-full glass-sidebar border-r border-white/80 z-10 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
