import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, type Profile } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  signUp: (email: string, password: string, userData: {
    fullName: string;
    role: 'student' | 'organization';
    organizationName?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        // If profile doesn't exist, it might still be creating via trigger
        if (error.code === 'PGRST116') {
          // Wait a moment and try again
          setTimeout(() => fetchProfile(userId), 1000);
          return;
        }
      } else if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (
    email: string, 
    password: string, 
    userData: {
      fullName: string;
      role: 'student' | 'organization';
      organizationName?: string;
    }
  ) => {
    try {
      setIsLoading(true);
      
      // Step 1: Create auth user (profile will be created automatically via trigger)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Step 2: Wait for profile creation trigger, then update it
        let retries = 0;
        const maxRetries = 10;
        
        const updateProfile = async (): Promise<boolean> => {
          try {
            const { error: updateError } = await supabase
              .from('profiles')
              .update({
                full_name: userData.fullName,
                role: userData.role,
                organization_name: userData.organizationName || null,
                avatar_url: `https://images.pexels.com/photos/${userData.role === 'student' ? '2379004' : '1181686'}/pexels-photo-${userData.role === 'student' ? '2379004' : '1181686'}.jpeg?auto=compress&cs=tinysrgb&w=150`
              })
              .eq('user_id', data.user.id);

            if (updateError) {
              if (updateError.code === 'PGRST116' && retries < maxRetries) {
                // Profile not created yet, wait and retry
                retries++;
                await new Promise(resolve => setTimeout(resolve, 500));
                return updateProfile();
              }
              throw updateError;
            }
            return true;
          } catch (error) {
            console.error('Error updating profile:', error);
            return false;
          }
        };

        const updateSuccess = await updateProfile();
        if (!updateSuccess) {
          return { success: false, error: 'Failed to update user profile' };
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Sign up error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Profile will be fetched automatically via the auth state change listener
      return { success: true };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      if (!user) return { success: false, error: 'Not authenticated' };

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      // Refresh profile
      await fetchProfile(user.id);
      return { success: true };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      session,
      signUp,
      signIn,
      signOut,
      updateProfile,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};