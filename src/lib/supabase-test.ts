import { supabase } from './supabase'

export const testSupabaseConnection = async () => {
  try {
    console.log('Testing Supabase connection...')
    console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL)
    console.log('Anon Key exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY)
    
    // Test basic connection
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('Supabase connection error:', error)
      return { success: false, error }
    }
    
    console.log('Supabase connection successful!')
    console.log('Current session:', data.session)
    return { success: true, data }
  } catch (err) {
    console.error('Supabase test failed:', err)
    return { success: false, error: err }
  }
}

export const testSupabaseSignUp = async (email: string, password: string) => {
  try {
    console.log('Testing Supabase sign up with:', email)
    console.log('Full signup request details:', { email, passwordLength: password.length })
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    
    if (error) {
      console.error('Sign up error details:')
      console.error('- Message:', error.message)
      console.error('- Status:', error.status)
      console.error('- Code:', error.code)
      console.error('- Name:', error.name)
      console.error('- Full error object:', error)
      return { success: false, error }
    }
    
    console.log('Sign up response:', data)
    return { success: true, data }
  } catch (err) {
    console.error('Sign up test failed:', err)
    return { success: false, error: err }
  }
}

export const testSupabaseSignIn = async (email: string, password: string) => {
  try {
    console.log('Testing Supabase sign in with:', email)
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) {
      console.error('Sign in error details:')
      console.error('- Message:', error.message)
      console.error('- Status:', error.status)
      console.error('- Code:', error.code)
      console.error('- Full error object:', error)
      return { success: false, error }
    }
    
    console.log('Sign in response:', data)
    return { success: true, data }
  } catch (err) {
    console.error('Sign in test failed:', err)
    return { success: false, error: err }
  }
}

export const testDatabaseAccess = async () => {
  try {
    console.log('Testing database access...')
    
    // Test access to existing business tables
    const { data, error } = await supabase
      .from('projects')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('Database access error:', error)
      return { success: false, error, table: 'projects' }
    }
    
    console.log('Database access successful for projects table')
    return { success: true, data, table: 'projects' }
  } catch (err) {
    console.error('Database test failed:', err)
    return { success: false, error: err }
  }
}

export const inspectDatabaseTables = async () => {
  try {
    console.log('Inspecting database tables...')
    
    // Check what tables exist in public schema
    const { data: tablesData, error: tablesError } = await supabase
      .rpc('exec_sql', { 
        query: `
          SELECT tablename, schemaname 
          FROM pg_catalog.pg_tables 
          WHERE tablename ILIKE '%users%' 
             OR tablename ILIKE '%profiles%'
             OR schemaname IN ('public', 'auth')
          ORDER BY schemaname, tablename;
        `
      })
    
    if (tablesError) {
      console.error('Failed to inspect tables with RPC, trying alternative method:', tablesError)
      
      // Alternative: Try to query information_schema
      const { data: altData, error: altError } = await supabase
        .from('information_schema.tables')
        .select('table_name, table_schema')
        .or('table_name.ilike.%users%,table_name.ilike.%profiles%')
        
      if (altError) {
        console.error('Alternative table inspection also failed:', altError)
        return { success: false, error: altError, method: 'information_schema' }
      }
      
      console.log('Tables found (via information_schema):', altData)
      return { success: true, data: altData, method: 'information_schema' }
    }
    
    console.log('Tables found (via RPC):', tablesData)
    return { success: true, data: tablesData, method: 'rpc' }
    
  } catch (err) {
    console.error('Database inspection failed:', err)
    return { success: false, error: err }
  }
}

export const checkSearchPath = async () => {
  try {
    console.log('Checking search_path...')
    
    const { data, error } = await supabase
      .rpc('exec_sql', { 
        query: 'SHOW search_path;'
      })
    
    if (error) {
      console.error('Failed to check search_path:', error)
      return { success: false, error }
    }
    
    console.log('Current search_path:', data)
    return { success: true, data }
    
  } catch (err) {
    console.error('Search path check failed:', err)
    return { success: false, error: err }
  }
}