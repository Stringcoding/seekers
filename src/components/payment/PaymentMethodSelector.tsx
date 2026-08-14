'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CreditCard,
  Wallet,
  Smartphone,
  Building,
  Landmark,
  Apple,
  Smartphone as SmartphoneIcon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Edit,
  Shield,
  Lock,
  AlertCircle,
  Sparkles,
  Crown,
  Loader2,
  X,
  Check,
  Banknote,
  Coffee,
  Gift,
  Bitcoin,
  Circle,
  CircleCheck,
  Zap,
  Star,
  MoreVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay' | 'google_pay' | 'bank_transfer' | 'crypto';
  provider: 'lemon_squeezy' | 'stripe' | 'paypal';
  is_default: boolean;
  is_saved: boolean;
  // Card details
  last4?: string;
  brand?: 'visa' | 'mastercard' | 'amex' | 'discover' | 'jcb';
  expiry_month?: number;
  expiry_year?: number;
  // PayPal
  email?: string;
  // Bank transfer
  bank_name?: string;
  account_last4?: string;
  // Crypto
  wallet_address?: string;
  // Metadata
  created_at: string;
  updated_at: string;
  is_expired?: boolean;
}

export interface PaymentMethodOption {
  id: string;
  name: string;
  icon: any;
  description: string;
  provider: 'lemon_squeezy' | 'stripe' | 'paypal';
  is_available: boolean;
  is_default: boolean;
  badge?: string;
  color: string;
}

// =============================================
// CONSTANTS
// =============================================

const CARD_BRANDS = {
  visa: { label: 'Visa', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  mastercard: { label: 'Mastercard', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
  amex: { label: 'American Express', color: 'bg-blue-600/10 text-blue-600 border-blue-600/20' },
  discover: { label: 'Discover', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  jcb: { label: 'JCB', color: 'bg-green-500/10 text-green-500 border-green-500/20' },
};

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'card',
    name: 'Credit / Debit Card',
    icon: CreditCard,
    description: 'Pay with Visa, Mastercard, Amex, or Discover',
    provider: 'lemon_squeezy',
    is_available: true,
    is_default: true,
    color: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    icon: Wallet,
    description: 'Pay with your PayPal account',
    provider: 'lemon_squeezy',
    is_available: true,
    is_default: false,
    badge: 'Popular',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  {
    id: 'apple_pay',
    name: 'Apple Pay',
    icon: Apple,
    description: 'Pay with Apple Pay on supported devices',
    provider: 'lemon_squeezy',
    is_available: true,
    is_default: false,
    color: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  },
  {
    id: 'google_pay',
    name: 'Google Pay',
    icon: SmartphoneIcon,
    description: 'Pay with Google Pay on supported devices',
    provider: 'lemon_squeezy',
    is_available: true,
    is_default: false,
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  {
    id: 'bank_transfer',
    name: 'Bank Transfer',
    icon: Landmark,
    description: 'Direct bank transfer (manual processing)',
    provider: 'lemon_squeezy',
    is_available: false,
    is_default: false,
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  {
    id: 'crypto',
    name: 'Cryptocurrency',
    icon: Bitcoin,
    description: 'Pay with Bitcoin, Ethereum, and more',
    provider: 'lemon_squeezy',
    is_available: false,
    is_default: false,
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
];

// =============================================
// CARD INPUT FORMATTING
// =============================================

const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(' ') : cleaned;
};

const formatExpiry = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
  }
  return cleaned;
};

const formatCVC = (value: string): string => {
  return value.replace(/\D/g, '').slice(0, 4);
};

// =============================================
// MAIN COMPONENT
// =============================================

interface PaymentMethodSelectorProps {
  selectedMethod?: string;
  onSelect?: (methodId: string) => void;
  onAddCard?: (cardData: any) => void;
  onRemoveCard?: (cardId: string) => void;
  onSetDefault?: (cardId: string) => void;
  savedMethods?: PaymentMethod[];
  amount?: number;
  currency?: string;
  className?: string;
  showSaveCard?: boolean;
  isLoading?: boolean;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelect,
  onAddCard,
  onRemoveCard,
  onSetDefault,
  savedMethods = [],
  amount,
  currency = 'USD',
  className,
  showSaveCard = true,
  isLoading = false,
}: PaymentMethodSelectorProps) {
  const { addError, addSuccess } = useToast();
  
  // Use the selectedMethod prop directly for the selected ID
  // This avoids the need for an effect
  const [selectedId, setSelectedId] = useState<string>(selectedMethod || 'card');
  const [showAddCard, setShowAddCard] = useState(false);
  const [showSavedMethods, setShowSavedMethods] = useState(true);
  const [showAllMethods, setShowAllMethods] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');
  const [cardName, setCardName] = useState('');
  const [saveCard, setSaveCard] = useState(true);

  // Instead of using an effect, update the local state when the prop changes
  // using the state setter's function form to avoid unnecessary re-renders
  const handleSelect = useCallback((methodId: string) => {
    setSelectedId(methodId);
    if (onSelect) onSelect(methodId);
  }, [onSelect]);

  // Handle external prop changes without an effect
  // Use useMemo to derive the selected ID from props
  const currentSelectedId = selectedMethod !== undefined ? selectedMethod : selectedId;

  const handleAddCard = async () => {
    // Validate card
    const cleanedNumber = cardNumber.replace(/\s/g, '');
    if (cleanedNumber.length < 16) {
      addError('Please enter a valid card number');
      return;
    }
    if (cardExpiry.length < 5) {
      addError('Please enter a valid expiry date');
      return;
    }
    if (cardCVC.length < 3) {
      addError('Please enter a valid CVC');
      return;
    }
    if (!cardName.trim()) {
      addError('Please enter the name on card');
      return;
    }

    setIsProcessing(true);
    try {
      // Process card addition
      const cardData = {
        number: cleanedNumber,
        expiry: cardExpiry,
        cvc: cardCVC,
        name: cardName,
        save: saveCard,
      };

      if (onAddCard) {
        await onAddCard(cardData);
      }

      addSuccess('Card added successfully!');
      setShowAddCard(false);
      resetCardForm();

    } catch (error: any) {
      addError(error.message || 'Failed to add card');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetCardForm = () => {
    setCardNumber('');
    setCardExpiry('');
    setCardCVC('');
    setCardName('');
    setSaveCard(true);
  };

  const handleRemoveCard = async (cardId: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      if (onRemoveCard) {
        await onRemoveCard(cardId);
        addSuccess('Payment method removed');
      }
    }
  };

  const handleSetDefault = async (cardId: string) => {
    if (onSetDefault) {
      await onSetDefault(cardId);
      addSuccess('Default payment method updated');
    }
  };

  const getCardBrand = (last4: string): string => {
    // Simple detection based on first digit
    const first = last4.charAt(0);
    if (first === '4') return 'visa';
    if (first === '5') return 'mastercard';
    if (first === '3') return 'amex';
    if (first === '6') return 'discover';
    return 'visa';
  };

  const getCardBrandColor = (brand: string) => {
    return CARD_BRANDS[brand as keyof typeof CARD_BRANDS]?.color || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  const getCardBrandLabel = (brand: string) => {
    return CARD_BRANDS[brand as keyof typeof CARD_BRANDS]?.label || brand;
  };

  const getBrandIcon = (brand: string) => {
    const icons: Record<string, any> = {
      visa: CreditCard,
      mastercard: CreditCard,
      amex: CreditCard,
      discover: CreditCard,
      jcb: CreditCard,
    };
    return icons[brand] || CreditCard;
  };

  const renderSavedCard = useCallback((method: PaymentMethod) => {
    const brand = method.brand || getCardBrand(method.last4 || '****');
    const BrandIcon = getBrandIcon(brand);
    const isSelected = currentSelectedId === method.id;

    return (
      <div
        key={method.id}
        className={cn(
          "relative p-4 rounded-xl border-2 transition-all cursor-pointer group",
          isSelected
            ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
            : "border-border/40 hover:border-primary/30 hover:bg-muted/10",
          method.is_expired && "opacity-60 border-rose-500/30"
        )}
        onClick={() => handleSelect(method.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "h-10 w-14 rounded-lg flex items-center justify-center border",
              getCardBrandColor(brand)
            )}>
              <BrandIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {getCardBrandLabel(brand)} •••• {method.last4}
                </span>
                {method.is_default && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                    Default
                  </Badge>
                )}
                {method.is_expired && (
                  <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[10px]">
                    Expired
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Expires {String(method.expiry_month).padStart(2, '0')}/{method.expiry_year}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {isSelected && (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {!method.is_default && (
                  <DropdownMenuItem onClick={() => handleSetDefault(method.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Set as Default
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => handleRemoveCard(method.id)} className="text-rose-500">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }, [currentSelectedId, handleSelect, handleSetDefault, handleRemoveCard]);

  const availableMethods = useMemo(() => PAYMENT_METHODS.filter(m => m.is_available), []);
  const showMoreMethods = availableMethods.length > 3;
  const savedCards = savedMethods.filter(m => m.type === 'card');

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold text-sm">Payment Method</h3>
        </div>
        {showSaveCard && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAddCard(!showAddCard)}
            className="gap-2 rounded-xl"
            disabled={isLoading}
          >
            <Plus className="h-4 w-4" />
            Add Card
          </Button>
        )}
      </div>

      {/* Add Card Form */}
      {showAddCard && (
        <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Add New Card</h4>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAddCard(false)}
                className="h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="card_number" className="text-xs font-medium">Card Number</Label>
                <Input
                  id="card_number"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm"
                  maxLength={19}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="card_expiry" className="text-xs font-medium">Expiry</Label>
                  <Input
                    id="card_expiry"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm"
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label htmlFor="card_cvc" className="text-xs font-medium">CVC</Label>
                  <Input
                    id="card_cvc"
                    placeholder="123"
                    type="password"
                    value={cardCVC}
                    onChange={(e) => setCardCVC(formatCVC(e.target.value))}
                    className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm"
                    maxLength={4}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="card_name" className="text-xs font-medium">Name on Card</Label>
                <Input
                  id="card_name"
                  placeholder="John Doe"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="save_card"
                  checked={saveCard}
                  onChange={(e) => setSaveCard(e.target.checked)}
                  className="rounded border-border/60 text-primary focus:ring-primary/20"
                />
                <Label htmlFor="save_card" className="text-xs font-medium cursor-pointer">
                  Save this card for future payments
                </Label>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddCard(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddCard}
                disabled={isProcessing}
                className="flex-1 rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add Card
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Saved Cards */}
      {savedCards.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground font-medium">
              Saved Cards ({savedCards.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSavedMethods(!showSavedMethods)}
              className="h-6 px-2 text-xs"
            >
              {showSavedMethods ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </Button>
          </div>
          {showSavedMethods && (
            <div className="space-y-2">
              {savedCards.map(renderSavedCard)}
            </div>
          )}
        </div>
      )}

      {/* Other Payment Methods */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground font-medium">
          Other Payment Methods
        </p>
        <div className="space-y-2">
          {(showAllMethods ? availableMethods : availableMethods.slice(0, 3)).map((method) => {
            const isSelected = currentSelectedId === method.id;
            const Icon = method.icon;

            return (
              <div
                key={method.id}
                className={cn(
                  "relative p-3 rounded-xl border-2 transition-all cursor-pointer",
                  isSelected
                    ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                    : "border-border/40 hover:border-primary/30 hover:bg-muted/10"
                )}
                onClick={() => handleSelect(method.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-9 w-9 rounded-lg flex items-center justify-center",
                      method.color
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{method.name}</span>
                        {method.badge && (
                          <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[8px] px-1.5">
                            {method.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{method.description}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  )}
                </div>
              </div>
            );
          })}

          {showMoreMethods && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllMethods(!showAllMethods)}
              className="w-full text-xs text-muted-foreground hover:text-foreground"
            >
              {showAllMethods ? 'Show less' : `Show ${availableMethods.length - 3} more methods`}
              {showAllMethods ? (
                <ChevronUp className="h-3 w-3 ml-1" />
              ) : (
                <ChevronDown className="h-3 w-3 ml-1" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Secure Payment Badge */}
      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/30">
        <div className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" />
          <span>Secure payment</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5" />
          <span>256-bit encryption</span>
        </div>
        {amount && (
          <div className="flex items-center gap-1.5 text-amber-500">
            <Banknote className="h-3.5 w-3.5" />
            <span className="font-medium">{formatCurrency(amount, currency)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// =============================================
// EXPORT
// =============================================

export default PaymentMethodSelector;