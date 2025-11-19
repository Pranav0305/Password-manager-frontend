import { ArrowLeft, Copy, Edit, Eye, EyeOff, Heart, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from './ui/badge';
// Assuming sonner is installed as 'sonner'
import { toast } from 'sonner';
import type { PasswordEntry } from '../App';
import { getWebsiteIcon } from '../lib/websiteIcons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

// --- UPDATED INTERFACE ---
interface PasswordDetailViewProps {
  password: PasswordEntry;
  onBack: () => void;
  onEdit: () => void; // This likely just changes state to show the form, not an API call itself.
  
  // These should be asynchronous functions that perform the API call in the parent
  onDelete: () => Promise<void>; 
  onToggleFavorite: () => Promise<void>;
}

export function PasswordDetailView({
  password,
  onBack,
  onEdit,
  onDelete,
  onToggleFavorite,
}: PasswordDetailViewProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  const IconComponent = getWebsiteIcon(password.url);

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

  // --- Wrapper Functions to Handle Async Operations ---

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(); // Parent handles the API call (DELETE /api/passwords/<id>)
      // Parent should handle toast success and navigation back (onBack)
    } catch (error) {
      toast.error('Failed to delete password.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFavorite = async () => {
    setIsTogglingFavorite(true);
    try {
      await onToggleFavorite(); // Parent handles the API call (PATCH /api/passwords/<id>)
      // Parent should handle toast success
    } catch (error) {
      toast.error(`Failed to ${password.isFavorite ? 'remove from' : 'add to'} favorites.`);
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="bg-gray-100 rounded-lg p-2">
            <IconComponent className="w-5 h-5 text-gray-700" />
          </div>
          <h1>{password.websiteName}</h1>
        </div>
        <div className="flex gap-2">
          {/* Toggle Favorite Button */}
          <button
            onClick={handleToggleFavorite}
            disabled={isTogglingFavorite}
            className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50"
          >
            <Heart
              className={`w-5 h-5 ${
                password.isFavorite
                  ? 'text-red-500 fill-red-500'
                  : 'text-gray-400'
              }`}
            />
          </button>
          {/* Edit Button */}
          <button
            onClick={onEdit}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Edit className="w-5 h-5 text-gray-600" />
          </button>
          {/* Delete Dialog Trigger */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button 
                className="p-2 hover:bg-gray-100 rounded-lg"
                disabled={isDeleting}
              >
                <Trash2 className="w-5 h-5 text-gray-600" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Password?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{password.websiteName}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDelete} // Call local async handler
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Category Badge */}
          <div className="flex gap-2">
            <Badge className={`border px-3 py-1 ${getCategoryBadgeColor(password.category)}`}>
              <span className="inline-block w-2 h-2 bg-current rounded-full mr-2 opacity-50"></span>
              {/* Corrected category display logic */}
              {password.category} 
            </Badge>
          </div>

          {/* Username/Email */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Username/Email</p>
              <button
                onClick={() => copyToClipboard(password.username, 'Username')}
                className="p-1.5 hover:bg-gray-200 rounded-lg"
              >
                <Copy className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <p className="break-all">{password.username}</p>
          </div>

          {/* Password */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Password</p>
              <div className="flex gap-1">
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 hover:bg-gray-200 rounded-lg"
                  title={showPassword ? 'Hide' : 'Show'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-600" />
                  )}
                </button>
                <button
                  onClick={() => copyToClipboard(password.password, 'Password')}
                  className="p-1.5 hover:bg-gray-200 rounded-lg"
                  title="Copy"
                >
                  <Copy className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
            <p className="break-all font-mono">
              {showPassword ? password.password : '••••••••••••••••'}
            </p>
          </div>

          {/* Notes */}
          {password.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">Notes</p>
              <p className="whitespace-pre-wrap text-gray-700">{password.notes}</p>
            </div>
          )}
          
          {/* Last Modified/Created At (Optional display of read-only fields) */}
          {password.lastModified && (
            <p className="text-xs text-gray-400 text-right">
                Last modified: {new Date(password.lastModified).toLocaleString()}
            </p>
          )}

        </div>
      </div>
    </div>
  );
}