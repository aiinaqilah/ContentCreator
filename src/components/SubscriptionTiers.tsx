import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Check, 
  Sparkles, 
  Zap, 
  Crown, 
  X, 
  ShieldCheck, 
  CreditCard, 
  Award, 
  Info, 
  Lock, 
  CheckCircle,
  TrendingUp,
  Coins
} from "lucide-react";

export type SubscriptionTierType = "free" | "pro" | "agency";

interface SubscriptionTiersProps {
  currentTier: SubscriptionTierType;
  onChangeTier: (tier: SubscriptionTierType) => void;
  filesCount: number;
  bookmarksCount: number;
}

export default function SubscriptionTiers({ 
  currentTier, 
  onChangeTier,
  filesCount,
  bookmarksCount
}: SubscriptionTiersProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [selectedCheckoutTier, setSelectedCheckoutTier] = useState<SubscriptionTierType | null>(null);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"review" | "success">("review");
  const [promoCode, setPromoCode] = useState("");
  const [promoStatus, setPromoStatus] = useState<"idle" | "applied" | "invalid">("idle");
  const [discountAmount, setDiscountAmount] = useState(0);

  // Define pricing & features configurations
  const tiersData = [
    {
      id: "free" as SubscriptionTierType,
      name: "Creator Free",
      description: "Everything you need to get started.",
      monthlyPrice: 0,
      annualPrice: 0,
      badge: "Starter Pack",
      colorClass: "border-slate-800 bg-slate-950 text-slate-400",
      icon: Zap,
      accentColor: "indigo",
      features: [
        { text: "Up to 5 uploaded files", checked: true },
        { text: "Basic AI features", checked: true },
        { text: "TikTok & Reels support", checked: true },
        { text: "AI confidence scores", checked: false },
        { text: "Team workspaces", checked: false },
        { text: "One-click script generation", checked: false },
        { text: "Custom voice clips", checked: false }
      ],
      limits: "Assets loaded: up to 5",
      filesMax: 5
    },
    {
      id: "pro" as SubscriptionTierType,
      name: "Pro Growth",
      description: "More power for growing creators.",
      monthlyPrice: 135,
      annualPrice: 108,
      badge: "Most Popular",
      colorClass: "border-indigo-500/50 bg-slate-900 text-slate-100 ring-2 ring-indigo-500/10",
      icon: Sparkles,
      accentColor: "indigo",
      features: [
        { text: "Up to 100 uploaded files", checked: true },
        { text: "Full AI model access", checked: true },
        { text: "All platform formats", checked: true },
        { text: "Priority AI processing", checked: true },
        { text: "One-click script generation", checked: true },
        { text: "Retention metrics", checked: false },
        { text: "Shared workspace logs", checked: false }
      ],
      limits: "Assets loaded: up to 100",
      filesMax: 100
    },
    {
      id: "agency" as SubscriptionTierType,
      name: "Elite Agency",
      description: "Full access for teams and agencies.",
      monthlyPrice: 418,
      annualPrice: 334,
      badge: "Scale Premium",
      colorClass: "border-amber-500/30 bg-gradient-to-b from-slate-900 to-amber-950/10 text-slate-100",
      icon: Crown,
      accentColor: "amber",
      features: [
        { text: "Unlimited file storage", checked: true },
        { text: "Advanced AI models", checked: true },
        { text: "Personalized script outlines", checked: true },
        { text: "Dedicated high-speed AI (no queue)", checked: true },
        { text: "Bulk script generation", checked: true },
        { text: "Unlimited brand folders", checked: true },
        { text: "Dedicated account manager", checked: true }
      ],
      limits: "Assets loaded: Unlimited",
      filesMax: Infinity
    }
  ];

  const pricingMultiplier = billingCycle === "annual" ? 12 : 1;

  // Handles starting checkout sequence
  const handleOpenCheckout = (tierId: SubscriptionTierType) => {
    if (tierId === currentTier) return; // Already on it
    setSelectedCheckoutTier(tierId);
    setCheckoutStep("review");
    setPromoCode("");
    setPromoStatus("idle");
    setDiscountAmount(0);
  };

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === "VIRAL20" || code === "CREATOR" || code === "AI") {
      setPromoStatus("applied");
      setDiscountAmount(20); // 20% mock discount
    } else {
      setPromoStatus("invalid");
      setDiscountAmount(0);
    }
  };

  const calculateFinalPrice = (price: number) => {
    const base = price * pricingMultiplier;
    if (promoStatus === "applied") {
      const discounted = Math.max(0, base - (base * discountAmount) / 100);
      return Math.round(discounted * 100) / 100;
    }
    return base;
  };

  const handleConfirmUpgrade = () => {
    if (!selectedCheckoutTier) return;
    setIsProcessingCheckout(true);
    
    // Simulate payment intent / registration delay
    setTimeout(() => {
      onChangeTier(selectedCheckoutTier);
      setIsProcessingCheckout(false);
      setCheckoutStep("success");
    }, 1400);
  };

  const checkoutTierObj = tiersData.find(t => t.id === selectedCheckoutTier);
  const sourcePrice = checkoutTierObj 
    ? (billingCycle === "annual" ? checkoutTierObj.annualPrice : checkoutTierObj.monthlyPrice)
    : 0;

  return (
    <div id="subscription-module-root" className="space-y-8">
      
      {/* SECTION BANNER AND TOGGLE */}
      <div className="bg-slate-900/60 border border-slate-850 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-full text-[10px] font-mono uppercase tracking-widest font-extrabold shadow-sm">
            <Coins className="w-3.5 h-3.5 animate-spin" /> Pricing & Plans
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-100 tracking-tight font-sans">
            Pick the plan that fits you
          </h2>
          <p className="text-xs md:text-sm text-slate-400 font-mono leading-relaxed">
            Upgrade to unlock more AI features, storage, and team tools.
          </p>
        </div>

        {/* BILLING TOGGLE */}
        <div className="bg-slate-950 border border-slate-800 p-1.5 rounded-2xl flex items-center gap-1 shrink-0 relative z-10 select-none shadow-inner">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`text-xs font-mono font-bold px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer ${
              billingCycle === "monthly"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Monthly
          </button>
          
          <button
            onClick={() => setBillingCycle("annual")}
            className={`text-xs font-mono font-bold px-4 py-2 rounded-xl transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              billingCycle === "annual"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Annual
            <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full font-sans uppercase font-extrabold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* THREE CARDS BENTO GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiersData.map(tier => {
          const isActivePlan = currentTier === tier.id;
          const displayPrice = billingCycle === "annual" ? tier.annualPrice : tier.monthlyPrice;
          const isOverLimitInFree = tier.id === "free" && filesCount > 5;

          return (
            <div
              key={tier.id}
              className={`border rounded-3xl p-6 flex flex-col justify-between relative transition-all duration-300 overflow-hidden shadow-lg ${
                isActivePlan 
                  ? "border-indigo-500 bg-slate-900 ring-4 ring-indigo-500/10"
                  : "border-slate-800/80 bg-slate-950 hover:border-slate-700/80 hover:bg-slate-900/40"
              }`}
            >
              {/* Highlight ribbon or active tag */}
              {isActivePlan && (
                <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[9px] font-mono font-bold tracking-widest px-4 py-1.5 rounded-bl-2xl uppercase flex items-center gap-1 shadow-sm">
                  <CheckCircle className="w-3.5 h-3.5" /> Active Plan
                </div>
              )}
              
              {!isActivePlan && tier.badge && (
                <div className="absolute top-3 right-3 bg-slate-900 border border-slate-800 text-slate-400 text-[9px] font-mono font-bold tracking-wider px-2.5 py-1 rounded-full uppercase">
                  {tier.badge}
                </div>
              )}

              <div>
                {/* Header info */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm ${
                    isActivePlan 
                      ? "bg-indigo-950 border-indigo-500/30 text-indigo-400" 
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}>
                    <tier.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-100 font-sans uppercase tracking-tight">{tier.name}</h3>
                    <p className="text-[10px] text-slate-500 font-mono tracking-wider italic">{tier.limits}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-mono mb-6">
                  {tier.description}
                </p>

                {/* Pricing info */}
                <div className="border-t border-slate-900 pt-4 pb-6">
                  {displayPrice === 0 ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tracking-tight text-slate-100">RM 0</span>
                      <span className="text-[10px] text-slate-500 font-mono">/ forever</span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold tracking-tight text-slate-100">RM {displayPrice}</span>
                        <span className="text-xs text-slate-500 font-mono">
                          / month
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Billed {billingCycle === "annual" ? `RM ${displayPrice * 12}/year` : "monthly"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Features Checkbox list */}
                <div className="space-y-3 mb-6">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-extrabold">What's Included:</p>
                  {tier.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <div className={`p-0.5 rounded-full shrink-0 mt-0.5 ${
                        feat.checked 
                          ? "bg-slate-900 text-indigo-400" 
                          : "bg-transparent text-slate-800"
                      }`}>
                        {feat.checked ? (
                          <Check className="w-3.5 h-3.5 font-bold" />
                        ) : (
                          <Lock className="w-3 h-3 text-slate-800 shrink-0" />
                        )}
                      </div>
                      <span className={`text-xs font-mono leading-relaxed ${
                        feat.checked ? "text-slate-300" : "text-slate-600 line-through decoration-slate-850"
                      }`}>
                        {feat.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-900 mt-auto">
                {isActivePlan ? (
                  <div className="w-full bg-slate-900 border border-slate-800 text-slate-400 py-3 rounded-2xl text-xs font-mono font-bold text-center flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> Currently Active
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(tier.id)}
                    className={`w-full py-3 rounded-2xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer ${
                      tier.id === "free"
                        ? "bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 active:scale-95"
                    }`}
                  >
                    Select Plan {tier.id === "pro" && "🌟"}
                  </button>
                )}

                {/* Status indicator context (e.g. storage items) */}
                {tier.id === "free" && (
                  <div className="mt-3 flex items-center justify-between text-[10px] font-mono px-1">
                    <span className="text-slate-500">Asset Usage:</span>
                    <span className={`font-semibold ${isOverLimitInFree ? "text-amber-400" : "text-slate-400"}`}>
                      {filesCount}/5 uploads
                    </span>
                  </div>
                )}
                
                {tier.id === "pro" && (
                  <div className="mt-3 flex items-center justify-between text-[10px] font-mono px-1">
                    <span className="text-slate-500">Asset Capacity:</span>
                    <span className="text-slate-400 font-semibold">
                      {Math.min(filesCount, 100)}/100 slots used
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CORE BILLING INTERACTIVE FAQ MODULE (Bento styled) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/20 pt-4">
        
        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wide">
              No Real Charges
            </h4>
          </div>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            This is a demo — no real charges will be made. Feel free to try any plan.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Info className="w-4 h-4 text-indigo-400" />
            <h4 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wide">
              Want 20% Off Pro Growth?
            </h4>
          </div>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Use code <span className="text-indigo-400 font-bold bg-indigo-950 border border-indigo-900 px-1 py-0.5 rounded font-mono">VIRAL20</span> or <span className="text-indigo-400 font-bold bg-indigo-950 border border-indigo-900 px-1 py-0.5 rounded font-mono">CREATOR</span> at checkout for 20% off.
          </p>
        </div>

      </div>


      {/* BILLING / CHECKOUT MODAL DETAILED SIMULATION (AnimatePresence Overlay) */}
      <AnimatePresence>
        {selectedCheckoutTier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6"
            >
              
              {/* Top Row / Close Button */}
              <div className="flex items-center justify-between border-b border-slate-850 pb-4">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">
                    Checkout (Demo)
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedCheckoutTier(null)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-850 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {checkoutStep === "review" ? (
                <div className="space-y-6">
                  
                  {/* Order summary info */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-extrabold">Plan:</p>
                        <p className="text-sm font-bold text-slate-200 mt-0.5">
                          {checkoutTierObj?.name} Subscription Plan ({billingCycle})
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Price:</p>
                        <p className="text-sm font-extrabold text-slate-300 font-mono mt-0.5">
                          {sourcePrice === 0 ? "RM 0.00" : `RM ${sourcePrice}/${billingCycle === "annual" ? "yr" : "mo"}`}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-900/60 pt-3 flex justify-between text-xs font-mono text-slate-400">
                      <span>Billing:</span>
                      <span className="font-semibold text-slate-300 uppercase">{billingCycle}</span>
                    </div>

                    <div className="flex justify-between text-xs font-mono text-slate-400">
                      <span>Subtotal:</span>
                      <span className="text-slate-300">RM {sourcePrice * pricingMultiplier}.00</span>
                    </div>

                    {promoStatus === "applied" && (
                      <div className="flex justify-between text-xs font-mono text-emerald-400 font-semibold bg-emerald-950/20 border border-emerald-900/25 p-2 rounded-xl">
                        <span>Discount Coupon ({discountAmount}%):</span>
                        <span>-RM {Math.round((sourcePrice * pricingMultiplier * discountAmount) / 100 * 100) / 100}</span>
                      </div>
                    )}
                  </div>

                  {/* PROMO CONSOLE */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-extrabold">
                      Promo Code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. VIRAL20"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-805 rounded-xl px-4 py-2.5 text-xs text-slate-250 font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold px-4 rounded-xl cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>

                    {promoStatus === "applied" && (
                      <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Promotion applied successfully! (20% off)
                      </p>
                    )}
                    {promoStatus === "invalid" && (
                      <p className="text-[10px] text-red-400 font-mono">
                        Invalid coupon code. Try 'VIRAL20'
                      </p>
                    )}
                  </div>

                  {/* FORM CREDITS */}
                  <div className="space-y-3 bg-slate-950/40 p-4 border border-slate-850 rounded-2xl">
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-extrabold">Account Details:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500">Account</span>
                        <p className="text-slate-300 truncate font-semibold mt-0.5">Creator Workspace Client</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500">Card</span>
                        <p className="text-slate-300 font-semibold mt-0.5">•••• •••• •••• 2026</p>
                      </div>
                    </div>
                  </div>

                  {/* TOTAL AND SUBMIT KEYBOARD */}
                  <div className="border-t border-slate-850 pt-5 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">
                        Total:
                      </span>
                      <span className="text-2xl font-black font-mono text-white">
                        RM {selectedCheckoutTier ? calculateFinalPrice(sourcePrice) : "0.00"}
                      </span>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCheckoutTier(null)}
                        className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold py-3.5 rounded-2xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmUpgrade}
                        disabled={isProcessingCheckout}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-mono font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isProcessingCheckout ? (
                          <>
                            <span className="w-4 h-4 border-2 border-slate-200 border-t-transparent rounded-full animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            Confirm Plan
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-6 space-y-5">
                  <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle className="w-10 h-10 animate-bounce" />
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-base font-extrabold text-slate-100 uppercase tracking-wider font-mono">
                      You're all set!
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto font-mono leading-relaxed">
                      You're now on the <strong className="text-slate-100 uppercase">{checkoutTierObj?.name}</strong> plan. Your limits have been updated.
                    </p>
                  </div>

                  <div className="border border-slate-800 bg-slate-950 p-4 rounded-2xl max-w-xs mx-auto text-left font-mono text-xs text-slate-400 space-y-1.5">
                    <div className="flex justify-between">
                      <span>Receipt ID:</span>
                      <span className="text-slate-300">#CS-{Math.floor(Math.random() * 89999 + 10000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-emerald-400 font-bold">DEMO</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Period:</span>
                      <span className="text-slate-300">2026 - 2027</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCheckoutTier(null)}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold py-3 px-4 rounded-xl cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
