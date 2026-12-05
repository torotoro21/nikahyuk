export type Locale = "id" | "en";

export type ColorMode = "light" | "dark";

export type UserRole = "USER" | "SUPERADMIN" | "PAGAR_AYU";

export type InvitationTheme =
  | "minimalist-glass"
  | "warm-editorial"
  | "modern-adat"
  | "dark-silk";

export type HeadingFontChoice =
  | "Playfair Display"
  | "Cormorant Garamond"
  | "Instrument Serif";

export type BodyFontChoice = "Inter" | "Plus Jakarta Sans";

export type BackgroundStyleChoice = "gradient" | "paper" | "image";

export interface InvitationConfig {
  accentColor: string;
  textColor: string;
  backgroundStyle: BackgroundStyleChoice;
  backgroundImageUrl: string;
  headingFont: HeadingFontChoice;
  bodyFont: BodyFontChoice;
}

export interface PreweddingPhoto {
  id: string;
  url: string;
  caption?: string;
  isCover: boolean;
  uploadedAt: string;
}

export type BudgetStatus = "Lunas" | "Termin DP" | "Belum Bayar";

export type FundingSource = "Pria" | "Wanita" | "Bersama" | "Orang Tua";

export type VendorStatus = "Shortlist" | "Booked";

export type GuestCategory =
  | "Keluarga Pria"
  | "Keluarga Wanita"
  | "Teman"
  | "VIP";

export type SeserahanCategory = "Mahar" | "Busana" | "Skincare" | "Makanan";

export type SeserahanStatus = "Belum" | "Siap Antar";

export interface WeddingEvent {
  id: string;
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface WeddingInfo {
  coupleCode: string;
  groomName: string;
  groomParents: string;
  brideName: string;
  brideParents: string;
  theme: InvitationTheme;
  savingsTarget: number;
  savingsCurrent: number;
  events: WeddingEvent[];
  invitationConfig: InvitationConfig;
  preweddingPhotos: PreweddingPhoto[];
}

export interface BudgetItem {
  id: string;
  category: string;
  title: string;
  totalCost: number;
  dpPaid: number;
  status: BudgetStatus;
  fundingSource: FundingSource;
  dueDate: string;
}

export interface VendorItem {
  id: string;
  category: string;
  name: string;
  phone: string;
  portfolioUrl: string;
  priceQuote: number;
  status: VendorStatus;
  notes: string;
}

export interface RundownItem {
  id: string;
  time: string;
  activity: string;
  pic: string;
  emergencyContact: string;
}

export interface GuestItem {
  id: string;
  name: string;
  category: GuestCategory;
  pax: number;
  checkedIn: boolean;
  checkedInAt: string | null;
}

export interface SeserahanItem {
  id: string;
  item: string;
  category: SeserahanCategory;
  status: SeserahanStatus;
  carrier: string;
}

export interface KuaChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  notes?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface WishlistItem {
  id: string;
  item: string;
  notes: string;
  claimed: boolean;
  claimedBy: string;
}

export interface GiftsData {
  bankAccounts: BankAccount[];
  qrisImageUrl: string;
  wishlist: WishlistItem[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  coupleCode: string;
  role: UserRole;
  createdAt: string;
}

export interface PublicUserRecord {
  id: string;
  name: string;
  email: string;
  coupleCode: string;
  role: UserRole;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  coupleCode: string;
  role: UserRole;
}

export type ActivityAction =
  | "LOGIN"
  | "LOGOUT"
  | "CREATE"
  | "UPDATE"
  | "DELETE";

export type ActivityModule =
  | "auth"
  | "budgets"
  | "vendors"
  | "events"
  | "guests"
  | "traditions"
  | "invitation"
  | "users";

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  coupleCode: string;
  module: ActivityModule;
  action: ActivityAction;
  summary: string;
}

export interface CoupleWorkspaceData {
  wedding: WeddingInfo;
  budgets: BudgetItem[];
  vendors: VendorItem[];
  rundown: RundownItem[];
  guests: GuestItem[];
  seserahan: SeserahanItem[];
  kuaChecklist: KuaChecklistItem[];
  gifts: GiftsData;
}

export interface WeddingDatabase extends CoupleWorkspaceData {
  users: UserAccount[];
  activityLogs: ActivityLogEntry[];
  workspaces?: Record<string, CoupleWorkspaceData>;
}

export type AdminModuleId =
  | "dashboard"
  | "budgets"
  | "vendors"
  | "events"
  | "guests"
  | "scanner"
  | "traditions"
  | "invitation"
  | "activity"
  | "users";
