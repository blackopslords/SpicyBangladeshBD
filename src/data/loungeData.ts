export type RoomView = 'random' | 'duo';
export type ModalView = 'account' | 'settings' | 'report' | null;

export interface VoiceSeat {
  id: string;
  label: string;
  name: string;
  avatarType: 'image' | 'svg';
  avatarSrc?: string;
  svgId?:
    | 'blue_girl'
    | 'frog'
    | 'brown_girl'
    | 'silver_boy'
    | 'glasses_guy'
    | 'penguin'
    | 'boy_casual'
    | 'cat_chibi';
  isSpeaking: boolean;
  isMuted: boolean;
  mood: string;
  left: string;
  top: string;
  isEmpty?: boolean;
}

export interface DuoStranger {
  roomNumber: number;
  alias: string;
  realName: string;
  city: string;
  age: number;
  bio: string;
  mutualInterests: string[];
  favoriteSong: string;
  avatarSrc: string;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  bio: string;
  avatarSrc: string;
  interests: string[];
  showOnlineStatus: boolean;
  anonymousDuo: boolean;
}

export interface AudioSettings {
  micVolume: number;
  speakerVolume: number;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGain: boolean;
  soundEffects: boolean;
  safeSpaceFilter: boolean;
  pushToTalk: boolean;
}

export interface LoungeNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export const ASSETS = {
  randomRoomBg: '/assets/aistudio/imge_1_v_1_26de3a04.jpeg',
  duoRoomBg: '/assets/aistudio/img_voice_2_40ffc308.jpeg',
  userAvatar: '/src/assets/images/avatar_user_main_1798061707690.jpg',
  girlAvatar1: '/src/assets/images/avatar_anime_girl_1_1798061708913.jpg',
  huskyAvatar: '/src/assets/images/avatar_husky_cute_1798061706020.jpg',
  girlAvatar2: '/src/assets/images/avatar_anime_girl_2_1798061708341.jpg',
};

export const AVATAR_CHOICES = [
  { id: 'main', label: 'Kai', src: ASSETS.userAvatar },
  { id: 'girl1', label: 'Hana', src: ASSETS.girlAvatar1 },
  { id: 'husky', label: 'Milo', src: ASSETS.huskyAvatar },
  { id: 'girl2', label: 'Sora', src: ASSETS.girlAvatar2 },
];

export const INTEREST_OPTIONS = [
  'Anime',
  'Gaming',
  'Music',
  'Lo-Fi Beats',
  'Late Night Talk',
  'Movies',
  'Art & Design',
  'Coffee',
  'Travel',
  'Books',
];

export const ICEBREAKERS = [
  'What song have you had on repeat all week?',
  'If you could teleport to any cozy city tonight, where would you go?',
  'What anime or show always puts you in a good mood?',
  'Night owl or early bird? Be honest!',
  'What is your go-to late-night snack while gaming or chatting?',
  'Tell me one small good thing that happened to you today.',
];

export const INITIAL_SEATS: VoiceSeat[] = [
  // Raised back deck beanbags (exact positions on imge_1_v_1_26de3a04.jpeg)
  {
    id: 'deck-1',
    label: 'Blue Beanbag',
    name: 'Mina',
    avatarType: 'svg',
    svgId: 'blue_girl',
    isSpeaking: false,
    isMuted: true,
    mood: 'Listening to lo-fi',
    left: '54.8%',
    top: '26.5%',
  },
  {
    id: 'deck-2',
    label: 'Navy Beanbag',
    name: 'PepeK',
    avatarType: 'svg',
    svgId: 'frog',
    isSpeaking: false,
    isMuted: true,
    mood: 'Chilling',
    left: '61.5%',
    top: '23.8%',
  },
  {
    id: 'deck-3',
    label: 'Orange Beanbag',
    name: 'Yuna',
    avatarType: 'svg',
    svgId: 'brown_girl',
    isSpeaking: false,
    isMuted: true,
    mood: 'Studying',
    left: '67.5%',
    top: '27%',
  },
  {
    id: 'deck-4',
    label: 'Pink Beanbag',
    name: 'Hana',
    avatarType: 'image',
    avatarSrc: ASSETS.girlAvatar1,
    isSpeaking: false,
    isMuted: true,
    mood: 'Vibing',
    left: '73.5%',
    top: '30.5%',
  },
  // Main curved neon blue sofa
  {
    id: 'sofa-1',
    label: 'Center Left Sofa',
    name: 'Aoi',
    avatarType: 'image',
    avatarSrc: ASSETS.girlAvatar1,
    isSpeaking: true,
    isMuted: false,
    mood: 'Talking about anime',
    left: '44.5%',
    top: '48.2%',
  },
  {
    id: 'sofa-2',
    label: 'Center Right Sofa',
    name: 'Devon',
    avatarType: 'svg',
    svgId: 'glasses_guy',
    isSpeaking: true,
    isMuted: false,
    mood: 'Sharing playlists',
    left: '53.5%',
    top: '47.2%',
  },
  {
    id: 'sofa-3',
    label: 'Inner Right Sofa',
    name: 'Milo',
    avatarType: 'image',
    avatarSrc: ASSETS.huskyAvatar,
    isSpeaking: true,
    isMuted: false,
    mood: 'Friendly vibes',
    left: '58.8%',
    top: '50.2%',
  },
  {
    id: 'sofa-4',
    label: 'Front Edge Sofa',
    name: 'Pingu',
    avatarType: 'svg',
    svgId: 'penguin',
    isSpeaking: false,
    isMuted: true,
    mood: 'Quiet listener',
    left: '61.5%',
    top: '57.2%',
  },
  {
    id: 'sofa-5',
    label: 'West Wing Upper',
    name: 'Ren',
    avatarType: 'svg',
    svgId: 'silver_boy',
    isSpeaking: false,
    isMuted: true,
    mood: 'Open to chat',
    left: '38.2%',
    top: '52%',
  },
  {
    id: 'sofa-6',
    label: 'West Wing Lower',
    name: 'Arjun',
    avatarType: 'svg',
    svgId: 'glasses_guy',
    isSpeaking: false,
    isMuted: true,
    mood: 'Late night chat',
    left: '38.8%',
    top: '61.2%',
  },
  // Left small blue sofa
  {
    id: 'left-1',
    label: 'Left Sofa Back',
    name: 'Kira',
    avatarType: 'svg',
    svgId: 'brown_girl',
    isSpeaking: false,
    isMuted: true,
    mood: 'Late night coffee',
    left: '18.2%',
    top: '70.5%',
  },
  {
    id: 'left-2',
    label: 'Left Sofa Front',
    name: 'Sora',
    avatarType: 'image',
    avatarSrc: ASSETS.girlAvatar2,
    isSpeaking: false,
    isMuted: true,
    mood: 'Drawing',
    left: '24.2%',
    top: '67.5%',
  },
  // Bottom-right pink rug orange beanbags
  {
    id: 'rug-1',
    label: 'Orange Beanbag West',
    name: 'Haru',
    avatarType: 'svg',
    svgId: 'boy_casual',
    isSpeaking: true,
    isMuted: false,
    mood: 'Music recs',
    left: '74.5%',
    top: '68.5%',
  },
  {
    id: 'rug-2',
    label: 'Orange Beanbag East',
    name: 'Taro',
    avatarType: 'image',
    avatarSrc: ASSETS.userAvatar,
    isSpeaking: true,
    isMuted: false,
    mood: 'Your seat',
    left: '83.5%',
    top: '71.5%',
  },
];

export const DUO_STRANGERS: DuoStranger[] = [
  {
    roomNumber: 402,
    alias: 'Stranger',
    realName: 'Hana Sato',
    city: 'Osaka, Japan',
    age: 22,
    bio: 'Illustrator who winds down with cozy JRPG soundtracks, matcha, and late-night voice chats.',
    mutualInterests: ['Anime', 'Gaming', 'Music'],
    favoriteSong: 'Lamp — Hatachi no Koi',
    avatarSrc: ASSETS.girlAvatar1,
  },
  {
    roomNumber: 618,
    alias: 'Stranger',
    realName: 'Sora Takahashi',
    city: 'Seoul, South Korea',
    age: 24,
    bio: 'Indie game fan and vinyl collector looking for relaxed conversations with kind strangers.',
    mutualInterests: ['Lo-Fi Beats', 'Movies', 'Coffee'],
    favoriteSong: 'Nujabes — Feather',
    avatarSrc: ASSETS.girlAvatar2,
  },
  {
    roomNumber: 129,
    alias: 'Stranger',
    realName: 'Milo Reyes',
    city: 'Toronto, Canada',
    age: 23,
    bio: 'Night owl designer who loves talking about books, sci-fi movies, and cozy setups.',
    mutualInterests: ['Art & Design', 'Books', 'Travel'],
    favoriteSong: 'Laufey — From The Start',
    avatarSrc: ASSETS.huskyAvatar,
  },
  {
    roomNumber: 884,
    alias: 'Stranger',
    realName: 'Nadia Karim',
    city: 'Dhaka, Bangladesh',
    age: 21,
    bio: 'Always listening to rain ambience and looking for friendly people to share stories with.',
    mutualInterests: ['Music', 'Late Night Talk', 'Anime'],
    favoriteSong: 'Cuco — Lo Que Siento',
    avatarSrc: ASSETS.girlAvatar1,
  },
];

export const DEFAULT_NOTIFICATIONS: LoungeNotification[] = [
  {
    id: 'n1',
    title: 'Random Voice Room is lively',
    detail: '12 people are chatting around the neon lounge right now.',
    time: 'Just now',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Duo Room match ready',
    detail: 'Switch to Duo Room anytime for a private 1-on-1 call.',
    time: '4m ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Safe Space Reminder',
    detail: 'Use Mute or Report anytime to keep the lounge welcoming.',
    time: '1h ago',
    unread: false,
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Kai',
  handle: '@kai_lounge',
  bio: 'Friendly night owl who enjoys cozy voice rooms, lo-fi beats, and meeting new people.',
  avatarSrc: ASSETS.userAvatar,
  interests: ['Anime', 'Gaming', 'Music'],
  showOnlineStatus: true,
  anonymousDuo: false,
};

export const DEFAULT_SETTINGS: AudioSettings = {
  micVolume: 82,
  speakerVolume: 76,
  noiseSuppression: true,
  echoCancellation: true,
  autoGain: true,
  soundEffects: true,
  safeSpaceFilter: true,
  pushToTalk: false,
};
