import { Shield } from 'lucide-react';
import { Button } from './ui/button';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export function WelcomeScreen({ onGetStarted, onLogin }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8 text-center">
        {/* Logo and App Name */}
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="border-4 border-gray-900 rounded-3xl p-8">
              <Shield className="w-20 h-20 text-gray-900" />
            </div>
          </div>
          <div>
            <h1 className="text-gray-900 text-5xl tracking-tight mb-3">SafeVault</h1>
            <p className="text-gray-600">Your secure password manager. Keep all your passwords safe and accessible.</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-8">
          <Button
            onClick={onLogin}
            className="w-full bg-gray-900 text-white hover:bg-gray-800 py-6"
            size="lg"
          >
            Login
          </Button>
          <Button
            onClick={onGetStarted}
            variant="outline"
            className="w-full border-2 border-gray-300 text-gray-900 hover:bg-gray-50 py-6"
            size="lg"
          >
            Create Account
          </Button>
        </div>

        <p className="text-gray-500 text-sm pt-6">
          Secure • Private • Encrypted
        </p>
      </div>
    </div>
  );
}