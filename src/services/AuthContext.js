import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user)
      } else {
        setUser(null)
        setLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchUserData(session.user)
      } else {
        setUser(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserData = async (authUser) => {
    try {
      const { data: userData } = await supabase
        .from('users')
        .select(`*`)
        .eq('user_id', authUser.id)
        .single()

      if (userData) {
        setUser({ ...authUser, userData })
      } else {
        setUser(authUser)
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      setUser(authUser)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    setUser(null)
    setLoading(false)
    return { error }
  }

  const register = async (email, password, username) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
    },
  });

  if (error) return { user: null, error };

  if (data?.user) {
    await supabase.from('users').upsert(
      { user_id: data.user.id, email, username },
      { onConflict: 'user_id' }
    );
  }

  return { user: data.user, session: data.session, error: null };
};


  const value = {
    user,
    loading,
    signIn,
    signOut,
    register, 
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
