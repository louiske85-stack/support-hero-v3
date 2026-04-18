export type CustomerOptionsSettings = {
  enableExchange: boolean; // Umtausch/Ersatz
  onlyAvailableVariants: boolean;
  onlyVariantsWithImage: boolean;
  keepWithDiscount: boolean;
  discountPercent: number; // 0-50
  requireReturnShipping: boolean; // Zurücksenden (UI disabled)

  shopNow: boolean; // Jetzt shoppen
  voucherCode: boolean; // Gutscheincode
  bonusPercent: number; // 0-15
  cashRefund: boolean; // Geld zurück (UI disabled)
};

export type CustomerDetailsSettings = {
  reasonsEnabled: boolean;
  reasonsRequired: boolean;
  reasonsRandomize: boolean;
  reasons: string[];
  otherEnabled: boolean; // Sonstige Option aktiv
  otherRequireText: boolean; // Text erforderlich

  itemConditionEnabled: boolean;
  proofPhotosEnabled: boolean;
};

export type RestrictionsSettings = {
  // Allgemeine Einschränkungen
  itemReturnOnce: boolean;
  orderReturnOnce: boolean;
  requireOrderNumber: boolean;

  // Anzeige-Einstellungen
  imageSwatches: string[]; // e.g. hex or urls/keys

  // Gesperrte Artikel
  productTags: string[];
  skus: string[];

  // Block List
  orderNumbers: string[];
  blockedEmails: string[];
  customerTags: string[];
  orderTags: string[];
};