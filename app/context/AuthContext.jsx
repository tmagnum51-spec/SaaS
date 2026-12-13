'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { fetchUserData } from '../service/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  
  const fetchUser = async () => {
    try {
     // appel a userService pour récupérer les données de l'utilisateur connecté
      const userData = await fetchUserData();
      setUser(userData || null);
    } catch (error) {
      console.error("Erreur lors de la récupération du profil :", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, fetchUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider");
  }
  return context;
}