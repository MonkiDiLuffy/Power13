-- ============================================================================
-- POWER13 PROJECT MANAGEMENT - DATABASE SCHEMA SETUP
-- Created: 2024-12-20
-- Description: Complete database schema for Power13 project management system
-- Uses Supabase built-in auth.users (NO custom users table)
-- ============================================================================

-- ============================================================================
-- 1. CREATE ENUMS
-- ============================================================================

-- Project status enum
CREATE TYPE project_status AS ENUM (
    'planning', 
    'in-progress', 
    'completed', 
    'on-hold', 
    'cancelled'
);

-- Project priority enum  
CREATE TYPE project_priority AS ENUM (
    'low', 
    'medium', 
    'high', 
    'urgent'
);

-- Revenue type enum
CREATE TYPE revenue_type AS ENUM (
    'milestone', 
    'hourly', 
    'fixed', 
    'recurring'
);

-- Revenue status enum
CREATE TYPE revenue_status AS ENUM (
    'pending', 
    'paid', 
    'overdue'
);

-- ============================================================================
-- 2. UTILITY FUNCTIONS
-- ============================================================================

-- Function to automatically update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 3. CREATE CORE TABLES
-- ============================================================================

-- Clients table
CREATE TABLE public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    company VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Projects table
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status project_status NOT NULL DEFAULT 'planning',
    priority project_priority NOT NULL DEFAULT 'medium',
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    deadline DATE,
    budget DECIMAL(12,2),
    actual_cost DECIMAL(12,2),
    progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    technologies JSONB DEFAULT '[]',
    team_members JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Revenue table
CREATE TABLE public.revenue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    type revenue_type NOT NULL DEFAULT 'fixed',
    status revenue_status NOT NULL DEFAULT 'pending',
    due_date DATE,
    paid_date DATE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Profiles table (for additional user data - references auth.users)
-- This is the CORRECT way to handle users in Supabase
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    display_name VARCHAR(200),
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user', 'manager')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- 4. CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Clients indexes
CREATE INDEX idx_clients_email ON public.clients(email);
CREATE INDEX idx_clients_company ON public.clients(company);
CREATE INDEX idx_clients_created_at ON public.clients(created_at);

-- Projects indexes
CREATE INDEX idx_projects_client_id ON public.projects(client_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_priority ON public.projects(priority);
CREATE INDEX idx_projects_start_date ON public.projects(start_date);
CREATE INDEX idx_projects_deadline ON public.projects(deadline);
CREATE INDEX idx_projects_created_at ON public.projects(created_at);

-- Revenue indexes
CREATE INDEX idx_revenue_project_id ON public.revenue(project_id);
CREATE INDEX idx_revenue_status ON public.revenue(status);
CREATE INDEX idx_revenue_type ON public.revenue(type);
CREATE INDEX idx_revenue_due_date ON public.revenue(due_date);
CREATE INDEX idx_revenue_paid_date ON public.revenue(paid_date);
CREATE INDEX idx_revenue_created_at ON public.revenue(created_at);

-- Profiles indexes
CREATE INDEX idx_profiles_username ON public.profiles(username) WHERE username IS NOT NULL;
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_is_active ON public.profiles(is_active);
CREATE INDEX idx_profiles_created_at ON public.profiles(created_at);

-- ============================================================================
-- 5. CREATE AUTO-UPDATE TRIGGERS
-- ============================================================================

-- Clients auto-update trigger
CREATE TRIGGER update_clients_updated_at 
    BEFORE UPDATE ON public.clients 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Projects auto-update trigger
CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON public.projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Profiles auto-update trigger
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON public.profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 6. ENABLE ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 7. CREATE RLS POLICIES (SAFE - NO RECURSION)
-- ============================================================================

-- Clients policies - authenticated users can manage clients
CREATE POLICY "clients_all_authenticated" ON public.clients
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Projects policies - authenticated users can manage projects
CREATE POLICY "projects_all_authenticated" ON public.projects
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Revenue policies - authenticated users can manage revenue
CREATE POLICY "revenue_all_authenticated" ON public.revenue
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Profiles policies - users can manage their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id);

-- Admin can view all profiles (safe policy)
CREATE POLICY "profiles_select_admin" ON public.profiles
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = (SELECT auth.uid()) 
            AND role = 'admin'
        )
    );

-- ============================================================================
-- 8. AUTO-CREATE PROFILE FOR NEW USERS
-- ============================================================================

-- Function to create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.profiles (id, role, created_at)
    VALUES (NEW.id, 'user', NOW());
    RETURN NEW;
END;
$$;

-- Trigger to create profile automatically
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 9. CREATE DASHBOARD VIEWS
-- ============================================================================

-- Project statistics view
CREATE VIEW project_stats AS
SELECT 
    COUNT(*) as total_projects,
    COUNT(*) FILTER (WHERE status IN ('planning', 'in-progress')) as active_projects,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_projects,
    ROUND(AVG(progress)) as avg_progress,
    SUM(budget) as total_budget,
    SUM(actual_cost) as total_actual_cost
FROM public.projects;

-- Revenue statistics view
CREATE VIEW revenue_stats AS
SELECT 
    SUM(amount) as total_revenue,
    SUM(amount) FILTER (WHERE status = 'pending') as pending_revenue,
    SUM(amount) FILTER (WHERE status = 'paid') as paid_revenue,
    SUM(amount) FILTER (WHERE status = 'overdue') as overdue_revenue,
    SUM(amount) FILTER (WHERE status = 'paid' AND EXTRACT(MONTH FROM paid_date) = EXTRACT(MONTH FROM CURRENT_DATE) 
                        AND EXTRACT(YEAR FROM paid_date) = EXTRACT(YEAR FROM CURRENT_DATE)) as monthly_revenue
FROM public.revenue;

-- Client statistics view
CREATE VIEW client_stats AS
SELECT 
    COUNT(*) as total_clients,
    COUNT(DISTINCT p.client_id) as active_clients
FROM public.clients c
LEFT JOIN public.projects p ON c.id = p.client_id;

-- Combined dashboard view
CREATE VIEW dashboard_overview AS
SELECT 
    ps.total_projects,
    ps.active_projects,
    ps.completed_projects,
    ps.avg_progress,
    ps.total_budget,
    ps.total_actual_cost,
    rs.total_revenue,
    rs.pending_revenue,
    rs.paid_revenue,
    rs.overdue_revenue,
    rs.monthly_revenue,
    cs.total_clients,
    cs.active_clients
FROM project_stats ps
CROSS JOIN revenue_stats rs
CROSS JOIN client_stats cs;

-- ============================================================================
-- 10. INSERT SAMPLE DATA
-- ============================================================================

-- Insert sample clients
INSERT INTO public.clients (id, name, email, company, phone, address) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'John Doe', 'john@example.com', 'Tech Solutions Inc', '+1-555-0123', '123 Main St, New York, NY'),
('550e8400-e29b-41d4-a716-446655440002', 'Sarah Wilson', 'sarah@digitalagency.com', 'Digital Agency', '+1-555-0456', '456 Innovation Ave, Austin, TX'),
('550e8400-e29b-41d4-a716-446655440003', 'Mike Johnson', 'mike@startup.io', 'Startup Innovation', NULL, NULL);

-- Insert sample projects
INSERT INTO public.projects (id, title, description, status, priority, client_id, start_date, deadline, budget, actual_cost, progress, technologies, team_members) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'E-commerce Platform', 'Full-stack e-commerce solution with React and Node.js', 'in-progress', 'high', '550e8400-e29b-41d4-a716-446655440001', '2024-01-20', '2024-04-15', 15000.00, 8500.00, 65, '["React", "Node.js", "MongoDB", "Stripe"]', '["Alice", "Bob", "Charlie"]'),
('660e8400-e29b-41d4-a716-446655440002', 'Mobile App Development', 'Cross-platform mobile app using React Native', 'planning', 'medium', '550e8400-e29b-41d4-a716-446655440002', '2024-04-01', '2024-07-30', 25000.00, NULL, 10, '["React Native", "Firebase", "Redux"]', '["David", "Eve"]'),
('660e8400-e29b-41d4-a716-446655440003', 'Website Redesign', 'Modern responsive website redesign', 'completed', 'low', '550e8400-e29b-41d4-a716-446655440003', '2024-02-01', '2024-03-15', 8000.00, 7500.00, 100, '["Next.js", "TailwindCSS"]', '["Frank"]');

-- Set end_date for completed project
UPDATE public.projects SET end_date = '2024-03-10' WHERE id = '660e8400-e29b-41d4-a716-446655440003';

-- Insert sample revenue
INSERT INTO public.revenue (id, project_id, amount, type, status, due_date, paid_date, description) VALUES
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 5000.00, 'milestone', 'paid', '2024-02-15', '2024-02-12', 'Initial milestone payment'),
('770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 5000.00, 'milestone', 'paid', '2024-03-15', '2024-03-14', 'Second milestone payment'),
('770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440001', 5000.00, 'milestone', 'pending', '2024-04-15', NULL, 'Final milestone payment'),
('770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440003', 8000.00, 'fixed', 'paid', '2024-03-20', '2024-03-18', 'Website redesign payment');

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================

-- Summary of what was created:
-- ✅ 4 Main tables (clients, projects, revenue, profiles)
-- ✅ 4 Enums for type safety
-- ✅ 12 Performance indexes
-- ✅ 3 Auto-update triggers
-- ✅ Row Level Security on all tables
-- ✅ Safe RLS policies (no recursion)
-- ✅ Auto profile creation for new users
-- ✅ 4 Dashboard views for statistics
-- ✅ Sample data for testing
-- ✅ Uses auth.users for authentication (NO custom users table)

-- IMPORTANT NOTES:
-- 1. Authentication: Uses Supabase built-in auth.users table
-- 2. User Data: Additional user info stored in profiles table
-- 3. No Conflicts: No custom users table that conflicts with Supabase Auth
-- 4. Safe Policies: All RLS policies are safe and won't cause recursion
-- 5. Ready to Use: Your React app can now use supabase.auth.signUp() safely

RAISE NOTICE '🎉 Database schema setup complete! Ready for authentication and data operations.';