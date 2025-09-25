import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types matching your database schema
export interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: 'student' | 'organization';
  organization_name?: string;
  avatar_url?: string;
  wallet_address?: string;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  token_id: string;
  contract_address: string;
  recipient_id?: string;
  issuer_id: string;
  recipient_name: string;
  recipient_wallet: string;
  course_name: string;
  institution: string;
  issue_date: string;
  description?: string;
  image_url?: string;
  metadata?: any;
  blockchain_hash?: string;
  status: 'active' | 'revoked';
  created_at: string;
  updated_at: string;
  issuer?: Profile;
  recipient?: Profile;
}

export interface CertificateTemplate {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  image_url?: string;
  metadata_template?: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VerificationLog {
  id: string;
  certificate_id?: string;
  verifier_ip?: string;
  verification_method?: string;
  verified_at: string;
}

// Helper functions for database operations
export const certificateService = {
  // Get certificates for a student
  async getStudentCertificates(studentId: string) {
    const { data, error } = await supabase
      .from('certificates')
      .select(`
        *,
        issuer:profiles!certificates_issuer_id_fkey(*)
      `)
      .eq('recipient_id', studentId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get certificates issued by an organization
  async getOrganizationCertificates(organizationId: string) {
    const { data, error } = await supabase
      .from('certificates')
      .select(`
        *,
        recipient:profiles!certificates_recipient_id_fkey(*)
      `)
      .eq('issuer_id', organizationId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Issue a new certificate
  async issueCertificate(certificateData: Omit<Certificate, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('certificates')
      .insert(certificateData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Verify certificate by token ID
  async verifyCertificate(tokenId: string) {
    const { data, error } = await supabase
      .from('certificates')
      .select(`
        *,
        issuer:profiles!certificates_issuer_id_fkey(*),
        recipient:profiles!certificates_recipient_id_fkey(*)
      `)
      .eq('token_id', tokenId)
      .eq('status', 'active')
      .single();

    if (error) throw error;
    return data;
  },

  // Log verification attempt
  async logVerification(logData: Omit<VerificationLog, 'id' | 'verified_at'>) {
    const { error } = await supabase
      .from('verification_logs')
      .insert(logData);

    if (error) throw error;
  }
};

export const templateService = {
  // Get templates for an organization
  async getOrganizationTemplates(organizationId: string) {
    const { data, error } = await supabase
      .from('certificate_templates')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Create a new template
  async createTemplate(templateData: Omit<CertificateTemplate, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('certificate_templates')
      .insert(templateData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update template
  async updateTemplate(templateId: string, updates: Partial<CertificateTemplate>) {
    const { data, error } = await supabase
      .from('certificate_templates')
      .update(updates)
      .eq('id', templateId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete template (soft delete by setting is_active to false)
  async deleteTemplate(templateId: string) {
    const { error } = await supabase
      .from('certificate_templates')
      .update({ is_active: false })
      .eq('id', templateId);

    if (error) throw error;
  }
};