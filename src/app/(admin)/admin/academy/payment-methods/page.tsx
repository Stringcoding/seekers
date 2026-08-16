'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CreditCard,
  Wallet,
  Smartphone,
  Landmark,
  Apple,
  Smartphone as SmartphoneIcon,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  Loader2,
  RefreshCw,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Shield,
  Lock,
  Zap,
  Sparkles,
  Crown,
  Award,
  Users,
  BookOpen,
  Target,
  Clock,
  Calendar,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  FileText,
  Settings,
  Tag,
  Info,
 
  MoreVertical as MoreVerticalIcon,
  RefreshCw as RefreshCwIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileMarkdown,
  FileSpreadsheet,
  FileText as FileTextIcon,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive,
  FileKey,
  FileLock,
  HelpCircle,
  Circle,
  FilterX,
  Shield as ShieldIcon,
  Lock as LockIcon,
  Sparkles as SparklesIcon,
  Crown as CrownIcon,
  Zap as ZapIcon,
  Play,
  Video,
  Archive,
  PlusCircle,
  Settings as SettingsIcon,
  User,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  Printer,
  Send,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  Image,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  DollarSign as DollarSignIcon,
  Shield as ShieldIcon2,
  CreditCard as CreditCardIcon,
  ShoppingBag,
  Wallet as WalletIcon,
  Smartphone as SmartphoneIcon2,
  Landmark as LandmarkIcon,
  Apple as AppleIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface PaymentMethod {
  id: string;
  name: string;
  slug: string;
  icon: string;
  provider: 'lemon_squeezy' | 'stripe' | 'paypal' | 'bank' | 'crypto';
  is_enabled: boolean;
  is_default: boolean;
  is_test_mode: boolean;
  config: {
    api_key?: string;
    webhook_secret?: string;
    merchant_id?: string;
    public_key?: string;
    private_key?: string;
    environment?: 'sandbox' | 'production';
  };
  supported_countries: string[];
  supported_currencies: string[];
  processing_fee: number;
  min_amount: number;
  max_amount: number;
  description: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================
// CONSTANTS
// =============================================

const PAYMENT_PROVIDERS = [
  { value: 'lemon_squeezy', label: 'Lemon Squeezy', icon: '🍋' },
  { value: 'stripe', label: 'Stripe', icon: '💳' },
  { value: 'paypal', label: 'PayPal', icon: '💰' },
  { value: 'bank', label: 'Bank Transfer', icon: '🏦' },
  { value: 'crypto', label: 'Cryptocurrency', icon: '₿' },
];

const ICON_OPTIONS = [
  { value: 'CreditCard', label: '💳 Credit Card' },
  { value: 'Wallet', label: '👛 Wallet' },
  { value: 'Smartphone', label: '📱 Smartphone' },
  { value: 'Landmark', label: '🏛️ Landmark' },
  { value: 'Apple', label: '🍎 Apple' },
  { value: 'DollarSign', label: '💵 Dollar' },
  { value: 'Shield', label: '🛡️ Shield' },
];

const CURRENCY_OPTIONS = [
  'USD', 'EUR', 'GBP', 'NGN', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL',
];

const COUNTRY_OPTIONS = [
  'US', 'GB', 'CA', 'AU', 'DE', 'FR', 'ES', 'IT', 'NL', 'SE', 'NO', 'DK',
  'CH', 'AT', 'BE', 'IE', 'NZ', 'SG', 'AE', 'SA', 'NG', 'ZA', 'KE', 'GH',
];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminPaymentMethodsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();

  // State
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProvider, setFilterProvider] = useState('all');

  // Form state
  const [formData, setFormData] = useState<Partial<PaymentMethod>>({
    name: '',
    slug: '',
    icon: 'CreditCard',
    provider: 'lemon_squeezy',
    is_enabled: true,
    is_default: false,
    is_test_mode: false,
    config: {
      environment: 'production',
    },
    supported_countries: ['US', 'GB'],
    supported_currencies: ['USD'],
    processing_fee: 2.9,
    min_amount: 0.50,
    max_amount: 10000,
    description: '',
  });

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchPaymentMethods = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_payment_methods')
        .select('*')
        .order('is_default', { ascending: false })
        .order('name', { ascending: true });

      if (error) throw error;

      setMethods(data || []);
    } catch (error: any) {
      console.error('Error fetching payment methods:', error);
      addError('Failed to load payment methods');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, addError]);

  useEffect(() => {
    if (isAdmin) {
      fetchPaymentMethods();
    }
  }, [isAdmin, fetchPaymentMethods]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleAddMethod = async () => {
    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('academy_payment_methods')
        .insert({
          ...formData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      addSuccess(`Payment method "${formData.name}" added successfully`);
      setShowAddDialog(false);
      resetForm();
      fetchPaymentMethods();

    } catch (error: any) {
      console.error('Error adding payment method:', error);
      addError(error.message || 'Failed to add payment method');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditMethod = async () => {
    if (!selectedMethod) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('academy_payment_methods')
        .update({
          ...formData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedMethod.id);

      if (error) throw error;

      addSuccess(`Payment method "${formData.name}" updated successfully`);
      setShowEditDialog(false);
      setSelectedMethod(null);
      resetForm();
      fetchPaymentMethods();

    } catch (error: any) {
      console.error('Error updating payment method:', error);
      addError(error.message || 'Failed to update payment method');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMethod = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payment method?')) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('academy_payment_methods')
        .delete()
        .eq('id', id);

      if (error) throw error;

      addSuccess('Payment method deleted successfully');
      fetchPaymentMethods();

    } catch (error: any) {
      console.error('Error deleting payment method:', error);
      addError(error.message || 'Failed to delete payment method');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleEnabled = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('academy_payment_methods')
        .update({
          is_enabled: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      addSuccess(`Payment method ${!currentStatus ? 'enabled' : 'disabled'} successfully`);
      fetchPaymentMethods();

    } catch (error: any) {
      console.error('Error toggling payment method:', error);
      addError(error.message || 'Failed to update payment method');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      // First, unset all defaults
      await supabase
        .from('academy_payment_methods')
        .update({ is_default: false })
        .neq('id', id);

      // Then set the selected one as default
      const { error } = await supabase
        .from('academy_payment_methods')
        .update({
          is_default: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      addSuccess('Default payment method updated successfully');
      fetchPaymentMethods();

    } catch (error: any) {
      console.error('Error setting default payment method:', error);
      addError(error.message || 'Failed to set default payment method');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      icon: 'CreditCard',
      provider: 'lemon_squeezy',
      is_enabled: true,
      is_default: false,
      is_test_mode: false,
      config: {
        environment: 'production',
      },
      supported_countries: ['US', 'GB'],
      supported_currencies: ['USD'],
      processing_fee: 2.9,
      min_amount: 0.50,
      max_amount: 10000,
      description: '',
    });
  };

  const openEditDialog = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setFormData({
      name: method.name,
      slug: method.slug,
      icon: method.icon,
      provider: method.provider,
      is_enabled: method.is_enabled,
      is_default: method.is_default,
      is_test_mode: method.is_test_mode,
      config: method.config || {},
      supported_countries: method.supported_countries || [],
      supported_currencies: method.supported_currencies || [],
      processing_fee: method.processing_fee || 0,
      min_amount: method.min_amount || 0,
      max_amount: method.max_amount || 10000,
      description: method.description || '',
    });
    setShowEditDialog(true);
  };

  // ============================================
  // FILTER
  // ============================================

  const filteredMethods = methods.filter(method => {
    const matchesSearch = method.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          method.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProvider = filterProvider === 'all' || method.provider === filterProvider;
    return matchesSearch && matchesProvider;
  });

  // ============================================
  // CHECK ADMIN ACCESS
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to manage payment methods.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminPaymentMethodsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Payment Methods</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage payment methods for your academy
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchPaymentMethods}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Button
                onClick={() => {
                  resetForm();
                  setShowAddDialog(true);
                }}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                Add Method
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search payment methods..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Select value={filterProvider} onValueChange={setFilterProvider}>
            <SelectTrigger className="h-10 w-[180px] rounded-xl border-border/60 bg-background/50">
              <SelectValue placeholder="All Providers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Providers</SelectItem>
              {PAYMENT_PROVIDERS.map((provider) => (
                <SelectItem key={provider.value} value={provider.value}>
                  {provider.icon} {provider.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredMethods.length}</span> of{' '}
            <span className="font-medium">{methods.length}</span> payment methods
          </p>
        </div>

        {/* Payment Methods Grid */}
        {filteredMethods.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMethods.map((method) => (
              <PaymentMethodCard
                key={method.id}
                method={method}
                onEdit={() => openEditDialog(method)}
                onDelete={() => handleDeleteMethod(method.id)}
                onToggleEnabled={() => handleToggleEnabled(method.id, method.is_enabled)}
                onSetDefault={() => handleSetDefault(method.id)}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            filterProvider={filterProvider}
            onClearFilters={() => {
              setSearchQuery('');
              setFilterProvider('all');
            }}
          />
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Plus className="h-5 w-5 text-primary" />
              Add Payment Method
            </DialogTitle>
            <DialogDescription>
              Configure a new payment method for your academy
            </DialogDescription>
          </DialogHeader>

          <PaymentMethodForm
            formData={formData}
            setFormData={setFormData}
            isSaving={isSaving}
            onSave={handleAddMethod}
            onCancel={() => {
              setShowAddDialog(false);
              resetForm();
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Edit className="h-5 w-5 text-primary" />
              Edit Payment Method
            </DialogTitle>
            <DialogDescription>
              Update payment method configuration
            </DialogDescription>
          </DialogHeader>

          <PaymentMethodForm
            formData={formData}
            setFormData={setFormData}
            isSaving={isSaving}
            onSave={handleEditMethod}
            onCancel={() => {
              setShowEditDialog(false);
              setSelectedMethod(null);
              resetForm();
            }}
            isEdit
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// PAYMENT METHOD CARD
// =============================================

function PaymentMethodCard({ method, onEdit, onDelete, onToggleEnabled, onSetDefault, formatCurrency, formatDate }: any) {
  const getIcon = (iconName: string) => {
    const icons: Record<string, any> = {
      CreditCard: CreditCard,
      Wallet: Wallet,
      Smartphone: Smartphone,
      Landmark: Landmark,
      Apple: Apple,
      DollarSign: DollarSign,
      Shield: Shield,
    };
    const Icon = icons[iconName] || CreditCard;
    return <Icon className="h-5 w-5" />;
  };

  const getProviderInfo = (provider: string) => {
    return PAYMENT_PROVIDERS.find(p => p.value === provider) || { label: provider, icon: '🔹' };
  };

  const providerInfo = getProviderInfo(method.provider);

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl transition-all group",
      method.is_default && "border-primary/30 shadow-lg shadow-primary/10",
      !method.is_enabled && "opacity-60"
    )}>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "h-12 w-12 rounded-xl flex items-center justify-center",
              method.is_enabled 
                ? "bg-primary/10 text-primary" 
                : "bg-muted/20 text-muted-foreground"
            )}>
              {getIcon(method.icon)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{method.name}</h3>
                {method.is_default && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                    Default
                  </Badge>
                )}
                {method.is_test_mode && (
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                    Test Mode
                  </Badge>
                )}
                <Badge className={cn(
                  "text-[10px]",
                  method.is_enabled 
                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                    : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                )}>
                  {method.is_enabled ? '✅ Active' : '❌ Inactive'}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                <span>{providerInfo.icon} {providerInfo.label}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{method.supported_currencies?.join(', ') || 'USD'}</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              {!method.is_default && (
                <DropdownMenuItem onClick={onSetDefault}>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Set as Default
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onToggleEnabled}>
                {method.is_enabled ? (
                  <XCircle className="h-4 w-4 mr-2" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                {method.is_enabled ? 'Disable' : 'Enable'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-rose-500">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {method.description && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
            {method.description}
          </p>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="p-2 bg-muted/20 rounded-xl">
            <p className="text-xs text-muted-foreground">Fee</p>
            <p className="font-medium text-sm">{method.processing_fee}%</p>
          </div>
          <div className="p-2 bg-muted/20 rounded-xl">
            <p className="text-xs text-muted-foreground">Min Amount</p>
            <p className="font-medium text-sm">{formatCurrency(method.min_amount)}</p>
          </div>
          <div className="p-2 bg-muted/20 rounded-xl">
            <p className="text-xs text-muted-foreground">Max Amount</p>
            <p className="font-medium text-sm">{formatCurrency(method.max_amount)}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>Updated: {formatDate(method.updated_at)}</span>
          <span>{method.supported_countries?.length || 0} countries</span>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// PAYMENT METHOD FORM
// =============================================

function PaymentMethodForm({ formData, setFormData, isSaving, onSave, onCancel, isEdit = false }: any) {
  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleConfigChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      config: {
        ...prev.config,
        [field]: value,
      },
    }));
  };

  return (
    <div className="space-y-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium">
            Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="name"
            placeholder="e.g., Credit Card"
            value={formData.name || ''}
            onChange={(e) => handleChange('name', e.target.value)}
            className="bg-background/50 border-border/40 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug" className="text-sm font-medium">
            Slug <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="slug"
            placeholder="e.g., credit-card"
            value={formData.slug || ''}
            onChange={(e) => handleChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
            className="bg-background/50 border-border/40 rounded-xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="provider" className="text-sm font-medium">
            Provider <span className="text-rose-500">*</span>
          </Label>
          <Select
            value={formData.provider || 'lemon_squeezy'}
            onValueChange={(value) => handleChange('provider', value)}
          >
            <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_PROVIDERS.map((provider) => (
                <SelectItem key={provider.value} value={provider.value}>
                  {provider.icon} {provider.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="icon" className="text-sm font-medium">
            Icon
          </Label>
          <Select
            value={formData.icon || 'CreditCard'}
            onValueChange={(value) => handleChange('icon', value)}
          >
            <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
              <SelectValue placeholder="Select icon" />
            </SelectTrigger>
            <SelectContent>
              {ICON_OPTIONS.map((icon) => (
                <SelectItem key={icon.value} value={icon.value}>
                  {icon.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-sm font-medium">
          Description
        </Label>
        <Input
          id="description"
          placeholder="e.g., Secure credit card payments"
          value={formData.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          className="bg-background/50 border-border/40 rounded-xl"
        />
      </div>

      <Separator className="border-border/40" />

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Status</Label>
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Switch
                checked={formData.is_enabled !== false}
                onCheckedChange={(checked) => handleChange('is_enabled', checked)}
              />
              <span>Enabled</span>
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Default</Label>
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Switch
                checked={formData.is_default || false}
                onCheckedChange={(checked) => handleChange('is_default', checked)}
              />
              <span>Set as default</span>
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Test Mode</Label>
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Switch
                checked={formData.is_test_mode || false}
                onCheckedChange={(checked) => handleChange('is_test_mode', checked)}
              />
              <span>Enable test mode</span>
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="environment" className="text-sm font-medium">
            Environment
          </Label>
          <Select
            value={formData.config?.environment || 'production'}
            onValueChange={(value) => handleConfigChange('environment', value)}
          >
            <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
              <SelectValue placeholder="Select environment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sandbox">Sandbox (Test)</SelectItem>
              <SelectItem value="production">Production (Live)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator className="border-border/40" />

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="processing_fee" className="text-sm font-medium">
            Processing Fee (%)
          </Label>
          <Input
            id="processing_fee"
            type="number"
            step="0.1"
            min="0"
            placeholder="2.9"
            value={formData.processing_fee || 0}
            onChange={(e) => handleChange('processing_fee', parseFloat(e.target.value) || 0)}
            className="bg-background/50 border-border/40 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="min_amount" className="text-sm font-medium">
            Min Amount
          </Label>
          <Input
            id="min_amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.50"
            value={formData.min_amount || 0}
            onChange={(e) => handleChange('min_amount', parseFloat(e.target.value) || 0)}
            className="bg-background/50 border-border/40 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_amount" className="text-sm font-medium">
            Max Amount
          </Label>
          <Input
            id="max_amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="10000"
            value={formData.max_amount || 0}
            onChange={(e) => handleChange('max_amount', parseFloat(e.target.value) || 0)}
            className="bg-background/50 border-border/40 rounded-xl"
          />
        </div>
      </div>

      <Separator className="border-border/40" />

      <div className="space-y-2">
        <Label className="text-sm font-medium">Supported Currencies</Label>
        <Select
          value={formData.supported_currencies?.[0] || 'USD'}
          onValueChange={(value) => handleChange('supported_currencies', [value])}
        >
          <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
            <SelectValue placeholder="Select currency" />
          </SelectTrigger>
          <SelectContent>
            {CURRENCY_OPTIONS.map((currency) => (
              <SelectItem key={currency} value={currency}>
                {currency}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Select the primary currency for this payment method</p>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Supported Countries</Label>
        <div className="flex flex-wrap gap-2">
          {COUNTRY_OPTIONS.slice(0, 12).map((country) => (
            <Badge
              key={country}
              variant={formData.supported_countries?.includes(country) ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => {
                const current = formData.supported_countries || [];
                if (current.includes(country)) {
                  handleChange('supported_countries', current.filter((c: string) => c !== country));
                } else {
                  handleChange('supported_countries', [...current, country]);
                }
              }}
            >
              {country}
            </Badge>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Click to toggle countries</p>
      </div>

      <Separator className="border-border/40" />

      <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground">
            <p className="font-medium text-amber-500">Configuration Notes</p>
            <p className="leading-relaxed mt-1">
              API keys and webhook secrets should be configured in your environment variables.
              This interface only manages the display and availability of payment methods.
            </p>
          </div>
        </div>
      </div>

      <DialogFooter className="gap-2 pt-4">
        <Button variant="outline" onClick={onCancel} className="rounded-xl">
          Cancel
        </Button>
        <Button
          onClick={onSave}
          disabled={isSaving || !formData.name || !formData.slug}
          className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEdit ? 'Update Method' : 'Add Method'}
            </>
          )}
        </Button>
      </DialogFooter>
    </div>
  );
}

// =============================================
// EMPTY STATE
// =============================================

function EmptyState({ searchQuery, filterProvider, onClearFilters }: any) {
  const hasFilters = searchQuery || filterProvider !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <CreditCard className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching payment methods' : 'No payment methods yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Add your first payment method to start accepting payments'}
          </p>
        </div>
        {hasFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        ) : (
          <Link href="#" onClick={() => {}}>
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Add Payment Method
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function AdminPaymentMethodsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mt-6">
          <Skeleton className="h-10 flex-1 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminPaymentMethodsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin payment methods page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminPaymentMethodsContent />
    </ErrorBoundary>
  );
}