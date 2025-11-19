import { Copy, Eye, Heart, Plus, Search, Settings } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner'; // Assuming sonner is installed as 'sonner'
import type { PasswordEntry, User } from '../App';
import { getWebsiteIcon } from '../lib/websiteIcons';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';

// --- API Integration Setup (Simplified fetch wrapper) ---
// You would replace this with a proper API client (e.g., Axios or a custom fetch wrapper)
// This is a placeholder for the actual API call logic.
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// --- Interface and Type Definitions (Kept the same) ---
interface DashboardProps {
  passwords: PasswordEntry[];
  // Prop changes: Replace direct manipulation with API-call wrappers
  onAddPassword: () => void;
  onViewPassword: (id: string) => void;
  onSettings: () => void;
  onSecurityDashboard: () => void;
  user: User | null;
  deletedPassword: PasswordEntry | null;
  onUndoDelete: () => void;

  // New/Updated props for API actions, likely passed from the parent component:
  fetchPasswords: (query?: string) => Promise<void>; // Fetches passwords, handles search query
  onToggleFavorite: (id: string, isFavorite: boolean) => Promise<void>; // Updated to be async
  onCopyPassword: (password: string) => void; // Utility for copying
}

type FilterOption = 'All' | 'Personal' | 'Work' | 'Social' | 'Finance' | 'Other' | 'Favorites';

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

// --- Dashboard Component (With API logic integrated) ---
export function Dashboard({
  passwords,
  onAddPassword,
  onViewPassword,
  onSettings,
  onSecurityDashboard,
  user,
  deletedPassword,
  onUndoDelete,
  fetchPasswords, // API call for fetching/searching
  onToggleFavorite, // API call for updating favorite status
  onCopyPassword, // Utility for copying
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');
  const [isSearching, setIsSearching] = useState(false);

  // 1. Initial Fetch on Mount
  useEffect(() => {
    fetchPasswords();
  }, [fetchPasswords]); // Fetch passwords on initial load

  // 2. Search/Filter Integration (Connects to backend search)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      // Trigger search on backend only if searchQuery is not empty OR filter is 'All'
      // NOTE: The current backend search implementation only filters by 'q' (searchQuery)
      // and not by category/tag. Frontend filtering is required for selectedFilter
      if (searchQuery) {
        setIsSearching(true);
        fetchPasswords(searchQuery).finally(() => setIsSearching(false));
      } else if (!searchQuery && selectedFilter === 'All') {
        // Only re-fetch if we are clearing search and showing 'All'
        fetchPasswords();
      }
    }, 300); // Debounce search input

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, fetchPasswords]);


  useEffect(() => {
    if (deletedPassword) {
      toast('Password deleted', {
        description: `${deletedPassword.websiteName} has been removed`,
        action: {
          label: 'Undo',
          onClick: onUndoDelete,
        },
        duration: 5000,
      });
    }
  }, [deletedPassword, onUndoDelete]);

  // The backend's List endpoint handles filtering by 'q' (searchQuery).
  // Category/Tag filtering logic must remain on the frontend
  // until the backend is updated (e.g., using a separate endpoint or more sophisticated query params).
  const filteredPasswords = useMemo(() => {
    let filtered = passwords;

    // The backend search only works on url, email, and username.
    // The client-side filter still needs to apply the selected category/favorite.

    if (selectedFilter === 'Personal') {
      filtered = filtered.filter(p => ['Social', 'Entertainment', 'Shopping'].includes(p.category));
    } else if (selectedFilter === 'Work') {
      filtered = filtered.filter(p => p.category === 'Work');
    } else if (selectedFilter === 'Social') {
      filtered = filtered.filter(p => p.category === 'Social');
    } else if (selectedFilter === 'Finance') {
      filtered = filtered.filter(p => p.category === 'Finance');
    } else if (selectedFilter === 'Other') {
      // Assuming 'Other' filter catches everything not explicitly listed
      filtered = filtered.filter(p => !['Social', 'Entertainment', 'Shopping', 'Work', 'Finance'].includes(p.category));
    } else if (selectedFilter === 'Favorites') {
      filtered = filtered.filter(p => p.isFavorite);
    }

    return filtered.sort((a, b) => {
      // Favorites sorting stays
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return a.websiteName.localeCompare(b.websiteName); // Fallback to site name
    });
  }, [passwords, selectedFilter]);

  // Recalculate counts based on *all* passwords, not just filtered ones
  const categoryCounts = useMemo(() => {
    return {
      All: passwords.length,
      Personal: passwords.filter(p => ['Social', 'Entertainment', 'Shopping'].includes(p.category)).length,
      Work: passwords.filter(p => p.category === 'Work').length,
    };
  }, [passwords]);

  const tagCounts = useMemo(() => {
    return {
      Social: passwords.filter(p => p.category === 'Social').length,
      Finance: passwords.filter(p => p.category === 'Finance').length,
      Other: passwords.filter(p => !['Social', 'Entertainment', 'Shopping', 'Work', 'Finance'].includes(p.category)).length,
      Favorites: passwords.filter(p => p.isFavorite).length,
    };
  }, [passwords]);
  
  // Existing function to get badge color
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

  // --- Rendering (The structure remains the same with minor updates) ---
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1>SafeVault</h1>
          <div className="flex gap-2">
            <button
              onClick={onSettings}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search your vault..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedFilter('All'); // Reset filter when searching
              }}
              className="pl-10 bg-gray-50 border-gray-200"
            />
            {isSearching && (
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">
                Searching...
              </span>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="px-4 pb-3 flex gap-2 flex-wrap">
          <button
            onClick={() => {
              setSelectedFilter('All');
              // If search is active, clear it to show all passwords
              if (searchQuery) {
                setSearchQuery('');
                fetchPasswords();
              }
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'All'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            All ({categoryCounts.All})
          </button>
          {/* ... (Other Filter Buttons remain the same, they only update selectedFilter state) ... */}

          {/* Personal Filter */}
          <button
            onClick={() => {
              setSelectedFilter('Personal');
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Personal'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <Heart className="w-4 h-4 inline mr-1 mb-0.5" />
            Personal ({categoryCounts.Personal})
          </button>
          
          {/* Work Filter */}
          <button
            onClick={() => {
              setSelectedFilter('Work');
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Work'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <span className="inline-block w-4 h-4 bg-green-500 rounded-sm mr-1 mb-0.5"></span>
            Work ({categoryCounts.Work})
          </button>
          
          {/* Social Filter */}
          <button
            onClick={() => {
              setSelectedFilter('Social');
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Social'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <span className="inline-block w-2 h-2 bg-pink-500 rounded-full mr-1.5"></span>
            Social ({tagCounts.Social})
          </button>
          
          {/* Finance Filter */}
          <button
            onClick={() => {
              setSelectedFilter('Finance');
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Finance'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-1.5"></span>
            Finance ({tagCounts.Finance})
          </button>
          
          {/* Other Filter */}
          <button
            onClick={() => {
              setSelectedFilter('Other');
            }}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Other'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <span className="inline-block w-2 h-2 bg-gray-500 rounded-full mr-1.5"></span>
            Other ({tagCounts.Other})
          </button>
          
          {/* Separator */}
          <div className="border-l border-gray-300 h-6 self-center mx-1"></div>
          
          {/* Favorites Filter */}
          <button
            onClick={() => setSelectedFilter('Favorites')}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              selectedFilter === 'Favorites'
                ? 'bg-red-500 text-white border-red-500'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            <Heart className={`w-4 h-4 inline mr-1 mb-0.5 ${selectedFilter === 'Favorites' ? 'fill-white' : ''}`} />
            Favorites ({tagCounts.Favorites})
          </button>

          {selectedFilter !== 'All' && (
            <button
              onClick={() => {
                setSelectedFilter('All');
              }}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Password List */}
      <div className="flex-1 overflow-y-auto pb-24">
        {filteredPasswords.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-gray-600 mb-4">No passwords found</p>
            <Button onClick={onAddPassword} className="bg-gray-900 hover:bg-gray-800">
              <Plus className="w-4 h-4 mr-2" />
              Add Password
            </Button>
          </div>
        ) : (
          <div className="divide-y">
            {filteredPasswords.map(password => {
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
                          onCopyPassword(password.password);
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

                      {/* Favorite Toggle Button */}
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
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={onAddPassword}
          className="rounded-full w-14 h-14 shadow-lg bg-gray-900 hover:bg-gray-800"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}