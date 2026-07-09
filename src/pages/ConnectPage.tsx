import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Server, Key, Lock, Globe, Terminal, ArrowRight, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useSSH } from '@/hooks/useSSH';

export default function ConnectPage() {
  const navigate = useNavigate();
  const { connect, isConnecting, error } = useSSH();
  const [showPassword, setShowPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState<'password' | 'key'>('password');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    host: '',
    port: 22,
    username: '',
    password: '',
    privateKey: '',
    passphrase: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.host.trim()) {
      setFormError('Please enter the server host');
      return;
    }
    if (!form.username.trim()) {
      setFormError('Please enter your username');
      return;
    }
    if (authMethod === 'password' && !form.password) {
      setFormError('Please enter your password');
      return;
    }
    if (authMethod === 'key' && !form.privateKey) {
      setFormError('Please enter your private key');
      return;
    }

    const result = await connect({
      host: form.host.trim(),
      port: form.port || 22,
      username: form.username.trim(),
      password: authMethod === 'password' ? form.password : undefined,
      privateKey: authMethod === 'key' ? form.privateKey : undefined,
      passphrase: authMethod === 'key' && form.passphrase ? form.passphrase : undefined,
    });

    if (result.success) {
      navigate('/');
    } else {
      setFormError(result.message || 'Connection failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#8B5CF6]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Terminal className="w-8 h-8 text-[#8B5CF6]" />
          </div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">PBS Monitor</h1>
          <p className="text-sm text-[#94A3B8] mt-1">Connect to your HPC cluster via SSH</p>
        </div>

        {/* Connection Form */}
        <div className="bg-[#181A21] rounded-xl border border-[#272A34] p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Host */}
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Server Host
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="hpc.university.edu"
                  value={form.host}
                  onChange={(e) => setForm({ ...form, host: e.target.value })}
                  className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#8B5CF6] transition-colors"
                />
              </div>
            </div>

            {/* Port + Username */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Port
                </label>
                <input
                  type="number"
                  value={form.port}
                  onChange={(e) => setForm({ ...form, port: parseInt(e.target.value) || 22 })}
                  className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg px-3 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6] transition-colors tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <Server className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    placeholder="your_username"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#8B5CF6] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Auth Method Tabs */}
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Authentication
              </label>
              <div className="flex items-center gap-1 bg-[#0F1117] border border-[#272A34] rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setAuthMethod('password')}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                    authMethod === 'password'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod('key')}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                    authMethod === 'key'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Key className="w-3.5 h-3.5" />
                  SSH Key
                </button>
              </div>
            </div>

            {/* Password Field */}
            {authMethod === 'password' && (
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Your SSH password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg pl-10 pr-10 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#8B5CF6] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* SSH Key Field */}
            {authMethod === 'key' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Private Key
                  </label>
                  <textarea
                    placeholder="-----BEGIN OPENSSH PRIVATE KEY-----&#10;...&#10;-----END OPENSSH PRIVATE KEY-----"
                    value={form.privateKey}
                    onChange={(e) => setForm({ ...form, privateKey: e.target.value })}
                    rows={5}
                    className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg px-4 py-2.5 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#8B5CF6] transition-colors font-mono resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Key Passphrase (optional)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Passphrase (if key is encrypted)"
                      value={form.passphrase}
                      onChange={(e) => setForm({ ...form, passphrase: e.target.value })}
                      className="w-full bg-[#0F1117] border border-[#272A34] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#8B5CF6] transition-colors"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Error */}
            {(formError || error) && (
              <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError || error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isConnecting}
              className="w-full flex items-center justify-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Connect
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo mode hint */}
          <div className="mt-4 pt-4 border-t border-[#272A34] text-center">
            <button
              onClick={() => navigate('/')}
              className="text-xs text-[#94A3B8] hover:text-[#8B5CF6] transition-colors"
            >
              Or continue with demo data
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#94A3B8] mt-6">
          SSH credentials are never stored on the server. Session expires after 30 minutes of inactivity.
        </p>
      </div>
    </div>
  );
}
