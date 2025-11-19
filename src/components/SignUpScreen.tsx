import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Label } from './ui/label';

// Define the API URL
const REGISTER_URL = 'http://127.0.0.1:8000/api/register';

interface SignUpScreenProps {
  onSignUp: (email: string, password: string, name: string, enable2FA: boolean) => void;
  onBackToLogin: () => void;
  // Added for API error handling (e.g., username taken)
  onRegisterError: (message: string) => void; 
}

export function SignUpScreen({ onSignUp, onBackToLogin, onRegisterError }: SignUpScreenProps) {
  const [email, setEmail] = useState('');
  const [masterPassword, setMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [enable2FA, setEnable2FA] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false); // New state for loading

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!masterPassword) {
      newErrors.password = 'Master password is required';
    } else if (masterPassword.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (masterPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({}); // Clear previous backend errors

    // The backend uses 'username' for the email/username and 'password'
    const username = email; 
    const password = masterPassword;
    // The existing onSignUp call was splitting the email, maintaining that logic for now.
    const name = email.split('@')[0]; 
    
    try {
      const response = await fetch(REGISTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // You might need to include a CSRF token for production Django, 
          // but for localhost development, this might be sufficient.
        },
        body: JSON.stringify({ 
          username: username, 
          password: password 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Registration successful (HTTP 200)
        // You might still want to call the original onSignUp prop for client-side state update
        onSignUp(username, password, name, enable2FA);
      } else {
        // Handle registration failure (e.g., HTTP 400 - Username already taken)
        const errorMessage = data.error || "Registration failed. Please try again.";
        // Set error message for display, or use the onRegisterError prop
        setErrors(prev => ({ ...prev, api: errorMessage }));
        onRegisterError(errorMessage);
      }
    } catch (error) {
      // Handle network or other unexpected errors
      const errorMessage = 'Network error: Could not connect to the server.';
      setErrors(prev => ({ ...prev, api: errorMessage }));
      onRegisterError(errorMessage);
      console.error('Registration API call failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-4 flex items-center">
        <button
          onClick={onBackToLogin}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="ml-4">Create Account</h1>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=""
                className="bg-gray-50"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>

            {/* Master Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password">Master Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder=""
                  className="pr-10 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder=""
                  className="pr-10 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm">{errors.confirmPassword}</p>
              )}
            </div>
            
            {/* API Error Display */}
            {errors.api && (
              <p className="text-red-600 font-medium text-center">{errors.api}</p>
            )}

            {/* Enable 2FA Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="enable2fa"
                checked={enable2FA}
                onCheckedChange={(checked: boolean) => setEnable2FA(checked as boolean)}
              />
              <label
                htmlFor="enable2fa"
                className="text-sm cursor-pointer select-none"
              >
                Enable Two-Factor Authentication (2FA)
              </label>
            </div>

            {/* Info Text */}
            <p className="text-gray-600 text-sm">
              Your master password is the key to your vault. Make it strong and memorable - we cannot recover it if you forget.
            </p>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full bg-gray-900 hover:bg-gray-800" 
              size="lg"
              disabled={isLoading} // Disable button while loading
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <button
              onClick={onBackToLogin}
              className="text-gray-900 hover:underline"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}