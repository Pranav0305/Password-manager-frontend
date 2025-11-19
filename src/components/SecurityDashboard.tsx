import { AlertTriangle, ArrowLeft, Shield } from 'lucide-react';
import { useMemo } from 'react';
import type { PasswordEntry } from '../App';
import { Badge } from './ui/badge';

interface SecurityDashboardProps {
  passwords: PasswordEntry[];
  onBack: () => void;
  onViewPassword: (id: string) => void;
  onViewFilteredList: (passwords: PasswordEntry[], title: string) => void;
}

interface PasswordAnalysis {
  weak: PasswordEntry[];
  medium: PasswordEntry[];
  reused: PasswordEntry[];
  strong: PasswordEntry[];
  old: PasswordEntry[];
  securityScore: number;
}

export function SecurityDashboard({ passwords, onBack, onViewPassword, onViewFilteredList }: SecurityDashboardProps) {
  const analysis: PasswordAnalysis = useMemo(() => {
    const weak: PasswordEntry[] = [];
    const medium: PasswordEntry[] = [];
    const strong: PasswordEntry[] = [];
    const old: PasswordEntry[] = [];
    const passwordMap = new Map<string, PasswordEntry[]>();

    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    passwords.forEach(p => {
      const strength = calculatePasswordStrength(p.password);
      
      if (strength < 50) {
        weak.push(p);
      } else if (strength >= 50 && strength < 75) {
        medium.push(p);
      } else {
        strong.push(p);
      }

      const existing = passwordMap.get(p.password) || [];
      existing.push(p);
      passwordMap.set(p.password, existing);

      const lastModified = new Date(p.lastModified);
      if (lastModified < ninetyDaysAgo) {
        old.push(p);
      }
    });

    const reused: PasswordEntry[] = [];
    passwordMap.forEach((entries) => {
      if (entries.length > 1) {
        reused.push(...entries);
      }
    });

    const totalPasswords = passwords.length || 1;
    const weakCount = weak.length;
    const reusedCount = new Set(reused.map(p => p.password)).size;
    
    let score = 100;
    score -= (weakCount / totalPasswords) * 40;
    score -= (reusedCount / totalPasswords) * 40;
    score -= (old.length / totalPasswords) * 20;
    score = Math.max(0, Math.min(100, score));

    return {
      weak,
      medium,
      reused,
      strong,
      old,
      securityScore: Math.round(score),
    };
  }, [passwords]);

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Poor';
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
        <div className="ml-4 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          <h1>Security Dashboard</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Security Score Circle */}
          <div className="flex flex-col items-center py-8">
            <div className="relative w-32 h-32 mb-4">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="#e5e7eb"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="#3b82f6"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 56}`}
                  strokeDashoffset={`${2 * Math.PI * 56 * (1 - analysis.securityScore / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">{analysis.securityScore}</span>
              </div>
            </div>
            <p>Security Score</p>
            <p className="text-sm text-blue-600">{getScoreLabel(analysis.securityScore)}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => onViewFilteredList(analysis.strong, 'Strong Passwords')}
              className="text-center hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="bg-green-50 rounded-lg p-4 mb-2">
                <p className="text-3xl">💪</p>
              </div>
              <p className="text-2xl mb-1">{analysis.strong.length}</p>
              <p className="text-sm text-gray-600">Strong</p>
            </button>
            <button 
              onClick={() => onViewFilteredList(analysis.medium, 'Medium Passwords')}
              className="text-center hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="bg-yellow-50 rounded-lg p-4 mb-2">
                <p className="text-3xl">🔒</p>
              </div>
              <p className="text-2xl mb-1">{analysis.medium.length}</p>
              <p className="text-sm text-gray-600">Medium</p>
            </button>
            <button 
              onClick={() => onViewFilteredList(analysis.weak, 'Weak Passwords')}
              className="text-center hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="bg-red-50 rounded-lg p-4 mb-2">
                <p className="text-3xl">⚠️</p>
              </div>
              <p className="text-2xl mb-1">{analysis.weak.length}</p>
              <p className="text-sm text-gray-600">Weak</p>
            </button>
            <button 
              onClick={() => onViewFilteredList(analysis.old, 'Old Passwords (90+ days)')}
              className="text-center hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="bg-orange-50 rounded-lg p-4 mb-2">
                <p className="text-3xl">📅</p>
              </div>
              <p className="text-2xl mb-1">{analysis.old.length}</p>
              <p className="text-sm text-gray-600">Old (90+ days)</p>
            </button>
          </div>

          {/* Security Issues */}
          {analysis.weak.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-red-50 px-4 py-3 border-b flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <p className="text-red-900">Weak Passwords</p>
              </div>
              <div className="bg-white">
                <p className="px-4 py-3 text-sm text-gray-600">
                  {analysis.weak.length} password{analysis.weak.length !== 1 ? 's are' : ' is'} weak and should be updated
                </p>
                <div className="divide-y">
                  {analysis.weak.slice(0, 3).map(password => (
                    <button
                      key={password.id}
                      onClick={() => onViewPassword(password.id)}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
                    >
                      <div className="text-left">
                        <p>{password.websiteName}</p>
                      </div>
                      <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200">
                        Weak
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Security Tips */}
          <div className="border rounded-lg overflow-hidden">
            <button className="w-full px-4 py-3 flex items-center justify-between bg-white hover:bg-gray-50">
              <p>Security Tips</p>
              <span className="text-gray-400">›</span>
            </button>
            <div className="px-4 py-3 bg-gray-50 border-t text-sm text-gray-700 space-y-2">
              <p>• Use unique passwords for every account</p>
              <p>• Include numbers, symbols, and mixed case</p>
              <p>• Make passwords at least 12 characters long</p>
              <p>• Update passwords regularly (every 90 days)</p>
              <p>• Enable two-factor authentication when available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function calculatePasswordStrength(password: string): number {
  let strength = 0;
  
  // Length checks
  if (password.length >= 8) strength += 25;
  if (password.length >= 12) strength += 25;
  
  // Character variety checks
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
  if (/\d/.test(password)) strength += 12.5;
  if (/[^a-zA-Z\d]/.test(password)) strength += 12.5;
  
  return Math.round(strength);
}