/*
  # Certificate Management Schema

  1. New Tables
    - `profiles` - User profiles (students and organizations)
    - `certificates` - Certificate records with blockchain data
    - `certificate_templates` - Templates for organizations
    - `verification_logs` - Track certificate verifications

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Separate access for students vs organizations
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'organization')),
  organization_name text,
  avatar_url text,
  wallet_address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id text UNIQUE NOT NULL,
  contract_address text NOT NULL,
  recipient_id uuid REFERENCES profiles(id),
  issuer_id uuid REFERENCES profiles(id) NOT NULL,
  recipient_name text NOT NULL,
  recipient_wallet text NOT NULL,
  course_name text NOT NULL,
  institution text NOT NULL,
  issue_date date NOT NULL,
  description text,
  image_url text,
  metadata jsonb,
  blockchain_hash text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create certificate templates table
CREATE TABLE IF NOT EXISTS certificate_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES profiles(id) NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  metadata_template jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create verification logs table
CREATE TABLE IF NOT EXISTS verification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id uuid REFERENCES certificates(id),
  verifier_ip text,
  verification_method text, -- 'token_id', 'wallet_address', 'qr_code'
  verified_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificate_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_logs ENABLE ROW LEVEL SECURITY;

-- First, drop the policy if it already exists
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
  
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);
  
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Certificates policies
DROP POLICY IF EXISTS "Users can read certificates they issued or received" ON certificates;

CREATE POLICY "Users can read certificates they issued or received"
  ON certificates
  FOR SELECT
  TO authenticated
  USING (
    issuer_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()) OR
    recipient_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  );
DROP POLICY IF EXISTS "Organizations can insert certificates" ON certificates;

CREATE POLICY "Organizations can insert certificates"
  ON certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    issuer_id IN (
      SELECT id FROM profiles 
      WHERE user_id = auth.uid() AND role = 'organization'
    )
  );
DROP POLICY IF EXISTS "Organizations can update their certificates" ON certificates;

CREATE POLICY "Organizations can update their certificates"
  ON certificates
  FOR UPDATE
  TO authenticated
  USING (
    issuer_id IN (
      SELECT id FROM profiles 
      WHERE user_id = auth.uid() AND role = 'organization'
    )
  );

-- Public read access for verification
DROP POLICY IF EXISTS "Anyone can read certificates for verification" ON certificates;

CREATE POLICY "Anyone can read certificates for verification"
  ON certificates
  FOR SELECT
  TO anon
  USING (status = 'active');

-- Certificate templates policies
DROP POLICY IF EXISTS "Organizations can manage their templates" ON certificate_templates;

CREATE POLICY "Organizations can manage their templates"
  ON certificate_templates
  FOR ALL
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM profiles 
      WHERE user_id = auth.uid() AND role = 'organization'
    )
  );

-- Verification logs policies (public insert for tracking)
DROP POLICY IF EXISTS "Anyone can insert verification logs" ON verification_logs;

CREATE POLICY "Anyone can insert verification logs"
  ON verification_logs
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_certificates_token_id ON certificates(token_id);
CREATE INDEX IF NOT EXISTS idx_certificates_recipient_wallet ON certificates(recipient_wallet);
CREATE INDEX IF NOT EXISTS idx_certificates_issuer_id ON certificates(issuer_id);
CREATE INDEX IF NOT EXISTS idx_certificates_recipient_id ON certificates(recipient_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_certificates_updated_at ON certificates;

CREATE TRIGGER update_certificates_updated_at BEFORE UPDATE ON certificates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_certificate_templates_updated_at ON certificate_templates;

CREATE TRIGGER update_certificate_templates_updated_at BEFORE UPDATE ON certificate_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



-- New function to automatically create a profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- New trigger to fire the function when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();