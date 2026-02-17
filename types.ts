export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  app_pin?: string;
  is_business?: boolean;
}

export interface Account {
  id: string;
  account_number: string;
  type: 'checking' | 'savings' | 'business';
  balance: number;
  currency: string;
  // Banking Details
  bik?: string;
  inn?: string;
  kpp?: string;
  bank_name?: string;
  correspondent_account?: string;
}

export interface Card {
  id: string;
  account_id: string;
  card_number: string;
  cardholder_name: string;
  expiry_date: string;
  cvv: string;
  status: 'active' | 'frozen' | 'blocked';
  design_variant: 'black' | 'green' | 'glass';
  payment_system?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  merchant_name: string;
  merchant_logo?: string;
  created_at: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CARDS = 'CARDS',
  PROFILE = 'PROFILE',
  CREATE_CARD = 'CREATE_CARD',
  PIN_SETUP = 'PIN_SETUP',
  PIN_VERIFY = 'PIN_VERIFY',
  MERCHANT_QR = 'MERCHANT_QR',
  SCAN_QR = 'SCAN_QR',
  SEND_MONEY = 'SEND_MONEY',
  REQUEST_MONEY = 'REQUEST_MONEY'
}