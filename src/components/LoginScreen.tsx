import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Label } from './ui/label';

// Define the API URL
const API_URL = 'http://127.0.0.1:8000/api/login';

interface LoginScreenProps {
  onLogin: (email: string, password: string, enable2FA: boolean) => void;
  onSignUp: () => void;
  onBack: () => void;
}

export function LoginScreen({ onLogin, onSignUp, onBack }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [enable2FA, setEnable2FA] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false); // New state for loading indicator
  const [apiError, setApiError] = useState(''); // New state for API error message

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(''); // Clear previous API errors

    if (validateForm()) {
      setIsLoading(true);

      // The Django backend expects 'username' and 'password'.
      // Since the frontend collects 'email', we'll assume the 'email'
      // is used as the 'username' for authentication.
      const username = email; 

      try {
        // 1. **Make the API POST request**
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            // Important for Django to parse JSON data
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            // The backend is looking for 'username' and 'password'
            username: username, 
            password: password 
          }),
        });

        // 2. **Process the response**
        const data = await response.json();

        if (response.ok) {
          // HTTP Status 200 (Login successful)
          console.log('Login Success:', data);
          // Call the external onLogin handler for application state change/navigation
          onLogin(email, password, enable2FA);
        } else {
          // HTTP Status 400 (Invalid credentials)
          // The Django response body is {"Invalid credentials."}
          const errorMessage = data?.['Invalid credentials.'] || 'Login failed. Please check your credentials.';
          setApiError(errorMessage);
        }
      } catch (error) {
        // Handle network errors or issues with the fetch call itself
        console.error('Network or Fetch Error:', error);
        setApiError('A network error occurred. Please try again.');
      } finally {
        // Ensure loading state is turned off regardless of success or failure
        setIsLoading(false);
      }
    }
  };

  // ⚠️ Important Note: The backend doesn't currently handle the 'enable2FA' flag.
  // The frontend logic sends the flag to the onLogin prop, but the API interaction ignores it.
  // For a complete solution, the backend would need to be updated to process this.
  // The current solution adheres to the prompt by integrating the existing API logic.

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-4 flex items-center">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="ml-4">Login</h1>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* API Error Display */}
            {apiError && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg" role="alert">
                <p className="text-sm font-medium">{apiError}</p>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="pl-10 bg-gray-50"
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>

            {/* Master Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password">Master Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10 bg-gray-50"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  disabled={isLoading}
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

            {/* Enable 2FA Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="enable2fa"
                checked={enable2FA}
                onCheckedChange={(checked : boolean) => setEnable2FA(checked as boolean)}
                disabled={isLoading}
              />
              <label
                htmlFor="enable2fa"
                className="text-sm cursor-pointer select-none"
              >
                Use Two-Factor Authentication (2FA)
              </label>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full bg-gray-900 hover:bg-gray-800" 
              size="lg"
              disabled={isLoading} // Disable button while loading
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          {/* Sign Up Link */}
          <p className="text-center text-gray-600 text-sm">
            Don't have an account?{' '}
            <button
              onClick={onSignUp}
              className="text-gray-900 hover:underline"
              disabled={isLoading}
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}