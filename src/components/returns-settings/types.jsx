
export type CustomerOptionsSettings = {
  enableExchange: boolean;
  onlyAvailableVariants: boolean;
  onlyVariantsWithImage: boolean;
  keepWithDiscount: boolean;
  discountPercent: number;
  requireReturnShipping: boolean;
  shopNow: boolean;
  voucherCode: boolean;
  bonusPercent: number;
  cashRefund: boolean;
};

export type CustomerDetailsSettings = {
  reasonsEnabled: boolean;
  reasonsRequired: boolean;
  reasonsRandomize: boolean;
  reasons: string[];
  otherEnabled: boolean;
  otherRequireText: boolean;
  itemConditionEnabled: boolean;
  proofPhotosEnabled: boolean;
};

export type RestrictionsSettings = {
  itemReturnOnce: boolean;
  orderReturnOnce: boolean;
  requireOrderNumber: boolean;
  imageSwatches: string[];
  productTags: string[];
  skus: string[];
  orderNumbers: string[];
  blockedEmails: string[];
  customerTags: string[];
  orderTags: string[];
};

// Runtime placeholder for build tooling; real typings live in types.ts
export const CustomerOptionsSettings = {};
export const CustomerDetailsSettings = {};
export const RestrictionsSettings = {};
