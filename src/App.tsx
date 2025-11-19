import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AddPasswordForm } from './components/AddPasswordForm';
import { Dashboard } from './components/Dashboard';
import { FilteredPasswordList } from './components/FilteredPasswordList';
import { LoginScreen } from './components/LoginScreen';
import { PasswordDetailView } from './components/PasswordDetailView';
import { SecurityDashboard } from './components/SecurityDashboard';
import { SettingsScreen } from './components/SettingsScreen';
import { SignUpScreen } from './components/SignUpScreen';
import { TwoFactorScreen } from './components/TwoFactorScreen';
import { Toaster } from './components/ui/sonner';
import { WelcomeScreen } from './components/WelcomeScreen';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export type Screen = 
  | 'welcome'
  | 'signup'
  | 'login'
  | 'twoFactor'
  | 'dashboard'
  | 'addPassword'
  | 'editPassword'
  | 'passwordDetail'
  | 'settings'
  | 'security'
  | 'filteredList';

// --- TYPE DEFINITIONS ---
export interface PasswordEntry {
  id: string;
  websiteName: string;
  username: string;
  password: string;
  notes: string;
  isFavorite: boolean;
  category: 'Work' | 'Social' | 'Finance' | 'Shopping' | 'Entertainment' | 'Other';
  url: string;
  createdAt: string;
  lastModified: string;
  strength: 'weak' | 'medium' | 'strong';
}

export interface User {
  username: string;
  email: string;
  name: string;
  twoFactorEnabled: boolean;
}
// --------------------------

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  const [user, setUser] = useState<User | null>(null);
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [selectedPasswordId, setSelectedPasswordId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [deletedPassword, setDeletedPassword] = useState<PasswordEntry | null>(null);
  const [filteredPasswords, setFilteredPasswords] = useState<PasswordEntry[]>([]);
  const [filteredListTitle, setFilteredListTitle] = useState('');

  // ---------------------------------------------------------------------------------
  // 1. PASSWORD FETCHING LOGIC
  // ---------------------------------------------------------------------------------

  const fetchPasswords = useCallback(async (query: string = '') => {
    if (!isAuthenticated) return;
    try {
      const url = `${API_BASE_URL}/passwords${query ? `?q=${query}` : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            // Auth headers (cookies/session) handled automatically by browser for this endpoint
        },
      });

      if (!response.ok) {
          if (response.status === 401) {
             console.log("Session expired or unauthorized, redirecting to login.");
             handleLogout();
             return;
          }
          throw new Error('Failed to fetch passwords.');
      }
      
      const data: PasswordEntry[] = await response.json();
      setPasswords(data);

    } catch (error) {
      console.error('Fetch passwords error:', error);
      toast.error('Failed to load passwords.');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPasswords();
    }
  }, [isAuthenticated, fetchPasswords]);

  // ---------------------------------------------------------------------------------
  // 2. AUTHENTICATION HANDLERS
  // ---------------------------------------------------------------------------------
  
  // Signature updated: removed enable2FA.
  const handleSignUp = async (username: string, password: string, name: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Registration failed.');
      }
      
      const newUser: User = {
        username,
        email: `${username}@example.com`, // Placeholder email
        name,
        twoFactorEnabled: false, // Default to false
      };
      setUser(newUser);
      toast.success('Account created and logged in!');

      setIsAuthenticated(true);
      setCurrentScreen('dashboard');
      
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  // Signature updated: removed enable2FA.
  const handleLogin = async (username: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Login failed. Invalid credentials.');
      }
      
      // NOTE: In a real app, the API response would provide the user's data (name, email, 2FA status).
      const loginUser: User = {
        username,
        email: `${username}@example.com`,
        name: user?.name || username,
        twoFactorEnabled: false,
      };
      setUser(loginUser);
      toast.success('Logged in successfully!');

      // Skipping 2FA screen
      setIsAuthenticated(true);
      setCurrentScreen('dashboard');

    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, { method: 'GET' });
      
      setIsAuthenticated(false);
      setUser(null);
      setPasswords([]);
      setCurrentScreen('welcome');
      toast.success('Logged out successfully.');

    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed.');
    }
  };

  const handleTwoFactorVerify = async (code: string) => {
    // 2FA is client-side mock for now
    if (code.length === 6) {
        setIsAuthenticated(true);
        setCurrentScreen('dashboard');
        toast.success('Verification successful!');
    } else {
        toast.error('Invalid code length.');
    }
  };

  const handleUpdateUser = async (updates: Partial<User>) => {
    if (!user) return;
    
    // Placeholder for API update (only updating local state for 2FA simulation)
    setUser({ ...user, ...updates });
  };

  // ---------------------------------------------------------------------------------
  // 3. PASSWORD CRUD HANDLERS
  // ---------------------------------------------------------------------------------

  const handleSavePassword = async (data: any) => {
    const isEditing = data.id !== undefined;
    const method = isEditing ? 'PATCH' : 'POST';
    const url = isEditing ? `${API_BASE_URL}/passwords/${data.id}` : `${API_BASE_URL}/passwords`;

    const { id, ...body } = data; 
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || errorData.detail || 'API request failed');
        }

        await fetchPasswords();
        setCurrentScreen('dashboard');

    } catch (error: any) {
        toast.error(`Failed to ${isEditing ? 'update' : 'create'} password: ${error.message}`);
        throw error;
    }
  };
  
  const handleDeletePassword = async (id: string) => {
    const passwordToDelete = passwords.find(p => p.id === id);
    if (!passwordToDelete) return;

    try {
        const response = await fetch(`${API_BASE_URL}/passwords/${id}`, { method: 'DELETE' });

        if (response.status !== 204) {
            throw new Error('Failed to delete password');
        }

        setDeletedPassword(passwordToDelete);
        await fetchPasswords();
        setCurrentScreen('dashboard');
    } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete password.');
    }
  };
  
  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
        const response = await fetch(`${API_BASE_URL}/passwords/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isFavorite }), 
        });

        if (!response.ok) {
            throw new Error('Failed to update favorite status');
        }

        await fetchPasswords();
        toast.success(isFavorite ? 'Added to favorites!' : 'Removed from favorites.');

    } catch (error) {
        console.error('Favorite toggle error:', error);
        toast.error('Could not update favorite status.');
    }
  };

  const handleUndoDelete = async () => {
    if (!deletedPassword) return;

    const { id, createdAt, lastModified, ...rest } = deletedPassword; 
    
    try {
        const response = await fetch(`${API_BASE_URL}/passwords`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rest),
        });

        if (!response.ok) {
            throw new Error('Failed to undo delete by recreating entry.');
        }

        setDeletedPassword(null);
        await fetchPasswords();
        toast.success('Password restored!');
    } catch (error) {
        toast.error('Failed to restore password.');
        setDeletedPassword(null);
    }
  };

  // ---------------------------------------------------------------------------------
  // 4. NAVIGATION HANDLERS
  // ---------------------------------------------------------------------------------

  const handleViewPassword = (id: string) => {
    setSelectedPasswordId(id);
    setCurrentScreen('passwordDetail');
  };

  const handleEditPasswordClick = (id: string) => {
    setSelectedPasswordId(id);
    setCurrentScreen('editPassword');
  };

  const handleViewFilteredList = (passwordsList: PasswordEntry[], title: string) => {
    setFilteredPasswords(passwordsList);
    setFilteredListTitle(title);
    setCurrentScreen('filteredList');
  };

  const selectedPassword = passwords.find(p => p.id === selectedPasswordId);

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onGetStarted={() => setCurrentScreen('signup')}
            onLogin={() => setCurrentScreen('login')}
          />
        )}

       {currentScreen === 'signup' && (
      <SignUpScreen
        onSignUp={handleSignUp}
        onBackToLogin={() => setCurrentScreen('login')}
                  // FIX: Add the missing required prop
        onRegisterError={(message) => toast.error(message)} 
        />
        )}

        {currentScreen === 'login' && (
          <LoginScreen
            onLogin={handleLogin}
            onSignUp={() => setCurrentScreen('signup')}
            onBack={() => setCurrentScreen('welcome')}
          />
        )}

        {currentScreen === 'twoFactor' && (
          <TwoFactorScreen
            onVerify={handleTwoFactorVerify}
            onBack={() => setCurrentScreen('login')}
            onResendCode={async () => {
              toast.info('Resend functionality not implemented yet.');
              return; 
            }}
          />
        )}

        {currentScreen === 'dashboard' && user && (
          <Dashboard
            passwords={passwords}
            onAddPassword={() => setCurrentScreen('addPassword')}
            onViewPassword={handleViewPassword}
            onToggleFavorite={handleToggleFavorite}
            onSettings={() => setCurrentScreen('settings')}
            onSecurityDashboard={() => setCurrentScreen('security')}
            user={user}
            deletedPassword={deletedPassword}
            onUndoDelete={handleUndoDelete}
            fetchPasswords={fetchPasswords}
            onCopyPassword={(password) => { navigator.clipboard.writeText(password); toast.success('Password copied'); }}
          />
        )}

        {currentScreen === 'addPassword' && (
          <AddPasswordForm
            onSave={handleSavePassword}
            onCancel={() => setCurrentScreen('dashboard')}
          />
        )}

        {currentScreen === 'editPassword' && selectedPassword && (
          <AddPasswordForm
            password={selectedPassword}
            onSave={handleSavePassword}
            onCancel={() => setCurrentScreen('dashboard')}
            isEditing
          />
        )}

        {currentScreen === 'passwordDetail' && selectedPassword && (
          <PasswordDetailView
            password={selectedPassword}
            onBack={() => setCurrentScreen('dashboard')}
            onEdit={() => handleEditPasswordClick(selectedPassword.id)}
            onDelete={() => handleDeletePassword(selectedPassword.id)}
            onToggleFavorite={() => handleToggleFavorite(selectedPassword.id, !selectedPassword.isFavorite)}
          />
        )}

        {currentScreen === 'settings' && user && (
          <SettingsScreen
            user={user}
            onBack={() => setCurrentScreen('dashboard')}
            onUpdateUser={handleUpdateUser}
            onLogout={handleLogout}
            onSecurityDashboard={() => setCurrentScreen('security')}
          />
        )}

        {currentScreen === 'security' && (
          <SecurityDashboard
            passwords={passwords}
            onBack={() => setCurrentScreen('settings')}
            onViewPassword={handleViewPassword}
            onViewFilteredList={handleViewFilteredList}
          />
        )}

        {currentScreen === 'filteredList' && (
          <FilteredPasswordList
            passwords={filteredPasswords}
            onBack={() => setCurrentScreen('security')}
            onViewPassword={handleViewPassword}
            title={filteredListTitle}
            onDeletePassword={handleDeletePassword} 
            onToggleFavorite={handleToggleFavorite}
          />
        )}
      </div>
      <Toaster />
    </>
  );
}

export default App;