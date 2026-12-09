export interface PaymentRecord {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  amountBdt: number;
  status: string;
}

export interface ReceivingCardInfo {
  bankName: string;
  networkLabel: string;
  cardholderName: string;
  cardNumber: string;
  validThru: string;
  status: string;
}

export interface CustomerProfile {
  fullName: string;
  givenName: string;
  surname: string;
  nationality: string;
  passportNumber: string;
  personalNumber: string;
  dateOfBirth: string;
  placeOfBirth: string;
  sex: string;
  dateOfIssue: string;
  dateOfExpiry: string;
  issuingAuthority: string;
  fatherName: string;
  motherName: string;
  address: string;
  telephone: string;
  portraitUrl: string;
  kycStatus: string;
}

export interface OrderConfig {
  orderId: string;
  singaporeNumber: string;
  accountHolder: string;
  serviceLabel: string;
  unlockedCoins: number;
  supportEmail: string;
  customer: CustomerProfile;
  receivingCard: ReceivingCardInfo;
  payments: PaymentRecord[];
}
