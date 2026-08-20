import React, { useState } from 'react';
import { UserAccount } from '../types';
import { X, UserPlus, LogIn, CheckCircle2, ShieldCheck, Mail, Lock, User, UserCheck } from 'lucide-react';
import { loginUserApi, registerUserApi, resetPasswordApi } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onLoginSuccess: (user: UserAccount) => void;
  users: UserAccount[];
  onRegisterUser: (newUser: UserAccount) => void;
  messageNotice?: string | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
  onLoginSuccess,
  users,
  onRegisterUser,
  messageNotice,
}) => {
  // Mode: 'signin' | 'signup' | 'forgot'
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);

  // Sign In State
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('admin123');
  const [signInError, setSignInError] = useState('');

  // Forgot Password State
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  // Register State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Customer' | 'Agent' | 'Admin'>('Customer');
  const [signUpError, setSignUpError] = useState('');

  if (!isOpen) return null;

  const handleForgotPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (!recoveryIdentifier.trim()) {
      setForgotError('Please enter your registered Username or Email.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError('New password and confirmation do not match.');
      return;
    }

    const res = await resetPasswordApi(recoveryIdentifier, newPassword);
    if (res.success) {
      setForgotSuccess('🎉 Password updated and SHA-256 hashed successfully in MongoDB Atlas! You can now Sign In.');
    } else {
      setForgotError(res.error || 'Account not found matching given username or email.');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');

    if (!loginUser.trim() || !loginPass) {
      setSignInError('Please enter username/email and password.');
      return;
    }

    const res = await loginUserApi(loginUser.trim(), loginPass);
    if (res.success && res.user) {
      onLoginSuccess(res.user);
      onClose();
      return;
    }

    // Fallback check against loaded users array
    const query = loginUser.trim().toLowerCase();
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === query || u.email?.toLowerCase() === query)
    );

    if (found) {
      onLoginSuccess(found);
      onClose();
    } else {
      setSignInError(res.error || 'Invalid username/email or password!');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');

    if (!firstName || !lastName || !username || !password) {
      setSignUpError('Please fill in all required fields.');
      return;
    }

    const newUser: UserAccount = {
      id: `U00${users.length + 1}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      email: email.trim() || `${username.trim()}@airline.com`,
      password,
      role,
      registeredAt: new Date().toISOString(),
    };

    const res = await registerUserApi(newUser);
    if (!res.success) {
      setSignUpError(res.error || 'Username or Email is already registered! Please sign in instead.');
      return;
    }

    onRegisterUser(newUser);
    onLoginSuccess(newUser);
    onClose();
  };

  const fillDemoAdmin = () => {
    setLoginUser('admin');
    setLoginPass('admin123');
    setSignInError('');
  };

  const fillDemoCustomer = () => {
    setLoginUser('user');
    setLoginPass('user123');
    setSignInError('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div
        id="auth-modal-card"
        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900/90 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-600/20 rounded-xl text-blue-400 border border-blue-500/20">
              {mode === 'signin' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {mode === 'signin' ? 'Sign In to Airline Booking' : 'Register New Account'}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'signin' ? 'Access ticket reservations & passenger features' : 'Create an account to book flights instantly'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Message if redirected from action */}
        {messageNotice && (
          <div className="bg-blue-950/60 border-b border-blue-800/50 px-6 py-2.5 text-xs text-blue-300 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>{messageNotice}</span>
          </div>
        )}

        {/* Toggle Mode Tabs */}
        <div className="p-2 bg-slate-950/50 border-b border-slate-800/80 flex items-center space-x-2 px-6">
          <button
            id="auth-tab-signin"
            onClick={() => {
              setMode('signin');
              setSignInError('');
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              mode === 'signin'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Login</span>
          </button>
          <button
            id="auth-tab-signup"
            onClick={() => {
              setMode('signup');
              setSignUpError('');
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              mode === 'signup'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register / Sign Up</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="p-6 space-y-4">
          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              {signInError && (
                <div className="p-3 bg-red-950/50 border border-red-800/50 text-red-300 text-xs rounded-xl">
                  {signInError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Username or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="e.g. admin or user"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Demo Fill Helper Buttons */}
              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>Quick Demo Accounts:</span>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={fillDemoAdmin}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-mono transition-colors"
                  >
                    Admin (admin123)
                  </button>
                  <button
                    type="button"
                    onClick={fillDemoCustomer}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono transition-colors"
                  >
                    Customer (user123)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="submit-signin"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center space-x-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In Now</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-3">
              {signUpError && (
                <div className="p-3 bg-red-950/50 border border-red-800/50 text-red-300 text-xs rounded-xl">
                  {signUpError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john.doe@example.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Account Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Customer">Customer Passenger</option>
                    <option value="Agent">Airline Booking Agent</option>
                    <option value="Admin">System Administrator</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="submit-signup"
                className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Register & Create Account</span>
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800/80 text-[11px] text-slate-500 text-center">
          {mode === 'signin' ? (
            <span>
              Don't have an account?{' '}
              <button
                onClick={() => setMode('signup')}
                className="text-blue-400 font-semibold hover:underline"
              >
                Register / Sign Up
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                onClick={() => setMode('signin')}
                className="text-blue-400 font-semibold hover:underline"
              >
                Sign In here
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
