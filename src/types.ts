export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  role: UserRole;
  address: string;
  profileImage: string;
  isActive: boolean | number;
  createdAt?: string;
}

export interface Service {
  id: number;
  name: string;
  nameHi: string;
  category: string;
  description: string;
  descriptionHi: string;
  price: number;
  image: string;
  features: string[];
  capacity: number;
  isActive: boolean;
  isArchived: boolean;
}

export interface PackageItem {
  id: number;
  name: string;
  nameHi: string;
  tier: string;
  price: number;
  isSamplePrice: boolean;
  description: string;
  descriptionHi: string;
  includedServiceIds: number[];
  includedServices?: Array<{id: number; name: string; nameHi: string; price: number}>;
  highlights: string[];
  image: string;
  isActive: boolean;
  isArchived: boolean;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled' | 'Rejected';
export type PaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid' | 'Refunded';
export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Pay Later';

export interface Booking {
  id: number;
  bookingCode: string;
  userId: number;
  customerName: string;
  mobile: string;
  email: string;
  eventType: string;
  itemType: 'service' | 'package';
  serviceId: number | null;
  packageId: number | null;
  bookedItemName: string;
  bookedUnitPrice: number;
  eventStartDate: string;
  eventEndDate: string;
  eventDays: number;
  eventAddress: string;
  guestsCount: number;
  requirements: string;
  totalAmount: number;
  agreedPriceNote: string;
  advanceAmount: number;
  paidAmount: number;
  remainingAmount: number;
  preferredPaymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  cancellationRequested: number;
  cancellationReason: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: number;
  bookingId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  paymentDate: string;
  recordedBy: number;
  recordedByName?: string;
  notes: string;
  createdAt: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  titleHi: string;
  category: string;
  imageUrl: string;
  displayOrder: number;
  isActive: number;
}

export interface Enquiry {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  status: 'Pending' | 'Replied' | 'Resolved';
  adminReplyNote: string;
  createdAt: string;
}

export interface WebsiteSettings {
  id: number;
  businessName: string;
  ownerName: string;
  mobile: string;
  alternateMobile: string;
  whatsappNumber: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  logoUrl: string;
  heroBannerUrl: string;
  heroTitle: string;
  heroTitleHi: string;
  heroSubtitle: string;
  heroSubtitleHi: string;
  aboutText: string;
  aboutTextHi: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}
