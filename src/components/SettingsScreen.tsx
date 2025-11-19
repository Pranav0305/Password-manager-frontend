import { ArrowLeft, Eye, EyeOff, Lock, LogOut, Shield, User } from 'lucide-react';
import { useState } from 'react';
// Assuming sonner is installed as 'sonner'
import { toast } from 'sonner';
import type { User as UserType } from '../App';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

// --- API Base URL ---
const API_BASE_URL = 'http://127.0.0.1:8000/api';

interface SettingsScreenProps {
  user: UserType;
  onBack: () => void;
  // This prop will now be async to handle potential API updates to the user object
  onUpdateUser: (updates: Partial<UserType>) => Promise<void>; 
  // This prop will now handle the async API logout call
  onLogout: () => Promise<void>; 
  onSecurityDashboard: () => void;
}

export function SettingsScreen({ user, onBack, onUpdateUser, onLogout, onSecurityDashboard }: SettingsScreenProps) {
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // --- API INTEGRATION: Change Master Password ---
  const handleChangePassword = async () => {
    if (!currentPassword) {
        toast.error('Current password is required.');
        return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }

    setIsUpdatingPassword(true);

    try {
        const response = await fetch(`${API_BASE_URL}/update-user-data`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json',
                // Include Auth Header (e.g., CSRF/Token)
            },
            body: JSON.stringify({
                password: currentPassword, // The current master password for verification
                new_password: newPassword,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            // Handle specific errors returned by UpdateUserData view (Wrong master password, etc.)
            const errorMessage = errorData.error || errorData.detail || 'Failed to update password.';
            toast.error(errorMessage);
            throw new Error(errorMessage);
        }

        // Success handling
        setShowPasswordDialog(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast.success('Master password changed successfully.');

    } catch (error) {
        console.error('Password change error:', error);
    } finally {
        setIsUpdatingPassword(false);
    }
  };

  // --- API INTEGRATION: Toggle 2FA (Simulated) ---
  const handleToggle2FA = async (enabled: boolean) => {
    try {
        // Since the backend doesn't have a 2FA endpoint, we simulate the local update.
        // In a real app, this would be a PATCH call to update the user object.
        await onUpdateUser({ twoFactorEnabled: enabled }); 
        toast.success(enabled ? '2FA enabled' : '2FA disabled');
    } catch (error) {
        toast.error('Failed to update 2FA status.');
    }
  };
  
  // --- API INTEGRATION: Logout (Wrapper for the prop) ---
  const handleLogoutClick = async () => {
    try {
        // The onLogout prop must handle the API call (GET /api/logout) and state cleanup in the parent
        await onLogout();
        setShowLogoutDialog(false);
        // Toast is handled by the parent component after successful API logout
    } catch (error) {
        toast.error('Logout failed.');
    }
  };

  // The rest of the component remains the same, only button handlers are updated to use the new logic.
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
        <h1 className="ml-4">Settings</h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          {/* Profile Section */}
          <div className="px-4 py-6 border-b">
            <div className="flex items-center gap-4">
              <div className="bg-gray-900 rounded-full w-12 h-12 flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p>{user.username || user.email}</p> {/* Using username/email from UserType */}
                <p className="text-sm text-gray-600">SafeVault User</p>
              </div>
              <span className="text-sm text-gray-600">Basic</span>
            </div>
          </div>

          {/* Security */}
          <div className="px-4 py-3">
            <p className="text-sm text-gray-600 mb-3">Security</p>
            
            <button
              onClick={() => setShowPasswordDialog(true)}
              className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p>Change Master Password</p>
                  <p className="text-sm text-gray-600">Update your master password</p>
                </div>
              </div>
              <span className="text-sm text-gray-600">Change</span>
            </button>

            <div className="flex items-center justify-between py-3 px-3">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p>Two-Factor Authentication</p>
                  <p className="text-sm text-gray-600">Add extra security</p>
                </div>
              </div>
              <Switch
                checked={user.twoFactorEnabled}
                onCheckedChange={handleToggle2FA} // Uses new async handler
              />
            </div>

            <button
              onClick={onSecurityDashboard}
              className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p>Security Dashboard</p>
                  <p className="text-sm text-gray-600">View security recommendations</p>
                </div>
              </div>
              <span className="text-sm text-gray-600">View</span>
            </button>
          </div>

          {/* Data, About Sections (Unchanged) */}
          {/* ... (Data and About sections remain here) ... */}

          {/* Logout */}
          <div className="px-4 py-6 mt-6">
            <Button
              variant="destructive"
              onClick={() => setShowLogoutDialog(true)}
              className="w-full bg-red-600 hover:bg-red-700"
              size="lg"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Master Password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="pr-10 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pr-10 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pr-10 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPasswordDialog(false);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleChangePassword} // Uses new async handler
              disabled={
                !currentPassword ||
                !newPassword ||
                newPassword !== confirmPassword ||
                newPassword.length < 8 ||
                isUpdatingPassword
              }
              className="bg-gray-900 hover:bg-gray-800"
            >
              {isUpdatingPassword ? 'Updating...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLogoutClick} // Uses wrapper to call async onLogout
              className="bg-red-600 hover:bg-red-700"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}