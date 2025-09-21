import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<{ error: AuthError | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    }

    getSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        setIsLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    console.log('Attempting sign up for:', email)
    
    try {
      const result = await supabase.auth.signUp({
        email,
        password,
      })
      
      console.log('Sign up result:', result)
      
      if (result.error) {
        console.error('Sign up error:', result.error)
      } else {
        console.log('Sign up successful:', result.data)
      }
      
      return { error: result.error }
    } catch (err) {
      console.error('Sign up exception:', err)
      return { error: err as AuthError }
    }
  }

  const signIn = async (email: string, password: string) => {
    console.log('Attempting sign in for:', email)
    
    try {
      const result = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      console.log('Sign in result:', result)
      
      if (result.error) {
        console.error('Sign in error:', result.error)
      } else {
        console.log('Sign in successful:', result.data)
      }
      
      return { error: result.error }
    } catch (err) {
      console.error('Sign in exception:', err)
      return { error: err as AuthError }
    }
  }

  const signOut = async () => {
    console.log('Attempting sign out')
    
    try {
      const result = await supabase.auth.signOut()
      
      console.log('Sign out result:', result)
      
      if (result.error) {
        console.error('Sign out error:', result.error)
      } else {
        console.log('Sign out successful')
      }
      
      return { error: result.error }
    } catch (err) {
      console.error('Sign out exception:', err)
      return { error: err as AuthError }
    }
  }

  const value = {
    user,
    session,
    isLoading,
    signUp,
    signIn,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}