import { ArrowLeft, Copy, Eye, Heart, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import type { PasswordEntry } from '../App';
import { getWebsiteIcon } from '../lib/websiteIcons';
import { Badge } from './ui/badge';

interface FilteredPasswordListProps {
  passwords: PasswordEntry[];
  title: string;
  onBack: () => void;
  onViewPassword: (id: string) => void;
  
  // New props for API integration (passed from parent)
  onToggleFavorite: (id: string, isFavorite: boolean) => Promise<void>;
  onDeletePassword: (id: string) => Promise<void>;
}

// --- Utility Functions (Kept the same) ---
function calculatePasswordStrength(password: string): number {
  let strength = 0;
  
  if (password.length >= 8) strength += 25;
  if (password.length >= 12) strength += 25;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
  if (/\d/.test(password)) strength += 12.5;
  if (/[^a-zA-Z\d]/.test(password)) strength += 12.5;
  
  return Math.round(strength);
}

function getStrengthLabel(password: string): string {
  const strength = calculatePasswordStrength(password);
  if (strength < 50) return 'Weak';
  if (strength < 75) return 'Medium';
  return 'Strong';
}

export function FilteredPasswordList({ 
  passwords, 
  title, 
  onBack, 
  onViewPassword,
  onToggleFavorite, // Destructure new prop
  onDeletePassword, // Destructure new prop
}: FilteredPasswordListProps) {
  const getCategoryBadgeColor = (category: PasswordEntry['category']) => {
    switch (category) {
      case 'Work':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Social':
        return 'bg-pink-100 text-pink-700 border-pink-200';
      case 'Finance':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'Shopping':
      case 'Entertainment':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // The rendering logic is updated to include the favorite toggle and a delete option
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
        <h1 className="ml-4">{title}</h1>
      </div>

      {/* Password List */}
      <div className="flex-1 overflow-y-auto">
        {passwords.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-gray-600">No passwords found</p>
          </div>
        ) : (
          <div className="divide-y">
            {passwords.map(password => {
              const IconComponent = getWebsiteIcon(password.url);
              return (
                <div
                  key={password.id}
                  onClick={() => onViewPassword(password.id)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-gray-100 rounded-lg p-2.5 flex-shrink-0">
                      <IconComponent className="w-5 h-5 text-gray-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="truncate">{password.websiteName}</p>
                        {password.isFavorite && (
                          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 flex-shrink-0" />
                        )}
                        <Badge className={`text-xs px-2 py-0 border ${getCategoryBadgeColor(password.category)}`}>
                          {getStrengthLabel(password.password)}
                        </Badge>
                      </div>
                      <p className="text-gray-600 text-sm truncate">{password.username}</p>
                      <p className="text-gray-400 text-sm">••••••••</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      {/* Copy Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(password.password);
                          toast.success('Password copied');
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <Copy className="w-4 h-4 text-gray-400" />
                      </button>
                      
                      {/* View Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewPassword(password.id);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <Eye className="w-4 h-4 text-gray-400" />
                      </button>

                      {/* Favorite Toggle Button (New functionality added) */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(password.id, !password.isFavorite); // Call the API wrapper
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                        title={password.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                      >
                        <Heart className={`w-4 h-4 transition-colors ${password.isFavorite ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
                      </button>

                      {/* More Vertical/Delete Placeholder */}
                      {/* Note: This is where you'd typically implement a DropdownMenu for Delete, but for simplicity, 
                         I'll make the MoreVertical icon trigger the delete function, which should be replaced by a proper menu. */}
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          // In a real app, this should open a menu, 
                          // but for API integration proof-of-concept, we'll confirm and delete.
                          if (window.confirm(`Are you sure you want to delete ${password.websiteName}?`)) {
                            await onDeletePassword(password.id); // Call the API wrapper
                            toast.success(`${password.websiteName} deleted.`);
                          }
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                        title="Delete Password"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}