import { ArrowLeft, Copy, Eye, EyeOff, Settings as SettingsIcon } from 'lucide-react';
import { useState } from 'react';
// Assuming sonner is installed as 'sonner'
import { toast } from 'sonner';
import type { PasswordEntry } from '../App';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Textarea } from './ui/textarea';

// --- UPDATED INTERFACE ---
// onSave is now an async function that handles API interaction in the parent.
interface AddPasswordFormProps {
  password?: PasswordEntry;
  // The backend PasswordSerializer takes these fields, plus an optional ID for update.
  onSave: (
    data: Omit<PasswordEntry, 'createdAt' | 'lastModified'> // Includes 'id' only if editing
  ) => Promise<void>; 
  onCancel: () => void;
  isEditing?: boolean;
}

const categories: { value: PasswordEntry['category']; label: string }[] = [
  { value: 'Work', label: 'Work' },
  { value: 'Social', label: 'Social' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Shopping', label: 'Shopping' },
  { value: 'Entertainment', label: 'Entertainment' },
  { value: 'Other', label: 'Other' },
];

export function AddPasswordForm({ password, onSave, onCancel, isEditing }: AddPasswordFormProps) {
  const [websiteName, setWebsiteName] = useState(password?.websiteName || '');
  const [username, setUsername] = useState(password?.username || '');
  const [passwordValue, setPasswordValue] = useState(password?.password || '');
  // Note: The backend model in views.py uses 'url', not 'websiteUrl'. Using 'url' here.
  const [url, setUrl] = useState(password?.url || ''); 
  const [notes, setNotes] = useState(password?.notes || '');
  const [category, setCategory] = useState<PasswordEntry['category']>(password?.category || 'Other');
  // Note: Backend stores 'isFavorite' as a boolean, but it's not present in the current component's state, 
  // so we'll add it to the state to be included in the submission payload.
  const [isFavorite, setIsFavorite] = useState(password?.isFavorite || false); 
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Password generator settings
  const [showGeneratorSettings, setShowGeneratorSettings] = useState(false);
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSpecialChars, setIncludeSpecialChars] = useState(true);

  const generatePassword = () => {
    const charset = [
      includeLowercase ? 'abcdefghijklmnopqrstuvwxyz' : '',
      includeUppercase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
      includeNumbers ? '0123456789' : '',
      includeSpecialChars ? '!@#$%^&*(),.?":{}|<>' : '',
    ].join('');

    // Ensure at least one character set is selected
    if (charset.length === 0) {
        toast.error('Please select at least one character type for the password generator.');
        return;
    }
    
    let newPassword = '';
    for (let i = 0; i < passwordLength; i++) {
      newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPasswordValue(newPassword);
    toast.success('Password generated');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const calculatePasswordStrength = (password: string): 'weak' | 'medium' | 'strong' => {
    if (!password) return 'weak';

    let score = 0;
    
    // Length check
    if (password.length >= 12) score += 2;
    else if (password.length >= 8) score += 1;
    
    // Has lowercase
    if (/[a-z]/.test(password)) score += 1;
    
    // Has uppercase
    if (/[A-Z]/.test(password)) score += 1;
    
    // Has numbers
    if (/\d/.test(password)) score += 1;
    
    // Has special characters
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
    
    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!websiteName.trim()) {
      newErrors.websiteName = 'Website/App name is required';
    }

    if (!username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!passwordValue) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- UPDATED SUBMIT HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const dataToSave = {
        websiteName,
        username,
        password: passwordValue,
        url,
        notes,
        category,
        isFavorite,
        // The backend should calculate and save strength, but we'll include it for completeness if the serializer expects it.
        // If not expected by serializer, remove this line. Assuming the serializer handles it based on the model.
        // strength: calculatePasswordStrength(passwordValue), 
      };

      try {
          // Add the ID if editing
          const payload = isEditing ? { id: password!.id, ...dataToSave } : dataToSave;
          
          await onSave(payload as any); // Use 'any' or carefully cast to match the flexible PasswordEntry shape
          toast.success(isEditing ? 'Password updated successfully' : 'Password created successfully');
          onCancel(); // Close form after successful save
      } catch (error) {
          console.error("Save error:", error);
          toast.error(`Failed to ${isEditing ? 'update' : 'create'} password.`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-4 flex items-center">
        <button
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="ml-4">{isEditing ? 'Edit Password' : 'Add New Password'}</h1>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <form id="password-form" onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-5">
          {/* Website/App Name */}
          <div className="space-y-2">
            <Label htmlFor="websiteName">Website/App Name *</Label>
            <Input
              id="websiteName"
              type="text"
              value={websiteName}
              onChange={(e) => setWebsiteName(e.target.value)}
              placeholder="e.g., GitHub, Gmail, Netflix"
              className="bg-gray-50"
            />
            {errors.websiteName && (
              <p className="text-red-500 text-sm">{errors.websiteName}</p>
            )}
          </div>

          {/* Username/Email */}
          <div className="space-y-2">
            <Label htmlFor="username">Username/Email *</Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your@email.com or username"
              className="bg-gray-50"
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password *</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder="Enter password"
                className="pr-20 bg-gray-50"
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 hover:bg-gray-200 rounded"
                  title={showPassword ? 'Hide' : 'Show'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(passwordValue)}
                  className="p-1.5 hover:bg-gray-200 rounded"
                  disabled={!passwordValue}
                  title="Copy"
                >
                  <Copy className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}
          </div>

          {/* Password Generator */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p>Password Generator</p>
              <button 
                type="button" 
                onClick={() => setShowGeneratorSettings(true)}
                className="p-2 hover:bg-gray-200 rounded-lg"
              >
                <SettingsIcon className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <button
              type="button"
              onClick={generatePassword}
              className="w-full text-center text-sm text-gray-600 hover:text-gray-900 py-2 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors flex items-center justify-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Click generate to create password
            </button>
            <Button
              type="button"
              onClick={generatePassword}
              className="w-full bg-gray-900 hover:bg-gray-800"
            >
              <SettingsIcon className="w-4 h-4 mr-2" />
              Generate Password
            </Button>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(value : string) => setCategory(value as PasswordEntry['category'])}>
              <SelectTrigger className="bg-gray-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <div className="flex items-center gap-2">
                      <span className={`inline-block w-2 h-2 rounded-full ${
                        cat.value === 'Work' ? 'bg-green-500' :
                        cat.value === 'Social' ? 'bg-pink-500' :
                        cat.value === 'Finance' ? 'bg-red-500' :
                        cat.value === 'Shopping' ? 'bg-orange-500' :
                        cat.value === 'Entertainment' ? 'bg-orange-500' :
                        'bg-gray-500'
                      }`}></span>
                      {cat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* URL (Added based on backend model 'url') */}
          <div className="space-y-2">
            <Label htmlFor="url">URL (Optional)</Label>
            <Input
              id="url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="bg-gray-50"
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={4}
              className="bg-gray-50"
            />
          </div>

          {/* Is Favorite Checkbox (Added to form fields) */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isFavorite"
              checked={isFavorite}
              onCheckedChange={(checked : boolean) => setIsFavorite(checked as boolean)}
            />
            <label
              htmlFor="isFavorite"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              Mark as Favorite
            </label>
          </div>

        </form>
      </div>

      {/* Footer with Save Button */}
      <div className="border-t px-4 py-4 bg-white">
        <Button
          type="submit"
          form="password-form"
          className="w-full bg-gray-900 hover:bg-gray-800"
          size="lg"
        >
          {isEditing ? 'Update Password' : 'Save New Password'}
        </Button>
      </div>

      {/* Password Generator Settings Dialog (Unchanged) */}
      <Dialog open={showGeneratorSettings} onOpenChange={setShowGeneratorSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Password Generator Settings</DialogTitle>
            <DialogDescription>Configure the password generator to your preferences.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* Password Length */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Password Length</Label>
                <span className="text-sm text-gray-600">{passwordLength} characters</span>
              </div>
              <Slider
                value={[passwordLength]}
                onValueChange={(value : number[]) => setPasswordLength(value[0])}
                min={8}
                max={32}
                step={1}
                className="w-full"
              />
            </div>

            {/* Character Types */}
            <div className="space-y-3">
              <Label>Include Characters</Label>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="uppercase"
                  checked={includeUppercase}
                  onCheckedChange={(checked : boolean) => setIncludeUppercase(checked as boolean)}
                />
                <label
                  htmlFor="uppercase"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Uppercase Letters (A-Z)
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="lowercase"
                  checked={includeLowercase}
                  onCheckedChange={(checked : boolean) => setIncludeLowercase(checked as boolean)}
                />
                <label
                  htmlFor="lowercase"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Lowercase Letters (a-z)
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="numbers"
                  checked={includeNumbers}
                  onCheckedChange={(checked : boolean) => setIncludeNumbers(checked as boolean)}
                />
                <label
                  htmlFor="numbers"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Numbers (0-9)
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="special"
                  checked={includeSpecialChars}
                  onCheckedChange={(checked : boolean) => setIncludeSpecialChars(checked as boolean)}
                />
                <label
                  htmlFor="special"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Special Characters (!@#$%^&*)
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowGeneratorSettings(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-gray-900 hover:bg-gray-800"
              onClick={() => {
                setShowGeneratorSettings(false);
                toast.success('Settings saved');
              }}
            >
              Save Settings
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}