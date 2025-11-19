import { ArrowLeft, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface TwoFactorScreenProps {
  onVerify: (code: string) => Promise<void>;
  onBack: () => void;
  // FIX: Use Promise<void>
  onResendCode: () => Promise<void>;
}

export function TwoFactorScreen({ onVerify, onBack, onResendCode }: TwoFactorScreenProps) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // --- API INTEGRATION: Resend Code Handler ---
  const handleResendClick = async () => {
    setIsResending(true);
    try {
        await onResendCode(); // Calls the async prop from App.tsx
    } catch (err) {
        // Error handling should be done in App.tsx, but we update state here
        console.error("Resend error:", err);
    } finally {
        setIsResending(false);
    }
  };

  // --- API INTEGRATION: Code Verification Handler ---
  const handleVerificationSubmit = async (fullCode: string) => {
    if (fullCode.length !== 6) {
        setError('Please enter a 6-digit code');
        return;
    }
    
    setIsVerifying(true);
    setError('');

    try {
        await onVerify(fullCode); // Calls the async prop from App.tsx
    } catch (err) {
        setError('Invalid verification code. Please try again.');
    } finally {
        setIsVerifying(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === 5 && value) {
      const fullCode = [...newCode.slice(0, 5), value].join('');
      if (fullCode.length === 6) {
        // Use the new async handler
        // Note: Using setTimeout is fine for the flow, but we call the async handler now
        handleVerificationSubmit(fullCode); 
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newCode = [...code];
    for (let i = 0; i < pastedData.length; i++) {
      newCode[i] = pastedData[i];
    }
    setCode(newCode);
    setError('');

    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex]?.focus();

    if (pastedData.length === 6) {
      // Use the new async handler
      handleVerificationSubmit(pastedData);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join('');
    handleVerificationSubmit(fullCode);
  };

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
        <h1 className="ml-4">Two-Factor Authentication</h1>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 text-center">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="border-4 border-gray-900 rounded-2xl p-6">
              <Smartphone className="w-16 h-16 text-gray-900" />
            </div>
          </div>

          {/* Title */}
          <div>
            <h2 className="text-2xl mb-2">Enter Verification Code</h2>
            <p className="text-gray-600">
              Please enter the 6-digit code from your authenticator app or SMS.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Code Input */}
            <div className="flex gap-2 justify-center">
              {code.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => {
                    // Perform the assignment (side effect)
                    inputRefs.current[index] = el;
                    // No explicit return statement means the function returns void.
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="w-12 h-14 text-center text-xl bg-gray-50"
                  disabled={isVerifying}
                />
              ))}
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            {/* Submit Button */}
            <Button 
                type="submit" 
                className="w-full bg-gray-900 hover:bg-gray-800" 
                size="lg"
                disabled={isVerifying || code.join('').length !== 6}
            >
              {isVerifying ? 'Verifying...' : 'Verify'}
            </Button>

            {/* Resend Link */}
            <div className="text-sm space-y-1">
              <p className="text-gray-600">Didn't receive a code?</p>
              <button 
                type="button" 
                onClick={handleResendClick} 
                className="text-gray-900 hover:underline disabled:opacity-50"
                disabled={isResending || isVerifying}
              >
                {isResending ? 'Sending...' : 'Resend Code'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}