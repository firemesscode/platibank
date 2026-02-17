import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Account, Card, Transaction, User } from '../types';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://gngmdnrqyumludkypfhy.supabase.co';
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImduZ21kbnJxeXVtbHVka3lwZmh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzNDM2NTksImV4cCI6MjA4NjkxOTY1OX0.mv9eUYkhGmlWovLbQXy6U6tPyOmSc8B8hqNMAAoNsY4';

let supabase: SupabaseClient | null = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// Mock Data for fallback
const MOCK_USER: User = {
  id: 'user-123',
  email: 'alex.ivanov@plati.ru',
  full_name: 'Александр Иванов',
  avatar_url: 'https://picsum.photos/200/200',
  app_pin: '12345',
  is_business: false
};

const MOCK_ACCOUNTS: Account[] = [
  {
    id: 'acc-1',
    account_number: '40817810099910004321',
    type: 'checking',
    balance: 0.00, // Initial balance 0
    currency: 'K',
    bik: '044525974',
    inn: '7707083893',
    kpp: '773601001',
    bank_name: 'PLATI BANK (JSC)',
    correspondent_account: '30101810145250000974'
  }
];

const MOCK_CARDS: Card[] = [
  {
    id: 'card-1',
    account_id: 'acc-1',
    card_number: '4920 **** **** 1932',
    cardholder_name: 'ALEXANDER IVANOV',
    expiry_date: '12/28',
    cvv: '***',
    status: 'active',
    design_variant: 'black',
    payment_system: 'MIR'
  }
];

const MOCK_TRANSACTIONS: Transaction[] = []; // No transactions initially

export const supabaseService = {
  // Auth Methods
  async signIn(email: string, password: string): Promise<{user: User | null, error: string | null}> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { user: null, error: error.message };
      if (data.user) {
         const user = await this.getUser();
         return { user, error: null };
      }
    }
    
    // Fallback
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { user: MOCK_USER, error: null };
  },

  async signUp(email: string, password: string, fullName: string, phone: string, isBusiness: boolean): Promise<{user: User | null, error: string | null}> {
     if (supabase) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { 
              data: { 
                full_name: fullName,
                phone: phone,
                is_business: isBusiness
              } 
            }
        });
        if (error) return { user: null, error: error.message };
        if (data.user) {
             return { 
                 user: { 
                     id: data.user.id, 
                     email: data.user.email!, 
                     full_name: fullName,
                     is_business: isBusiness
                 }, 
                 error: null 
            };
        }
     }

     await new Promise(resolve => setTimeout(resolve, 1500));
     return { user: { ...MOCK_USER, full_name: fullName, email, is_business: isBusiness }, error: null };
  },

  async signOut(): Promise<void> {
      if (supabase) await supabase.auth.signOut();
  },

  // Data Methods
  async getUser(): Promise<User | null> {
    if (!supabase) return MOCK_USER;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    
    // Fetch profile with PIN
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    
    // Return combined data
    return data ? data : { 
      id: user.id, 
      email: user.email!, 
      full_name: user.user_metadata?.full_name || 'Пользователь',
      app_pin: null,
      is_business: user.user_metadata?.is_business || false
    };
  },

  async setUserPin(pin: string): Promise<boolean> {
    if (!supabase) return true;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from('profiles')
      .update({ app_pin: pin })
      .eq('id', user.id);
    
    return !error;
  },

  async updateUserAvatar(file: File): Promise<string | null> {
      if (!supabase) return null;
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // 1. Upload to Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatar')
        .upload(fileName, file, {
            upsert: true
        });

      if (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          return null;
      }

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatar')
        .getPublicUrl(fileName);

      // 3. Update Profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);
      
      if (updateError) {
          console.error('Error updating profile:', updateError);
          return null;
      }

      return publicUrl;
  },

  async getAccounts(): Promise<Account[]> {
    if (!supabase) return MOCK_ACCOUNTS;
    const { data, error } = await supabase.from('accounts').select('*');
    if (error || !data) return MOCK_ACCOUNTS; 
    return data;
  },

  async getCards(): Promise<Card[]> {
    if (!supabase) return MOCK_CARDS;
    const { data, error } = await supabase.from('cards').select('*');
    if (error || !data) return MOCK_CARDS;
    return data;
  },

  async createCard(design: 'black' | 'green' | 'glass', paymentSystem: string): Promise<Card> {
     if (!supabase) {
         // Mock fallback
         return {
            id: `card-${Date.now()}`,
            account_id: 'acc-1',
            card_number: `${Math.floor(Math.random() * 8999 + 1000)} **** **** ${Math.floor(Math.random() * 8999 + 1000)}`,
            cardholder_name: 'ALEXANDER IVANOV',
            expiry_date: '02/29',
            cvv: '***',
            status: 'active',
            design_variant: design,
            payment_system: paymentSystem
        };
     }

     const user = await this.getUser();
     if (!user) throw new Error("User not found");

     // Get the user's primary account (assuming first one)
     const accounts = await this.getAccounts();
     if (!accounts || accounts.length === 0) throw new Error("No account found");
     
     const accountId = accounts[0].id;

     // Generate Card Data
     const cardNumber = `${Math.floor(Math.random() * 8999 + 1000)} ${Math.floor(Math.random() * 8999 + 1000)} ${Math.floor(Math.random() * 8999 + 1000)} ${Math.floor(Math.random() * 8999 + 1000)}`;
     const expiry = `0${Math.floor(Math.random() * 8 + 1)}/${Math.floor(Math.random() * 5 + 28)}`;
     const cvv = `${Math.floor(Math.random() * 899 + 100)}`;
     
     // Correct Name transliteration or just use uppercase
     const cardName = user.full_name.toUpperCase();

     const newCardPayload = {
         account_id: accountId,
         card_number: cardNumber,
         cardholder_name: cardName,
         expiry_date: expiry,
         cvv: cvv,
         status: 'active',
         design_variant: design,
         payment_system: paymentSystem
     };

     const { data, error } = await supabase
        .from('cards')
        .insert(newCardPayload)
        .select()
        .single();

     if (error) {
         console.error("Error creating card:", error);
         throw error;
     }

     return data as Card;
  },

  async getTransactions(): Promise<Transaction[]> {
    if (!supabase) return MOCK_TRANSACTIONS;
    const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(20);
    if (error || !data) return MOCK_TRANSACTIONS;
    return data;
  },

  async getFinancialContext(): Promise<string> {
    const [user, accounts, cards, transactions] = await Promise.all([
      this.getUser(),
      this.getAccounts(),
      this.getCards(),
      this.getTransactions()
    ]);

    const context = {
      user,
      accounts,
      cards,
      transactions: transactions.slice(0, 10)
    };

    return JSON.stringify(context, null, 2);
  },

  // Payment Logic
  async getAccountOwnerName(accountId: string): Promise<string | null> {
      if (!supabase) return "Test Merchant";
      const { data, error } = await supabase
        .from('accounts')
        .select('user_id, profiles(full_name)')
        .eq('id', accountId)
        .single();
      
      if (error || !data) return null;
      // @ts-ignore
      return data.profiles?.full_name || 'Unknown';
  },

  async searchUsers(query: string): Promise<User[]> {
    if (!supabase) return [MOCK_USER];
    if (query.length < 2) return [];

    const { data, error } = await supabase.rpc('search_profiles', { search_term: query });
    if (error || !data) return [];
    
    return data as User[];
  },

  async transferFunds(senderAccountId: string, receiverAccountId: string, amount: number, description: string): Promise<{success: boolean, error?: string}> {
      if (!supabase) {
          // Mock success
          await new Promise(resolve => setTimeout(resolve, 1500));
          return { success: true };
      }

      const { error } = await supabase.rpc('transfer_funds', {
          sender_account_id: senderAccountId,
          receiver_account_id: receiverAccountId,
          transfer_amount: amount,
          description: description
      });

      if (error) {
          console.error("Transfer error:", error);
          return { success: false, error: error.message };
      }

      return { success: true };
  }
};