<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import {
    PhX,
    PhCheckCircle,
    PhShoppingBagOpen,
    PhFilePdf,
    PhGraduationCap,
    PhTrash,
    PhUserCircle,
    PhShieldCheck,
    PhEnvelopeSimple,
    PhLockKey,
} from '@phosphor-icons/vue';
import { usePage } from '@inertiajs/vue3';
import { useCart } from '../composables/useCart';
import { useTranslations } from '../composables/useTranslations';

const {
    items,
    isCartOpen,
    totalCount,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
    closeCart,
} = useCart();
const { t, locale } = useTranslations();
const page = usePage();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

// Paying needs an account: send visitors to sign up, then back to this cart.
const goToAccount = (mode = '') => {
    window.location.href = '/checkout/account' + (mode ? `?mode=${mode}` : '');
};

// Logged-in students: fill the form for them so the order lands in their dashboard.
const account = computed(() => page.props.auth?.user || null);

const customerName = ref('');
const customerEmail = ref('');
watch(
    account,
    (u) => {
        if (!u) return;
        if (!customerName.value) customerName.value = u.name || '';
        customerEmail.value = u.email || customerEmail.value;
    },
    { immediate: true },
);
const isProcessing = ref(false);
const orderSuccess = ref(null);
const activeTab = ref('paypal'); // paypal or stripe
const pendingPayPal = ref(null);
const paypalSdkLoaded = ref(false);

// Discount code: checked on the server, re-checked whenever the basket changes
const couponInput = ref('');
const appliedCoupon = ref(null);
const couponError = ref('');
const couponBusy = ref(false);
const payable = computed(() =>
    appliedCoupon.value ? appliedCoupon.value.total : totalPrice.value,
);

const applyCoupon = async (code = couponInput.value) => {
    couponError.value = '';
    if (!String(code).trim()) return;
    couponBusy.value = true;
    try {
        const res = await fetch('/api/coupons/check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                code: String(code).trim(),
                items: items.value,
            }),
        });
        const data = await res.json();
        if (res.ok && data.valid) {
            appliedCoupon.value = data;
            couponInput.value = data.code;
        } else {
            appliedCoupon.value = null;
            couponError.value = data.message || 'This code is not valid.';
        }
    } catch {
        couponError.value = 'Could not check the code. Please try again.';
    } finally {
        couponBusy.value = false;
    }
};

const removeCoupon = () => {
    appliedCoupon.value = null;
    couponInput.value = '';
    couponError.value = '';
};

watch(
    items,
    () => {
        if (appliedCoupon.value && items.value.length)
            applyCoupon(appliedCoupon.value.code);
        if (!items.value.length) removeCoupon();
    },
    { deep: true },
);

// PayPal is a heavy script, so it loads only when a signed-in student opens the cart
let paypalLoading = false;
const loadPayPalSdk = () => {
    if (typeof window === 'undefined') return;
    if (window.paypal) {
        paypalSdkLoaded.value = true;
        renderPayPalButton();
        return;
    }

    if (paypalLoading) return;
    paypalLoading = true;
    const clientId =
        page.props.siteSettings?.paypal_client_id ||
        'BAAIdjeEuNVKDdn-GNPX7yW10xbnIVXA0MMD8pg6L4q9BmbyvHRP93xg-jxTOSP80WdOH2XDuPQuG9to4g';
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=GBP`;
    script.async = true;
    script.onload = () => {
        paypalSdkLoaded.value = true;
        renderPayPalButton();
    };
    script.onerror = () => {
        paypalLoading = false;
        console.warn(
            'PayPal SDK could not be loaded directly, using direct API fallback.',
        );
    };
    document.head.appendChild(script);
};

const renderPayPalButton = () => {
    if (typeof window === 'undefined' || !window.paypal) return;

    const container = document.getElementById('paypal-button-container');
    if (!container) return;
    container.innerHTML = '';

    try {
        window.paypal
            .Buttons({
                style: {
                    layout: 'vertical',
                    color: 'gold',
                    shape: 'pill',
                    label: 'paypal',
                },
                createOrder: async () => {
                    if (
                        !customerName.value.trim() ||
                        !customerEmail.value.trim()
                    ) {
                        alert(
                            'Please enter your name and email before proceeding.',
                        );
                        throw new Error('Name and email required');
                    }

                    const res = await fetch('/api/checkout/paypal/create', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN':
                                document
                                    .querySelector('meta[name="csrf-token"]')
                                    ?.getAttribute('content') || '',
                        },
                        body: JSON.stringify({
                            items: items.value,
                            customer_name: customerName.value,
                            customer_email: customerEmail.value,
                            coupon_code: appliedCoupon.value?.code || null,
                        }),
                    });
                    const data = await res.json();
                    if (res.status === 401) {
                        goToAccount();
                        throw new Error('Account required');
                    }
                    if (data.success && data.paypal_order_id) {
                        pendingPayPal.value = data;
                        return data.paypal_order_id;
                    }
                    alert(
                        data.message ||
                            'Could not start the PayPal payment. Please try again.',
                    );
                    throw new Error('Failed to create PayPal order');
                },
                onApprove: async (data) => {
                    isProcessing.value = true;
                    try {
                        const captureRes = await fetch(
                            '/api/checkout/paypal/capture',
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'X-CSRF-TOKEN':
                                        document
                                            .querySelector(
                                                'meta[name="csrf-token"]',
                                            )
                                            ?.getAttribute('content') || '',
                                },
                                body: JSON.stringify({
                                    order_number:
                                        pendingPayPal.value?.order_number ||
                                        data.orderID,
                                    paypal_order_id: data.orderID,
                                }),
                            },
                        );
                        const captureData = await captureRes.json();
                        if (!captureRes.ok || !captureData.success) {
                            alert(
                                captureData.message ||
                                    'PayPal could not confirm the payment. You have not been charged.',
                            );
                            return;
                        }
                        orderSuccess.value =
                            captureData.order || pendingPayPal.value;
                        pendingPayPal.value = null;
                        clearCart();
                    } catch (err) {
                        // Network problem: keep the basket so the student can contact us with the order number
                        console.error('Capture error', err);
                        alert(
                            'We could not confirm your payment. Please contact us with your order number before trying again.',
                        );
                    } finally {
                        isProcessing.value = false;
                    }
                },
                onError: (err) => {
                    console.error('PayPal button error', err);
                },
            })
            .render('#paypal-button-container');
    } catch (e) {
        console.error('PayPal button render error', e);
    }
};

watch([isCartOpen, activeTab, account], ([open, tab, acct]) => {
    if (open && tab === 'paypal' && acct) {
        setTimeout(() => {
            loadPayPalSdk();
        }, 200);
    }
});

onMounted(() => {
    if (typeof window !== 'undefined' && account.value && isCartOpen.value) {
        loadPayPalSdk();
    }
});

const startPayPalCheckoutDirect = async () => {
    if (!customerName.value.trim() || !customerEmail.value.trim()) {
        alert('Please enter your full name and email first.');
        return;
    }
    isProcessing.value = true;
    try {
        const res = await fetch('/api/checkout/paypal/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                items: items.value,
                customer_name: customerName.value,
                customer_email: customerEmail.value,
                coupon_code: appliedCoupon.value?.code || null,
            }),
        });
        const data = await res.json();
        if (res.status === 401) {
            goToAccount();
            return;
        }
        if (data.success) {
            pendingPayPal.value = data;
            if (data.approval_url) {
                window.open(data.approval_url, '_blank');
            }
        } else {
            alert(data.message || 'Could not start the PayPal payment.');
        }
    } catch (err) {
        console.error(err);
        alert('Could not initialize PayPal order. Please check your network.');
    } finally {
        isProcessing.value = false;
    }
};

const confirmPendingPayPal = async () => {
    if (!pendingPayPal.value) return;
    isProcessing.value = true;
    try {
        const res = await fetch('/api/checkout/paypal/capture', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                order_number: pendingPayPal.value.order_number,
                paypal_order_id: pendingPayPal.value.paypal_order_id,
            }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            alert(
                data.message ||
                    'PayPal could not confirm the payment. You have not been charged.',
            );
            return;
        }
        orderSuccess.value = data.order || pendingPayPal.value;
        pendingPayPal.value = null;
        clearCart();
    } catch (err) {
        console.error(err);
        alert(
            'We could not confirm your payment. Please contact us with your order number before trying again.',
        );
    } finally {
        isProcessing.value = false;
    }
};

const checkoutStripe = async () => {
    if (!customerName.value.trim() || !customerEmail.value.trim()) {
        alert('Please enter your name and email to proceed with checkout.');
        return;
    }
    isProcessing.value = true;
    try {
        const res = await fetch('/api/checkout/stripe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                items: items.value,
                customer_name: customerName.value,
                customer_email: customerEmail.value,
                coupon_code: appliedCoupon.value?.code || null,
            }),
        });
        const data = await res.json();
        if (res.status === 401) {
            goToAccount();
            return;
        }
        if (data.success) {
            orderSuccess.value = data.order;
            clearCart();
        } else {
            alert(data.message || 'Payment error. Please try again.');
        }
    } catch (err) {
        console.error(err);
        alert('Payment error. Please try again.');
    } finally {
        isProcessing.value = false;
    }
};
</script>

<template>
    <div v-if="isCartOpen" class="cart-backdrop" @click.self="closeCart">
        <div class="cart-drawer">
            <!-- Drawer Header -->
            <div class="cart-header">
                <span class="ch-bubble b1" aria-hidden="true"></span>
                <span class="ch-bubble b2" aria-hidden="true"></span>
                <span class="ch-bubble b3" aria-hidden="true"></span>
                <div class="cart-title">
                    <span class="cart-title-icon"
                        ><PhShoppingBagOpen weight="fill"
                    /></span>
                    <div>
                        <h3>{{ L('My Cart', 'Mój Koszyk') }}</h3>
                        <small>{{
                            totalCount === 1
                                ? L('1 item', '1 produkt')
                                : L(
                                      totalCount + ' items',
                                      totalCount + ' produktów',
                                  )
                        }}</small>
                    </div>
                </div>
                <button
                    class="cart-close-btn"
                    type="button"
                    :aria-label="L('Close cart', 'Zamknij koszyk')"
                    @click="closeCart"
                >
                    <PhX weight="bold" />
                </button>
            </div>

            <!-- Success Confirmation View -->
            <div v-if="orderSuccess" class="cart-success-view">
                <span class="ch-bubble sb1" aria-hidden="true"></span>
                <span class="ch-bubble sb2" aria-hidden="true"></span>
                <div class="success-confetti">
                    <PhCheckCircle weight="fill" />
                </div>
                <h3>Payment Successful!</h3>
                <p>
                    Thank you, <strong>{{ orderSuccess.customer_name }}</strong
                    >! Your lesson package order
                    <strong>{{ orderSuccess.order_number }}</strong> has been
                    confirmed.
                </p>
                <div class="order-summary-box">
                    <div>
                        <span>Total Paid:</span>
                        <strong
                            >£{{
                                Number(orderSuccess.total).toFixed(2)
                            }}
                            GBP</strong
                        >
                    </div>
                    <div>
                        <span>Payment Gateway:</span>
                        <strong class="text-pink-600 uppercase">{{
                            orderSuccess.payment_method
                        }}</strong>
                    </div>
                    <div>
                        <span>Confirmation sent to:</span>
                        <span>{{ orderSuccess.customer_email }}</span>
                    </div>
                </div>
                <p class="mt-2 text-xs text-gray-500">
                    English Mama has sent your onboarding materials & zoom links
                    to your email.
                </p>
                <a v-if="!account" href="/register" class="cart-account-after"
                    >{{
                        L(
                            'Create a free account with this email to see your order and receipt in your dashboard',
                            'Załóż darmowe konto z tym e-mailem, aby zobaczyć zamówienie i potwierdzenie w panelu',
                        )
                    }}
                    →</a
                >
                <button
                    class="button button-primary mt-4 w-full"
                    type="button"
                    @click="
                        orderSuccess = null;
                        closeCart();
                    "
                >
                    Done / Close Cart
                </button>
            </div>

            <!-- Cart Items List -->
            <template v-else>
                <div v-if="items.length === 0" class="cart-empty-state">
                    <div class="empty-art" aria-hidden="true">
                        <span class="ch-bubble eb1"></span>
                        <span class="ch-bubble eb2"></span>
                        <span class="empty-emoji"
                            ><PhShoppingBagOpen weight="fill"
                        /></span>
                    </div>
                    <h4>
                        {{
                            L(
                                'Your cart is feeling lonely',
                                'Twój koszyk jest pusty',
                            )
                        }}
                    </h4>
                    <p>
                        {{
                            L(
                                'Add a lesson package or a worksheet and it will appear here.',
                                'Dodaj pakiet lekcji lub materiał, a pojawi się tutaj.',
                            )
                        }}
                    </p>
                    <a href="/shop" class="cart-browse" @click="closeCart"
                        >{{ L('Browse Packages', 'Zobacz Pakiety') }} →</a
                    >
                </div>

                <div v-else class="cart-items-scroll">
                    <div class="cart-trust">
                        <span
                            ><PhShieldCheck weight="fill" />{{
                                L(
                                    'Secure PayPal Payment',
                                    'Bezpieczna płatność PayPal',
                                )
                            }}</span
                        >
                        <span
                            ><PhEnvelopeSimple weight="fill" />{{
                                L('Receipt By Email', 'Potwierdzenie e-mailem')
                            }}</span
                        >
                    </div>
                    <div
                        v-for="(item, idx) in items"
                        :key="item.id"
                        class="cart-item-row"
                        :class="idx % 2 ? 'tone-yellow' : 'tone-pink'"
                    >
                        <div class="item-icon-col">
                            <PhFilePdf v-if="item.type === 'PDF'" />
                            <PhGraduationCap v-else />
                        </div>
                        <div class="item-info-col">
                            <h4>{{ item.name }}</h4>
                            <span class="item-unit-price"
                                >£{{ Number(item.price).toFixed(2) }}
                                {{ item.unit || '' }}</span
                            >
                        </div>
                        <div class="item-qty-col">
                            <button
                                class="qty-btn"
                                type="button"
                                @click="updateQuantity(item.id, -1)"
                            >
                                −
                            </button>
                            <span class="qty-num">{{ item.quantity }}</span>
                            <button
                                class="qty-btn"
                                type="button"
                                @click="updateQuantity(item.id, 1)"
                            >
                                +
                            </button>
                        </div>
                        <div class="item-total-col">
                            <strong
                                >£{{
                                    (
                                        Number(item.price) * item.quantity
                                    ).toFixed(2)
                                }}</strong
                            >
                            <button
                                class="item-remove-btn"
                                type="button"
                                aria-label="Remove item"
                                @click="removeFromCart(item.id)"
                            >
                                <PhTrash />
                            </button>
                        </div>
                    </div>

                    <!-- Checkout Details -->
                    <div class="cart-checkout-form">
                        <!-- Encourage an account: payments are serious, and an
                             account keeps lessons, PDFs and receipts safe. -->
                        <div v-if="!account" class="cart-account">
                            <span class="cart-account-icon"
                                ><PhShieldCheck weight="fill"
                            /></span>
                            <div>
                                <strong>{{
                                    L(
                                        'One quick step before you pay',
                                        'Jeszcze jeden krok przed płatnością',
                                    )
                                }}</strong>
                                <p>
                                    {{
                                        L(
                                            'Create your free account so your lessons, worksheets and receipts are saved in your Student Dashboard. It takes under a minute, and your cart waits for you.',
                                            'Załóż darmowe konto, aby lekcje, materiały i potwierdzenia płatności były zapisane w Panelu Ucznia. To mniej niż minuta, a koszyk na Ciebie poczeka.',
                                        )
                                    }}
                                </p>
                                <ol class="cart-flow">
                                    <li>
                                        {{
                                            L(
                                                'Create your account',
                                                'Załóż konto',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            L(
                                                'Back to your cart',
                                                'Wracasz do koszyka',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            L(
                                                'Pay securely',
                                                'Płacisz bezpiecznie',
                                            )
                                        }}
                                    </li>
                                </ol>
                            </div>
                        </div>
                        <div v-else class="cart-account cart-account-in">
                            <span class="cart-account-icon"
                                ><PhUserCircle weight="fill"
                            /></span>
                            <div>
                                <strong
                                    >{{ L('Signed in as', 'Zalogowano jako') }}
                                    {{ account.name }}</strong
                                >
                                <p>
                                    {{
                                        L(
                                            'This order will appear in your Student Dashboard.',
                                            'To zamówienie pojawi się w Twoim Panelu Ucznia.',
                                        )
                                    }}
                                </p>
                            </div>
                        </div>

                        <template v-if="account">
                            <h4 class="cart-step">
                                <i>1</i>{{ L('Your Details', 'Twoje dane') }}
                            </h4>
                            <div class="grid gap-2">
                                <input
                                    v-model="customerName"
                                    type="text"
                                    placeholder="Your Full Name (e.g. Kasia Kowalska)"
                                    class="cart-input"
                                    required
                                />
                                <input
                                    v-model="customerEmail"
                                    type="email"
                                    :readonly="!!account"
                                    placeholder="Your Email for Lesson Links & PDFs"
                                    class="cart-input"
                                    required
                                />
                            </div>

                            <!-- Payment Method Tabs -->
                            <h4 class="cart-step mt-3">
                                <i>2</i
                                >{{
                                    L(
                                        'How Would You Like To Pay?',
                                        'Jak chcesz zapłacić?',
                                    )
                                }}
                            </h4>
                            <div class="payment-tabs">
                                <button
                                    type="button"
                                    class="tab-btn"
                                    :class="{ active: activeTab === 'paypal' }"
                                    @click="activeTab = 'paypal'"
                                >
                                    PayPal
                                </button>
                                <button
                                    type="button"
                                    class="tab-btn"
                                    :class="{ active: activeTab === 'stripe' }"
                                    @click="activeTab = 'stripe'"
                                >
                                    Stripe / Card
                                </button>
                            </div>

                            <!-- Pending PayPal Approval helper modal/banner -->
                            <div
                                v-if="pendingPayPal"
                                class="pending-paypal-banner mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs"
                            >
                                <strong class="mb-1 block text-amber-800"
                                    >PayPal Order Initiated: #{{
                                        pendingPayPal.order_number
                                    }}</strong
                                >
                                <p class="mb-2 text-amber-700">
                                    If your PayPal checkout window did not open,
                                    click below:
                                </p>
                                <div class="flex gap-2">
                                    <a
                                        :href="pendingPayPal.approval_url"
                                        target="_blank"
                                        class="button button-primary button-tiny flex-1"
                                    >
                                        Open PayPal Window
                                    </a>
                                    <button
                                        class="button button-dark button-tiny flex-1"
                                        type="button"
                                        :disabled="isProcessing"
                                        @click="confirmPendingPayPal"
                                    >
                                        Complete Order
                                    </button>
                                </div>
                            </div>
                        </template>
                    </div>
                </div>

                <!-- Drawer Footer -->
                <div v-if="items.length > 0" class="cart-footer">
                    <form class="cart-coupon" @submit.prevent="applyCoupon()">
                        <label class="sr-only" for="cart-coupon-input"
                            >Discount code</label
                        >
                        <input
                            id="cart-coupon-input"
                            v-model="couponInput"
                            type="text"
                            placeholder="Discount code"
                            autocomplete="off"
                            :disabled="!!appliedCoupon"
                        />
                        <button
                            v-if="!appliedCoupon"
                            type="submit"
                            :disabled="couponBusy || !couponInput.trim()"
                        >
                            {{ couponBusy ? '…' : 'Apply' }}
                        </button>
                        <button v-else type="button" @click="removeCoupon">
                            Remove
                        </button>
                    </form>
                    <p
                        v-if="couponError"
                        class="cart-coupon-msg error"
                        role="alert"
                    >
                        {{ couponError }}
                    </p>
                    <div v-if="appliedCoupon" class="cart-discount-row">
                        <span
                            >{{ appliedCoupon.code }} ·
                            {{ appliedCoupon.label }}</span
                        >
                        <span
                            >−£{{
                                Number(appliedCoupon.discount).toFixed(2)
                            }}</span
                        >
                    </div>
                    <div class="cart-total-row">
                        <span>{{ L('Total To Pay', 'Do zapłaty') }}</span>
                        <strong>£{{ payable.toFixed(2) }}</strong>
                    </div>

                    <!-- Visitors must have an account before paying -->
                    <div v-if="!account" class="checkout-actions cart-gate">
                        <a href="/checkout/account" class="cart-gate-btn">
                            {{
                                L(
                                    'Create Free Account To Pay',
                                    'Załóż konto i zapłać',
                                )
                            }}
                            <i aria-hidden="true">→</i>
                        </a>
                        <p>
                            {{
                                L('Already have an account?', 'Masz już konto?')
                            }}
                            <a href="/checkout/account?mode=login">{{
                                L('Log In', 'Zaloguj się')
                            }}</a>
                        </p>
                    </div>
                    <template v-else>
                        <!-- PayPal Checkout Section -->
                        <div
                            v-if="activeTab === 'paypal'"
                            class="checkout-actions"
                        >
                            <!-- Official PayPal Smart Buttons Container -->
                            <div
                                id="paypal-button-container"
                                class="mb-2"
                            ></div>

                            <!-- Direct PayPal Checkout Button -->
                            <button
                                class="paypal-btn"
                                type="button"
                                :disabled="isProcessing"
                                @click="startPayPalCheckoutDirect"
                            >
                                <span v-if="isProcessing"
                                    >Connecting to PayPal...</span
                                >
                                <span v-else
                                    >Checkout with PayPal (£{{
                                        payable.toFixed(2)
                                    }})</span
                                >
                            </button>
                        </div>

                        <!-- Stripe Checkout Section -->
                        <div v-else class="checkout-actions">
                            <button
                                class="stripe-btn"
                                type="button"
                                :disabled="isProcessing"
                                @click="checkoutStripe"
                            >
                                <span v-if="isProcessing"
                                    >Processing Card...</span
                                >
                                <span v-else
                                    >{{ t('cart.checkout_stripe') }} (£{{
                                        payable.toFixed(2)
                                    }})</span
                                >
                            </button>
                        </div>
                    </template>

                    <p class="secure-note">
                        <PhLockKey weight="fill" />
                        {{
                            L(
                                'Encrypted checkout. Your lessons and PDFs unlock right after payment.',
                                'Szyfrowana płatność. Lekcje i pliki PDF odblokowują się zaraz po zapłacie.',
                            )
                        }}
                    </p>
                </div>
            </template>
        </div>
    </div>
</template>

<style scoped>
.cart-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(23, 10, 20, 0.62);
    backdrop-filter: blur(5px);
    z-index: 999;
    display: flex;
    justify-content: flex-end;
}

.cart-drawer {
    position: relative;
    width: min(460px, 100%);
    height: 100%;
    background: #fff9fc;
    display: flex;
    flex-direction: column;
    box-shadow: -14px 0 50px rgba(0, 0, 0, 0.28);
    animation: slide-in 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes slide-in {
    from {
        transform: translateX(100%);
    }
    to {
        transform: translateX(0);
    }
}

/* glossy bubbles used across the drawer */
.ch-bubble {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 1) 0 8%,
            rgba(255, 255, 255, 0) 16%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 255, 255, 0.28) 66%,
            rgba(186, 230, 255, 0.6) 74%,
            rgba(255, 220, 90, 0.6) 82%,
            rgba(255, 255, 255, 0.95) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: ch-float 8s ease-in-out infinite;
}

@keyframes ch-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 4px -10px;
    }
}

.cart-header {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    padding: 20px 22px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--pink);
    color: #fff;
    border-radius: 0 0 26px 26px;
    box-shadow: 0 10px 0 -4px #ffd21f;
    z-index: 2;
}

.cart-header .b1 {
    width: 120px;
    height: 120px;
    right: 40px;
    top: -50px;
}
.cart-header .b2 {
    width: 60px;
    height: 60px;
    left: 38%;
    bottom: -22px;
    animation-delay: -3s;
}
.cart-header .b3 {
    width: 34px;
    height: 34px;
    left: 12px;
    top: 8px;
    animation-delay: -5s;
}

.cart-title {
    display: flex;
    align-items: center;
    gap: 12px;
}

.cart-title-icon {
    width: 46px;
    height: 46px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    font-size: 24px;
    background: #ffd21f;
    color: var(--ink);
    rotate: -6deg;
    box-shadow: 0 6px 14px -6px rgba(0, 0, 0, 0.5);
}

.cart-title h3 {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.4px;
    color: #fff;
}

.cart-title small {
    font-size: 12px;
    font-weight: 800;
    opacity: 0.9;
}

.cart-close-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 0;
    display: grid;
    place-items: center;
    font-size: 17px;
    background: rgba(255, 255, 255, 0.22);
    color: #fff;
    cursor: pointer;
    transition:
        background-color 0.2s,
        transform 0.3s;
}

.cart-close-btn:hover {
    background: #fff;
    color: var(--pink);
    transform: rotate(90deg);
}

.cart-items-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 18px 18px 8px;
}

.cart-trust {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
}

.cart-trust span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 999px;
    background: #fff;
    border: 1.5px solid #fbd3e6;
    font-size: 11px;
    font-weight: 800;
    color: #5d5663;
}

.cart-trust svg {
    font-size: 14px;
    color: var(--pink);
}

.cart-item-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    margin-bottom: 10px;
    border-radius: 20px;
    background: #fff;
    border: 1.5px solid #f4e3ec;
    box-shadow: 0 10px 22px -16px rgba(224, 6, 122, 0.4);
    transition:
        transform 0.2s,
        box-shadow 0.2s;
}

.cart-item-row:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 28px -16px rgba(224, 6, 122, 0.5);
}

.item-icon-col {
    width: 48px;
    height: 48px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    font-size: 24px;
    flex-shrink: 0;
}

.tone-pink .item-icon-col {
    background: var(--pink);
    color: #fff;
    rotate: -5deg;
}

.tone-yellow .item-icon-col {
    background: #ffd21f;
    color: var(--ink);
    rotate: 5deg;
}

.item-info-col {
    flex: 1;
    min-width: 0;
}

.item-info-col h4 {
    font-size: 14px;
    font-weight: 900;
    margin: 0 0 3px;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.item-unit-price {
    font-size: 11.5px;
    color: #8c8291;
    font-weight: 700;
}

.item-qty-col {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    background: #fff0f7;
}

.qty-btn {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 0;
    display: grid;
    place-items: center;
    background: #fff;
    color: var(--pink);
    font-size: 15px;
    font-weight: 900;
    line-height: 1;
    cursor: pointer;
    box-shadow: 0 2px 6px -2px rgba(224, 6, 122, 0.5);
    transition: transform 0.15s;
}

.qty-btn:hover {
    transform: scale(1.12);
}

.qty-num {
    min-width: 20px;
    text-align: center;
    font-size: 12.5px;
    font-weight: 900;
}

.item-total-col {
    text-align: right;
    min-width: 62px;
}

.item-total-col strong {
    display: block;
    font-size: 15px;
    font-weight: 900;
    color: var(--ink);
}

.item-remove-btn {
    margin-top: 2px;
    background: none;
    border: 0;
    font-size: 14px;
    cursor: pointer;
    color: #b8a9b3;
    transition: color 0.2s;
}

.item-remove-btn:hover {
    color: #d92d20;
}

.cart-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 28px;
    text-align: center;
}

.empty-art {
    position: relative;
    width: 170px;
    height: 150px;
    margin-bottom: 14px;
    display: grid;
    place-items: center;
}

.empty-art .eb1 {
    width: 120px;
    height: 120px;
    left: 0;
    top: 6px;
}
.empty-art .eb2 {
    width: 54px;
    height: 54px;
    right: 8px;
    bottom: 6px;
    animation-delay: -4s;
}

.empty-emoji {
    position: relative;
    width: 84px;
    height: 84px;
    border-radius: 28px;
    display: grid;
    place-items: center;
    font-size: 44px;
    background: #ffd21f;
    color: var(--ink);
    rotate: -6deg;
    box-shadow: 0 14px 28px -12px rgba(0, 0, 0, 0.35);
}

.cart-empty-state h4 {
    margin: 0 0 6px;
    font-size: 19px;
    font-weight: 900;
    color: var(--ink);
}

.cart-empty-state p {
    margin: 0 0 18px;
    max-width: 260px;
    font-size: 13.5px;
    line-height: 1.5;
    color: #7b7482;
}

.cart-browse {
    padding: 13px 22px;
    border-radius: 999px;
    background: var(--pink);
    color: #fff;
    font-size: 14px;
    font-weight: 900;
    text-decoration: none;
    box-shadow: 0 5px 0 #ffd21f;
    transition: transform 0.15s;
}

.cart-browse:hover {
    transform: translateY(-2px);
}

.cart-step {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: 0 0 9px;
    font-size: 13.5px;
    font-weight: 900;
    color: var(--ink);
}

.cart-step i {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--ink);
    color: #ffd21f;
    font-size: 11.5px;
    font-style: normal;
}

.cart-checkout-form {
    margin-top: 16px;
    padding: 16px;
    background: #fff;
    border-radius: 22px;
    border: 1.5px dashed #f2bfd9;
}

.cart-account {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    margin-bottom: 14px;
    padding: 14px;
    border-radius: 14px;
    background: linear-gradient(135deg, #fff0f7, #fff7cc);
    border: 1px solid #fbd3e6;
}

.cart-account-in {
    background: #f0faf4;
    border-color: #cfe9d8;
}

.cart-account-icon {
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    font-size: 22px;
    color: #fff;
    background: var(--pink);
}

.cart-account-in .cart-account-icon {
    background: #2e9b5f;
}

.cart-account strong {
    display: block;
    font-size: 13.5px;
    font-weight: 900;
    color: var(--ink);
}

.cart-account p {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: #5d5663;
}

.cart-account small {
    display: block;
    margin-top: 8px;
    font-size: 11px;
    color: #7d7483;
}

.cart-account-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
}

.cart-account-primary,
.cart-account-ghost {
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 900;
    text-decoration: none;
}

.cart-account-primary {
    background: var(--pink);
    color: #fff;
}

.cart-account-ghost {
    background: #fff;
    color: var(--ink);
    border: 1px solid #e5d6e0;
}

.cart-flow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
    counter-reset: f;
}

.cart-flow li {
    counter-increment: f;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 6px;
    border-radius: 999px;
    background: #fff;
    border: 1.5px solid #fbd3e6;
    font-size: 11px;
    font-weight: 800;
    color: #3b3442;
}

.cart-flow li::before {
    content: counter(f);
    width: 18px;
    height: 18px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--pink);
    color: #fff;
    font-size: 10px;
    font-weight: 900;
}

.cart-gate-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    padding: 16px;
    border-radius: 999px;
    background: var(--pink);
    color: #fff;
    font-size: 14.5px;
    font-weight: 900;
    text-decoration: none;
    box-shadow: 0 5px 0 #ffd21f;
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}

.cart-gate-btn i {
    font-style: normal;
    font-size: 18px;
    transition: transform 0.2s;
}

.cart-gate-btn:hover {
    transform: translateY(2px);
    box-shadow: 0 3px 0 #ffd21f;
}

.cart-gate-btn:hover i {
    transform: translateX(4px);
}

.cart-gate p {
    margin: 12px 0 0;
    text-align: center;
    font-size: 12.5px;
    font-weight: 700;
    color: #7b7482;
}

.cart-gate p a {
    color: var(--pink);
    font-weight: 900;
    text-decoration: underline;
}

.cart-account-after {
    display: block;
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff0f7;
    border: 1px solid #fbd3e6;
    color: var(--pink-dark, #b80064);
    font-size: 12px;
    font-weight: 800;
    text-align: center;
    text-decoration: none;
}

.cart-input {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid #eadde5;
    border-radius: 14px;
    font-size: 13px;
    background: white;
    outline: none;
}
.cart-input:focus {
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.12);
}

/* tail */
.payment-tabs {
    display: flex;
    gap: 8px;
}

.tab-btn {
    flex: 1;
    border: 1.5px solid #eadde5;
    background: #fff;
    border-radius: 14px;
    padding: 11px 8px;
    font-size: 12.5px;
    font-weight: 900;
    cursor: pointer;
    transition:
        background-color 0.2s,
        border-color 0.2s,
        transform 0.15s;
}

.tab-btn:hover {
    border-color: var(--pink);
}

.tab-btn.active {
    background: var(--ink);
    color: #ffd21f;
    border-color: var(--ink);
    transform: translateY(-1px);
}

.cart-footer {
    padding: 16px 20px 18px;
    border-top: 2px dashed #f2bfd9;
    background: #fff;
    box-shadow: 0 -14px 26px -20px rgba(224, 6, 122, 0.45);
}

.cart-coupon {
    display: flex;
    gap: 8px;
    margin-bottom: 10px;
    padding: 5px;
    border-radius: 999px;
    background: #fff7cc;
    border: 1.5px dashed #e6b800;
}

.cart-coupon input {
    flex: 1;
    min-width: 0;
    padding: 8px 14px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
}

.cart-coupon input:focus {
    outline: none;
}

.cart-coupon button {
    padding: 8px 18px;
    border: 0;
    border-radius: 999px;
    background: #17151b;
    color: #ffd21f;
    font: inherit;
    font-weight: 900;
    font-size: 12.5px;
    cursor: pointer;
}

.cart-coupon button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

.cart-coupon-msg.error {
    margin: 0 0 8px;
    color: #b42318;
    font-size: 12.5px;
    font-weight: 700;
}

.cart-discount-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    padding: 7px 12px;
    border-radius: 12px;
    background: #e9f8ef;
    color: #137a44;
    font-size: 13px;
    font-weight: 900;
}

.cart-total-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 12px;
}

.cart-total-row span {
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: #8c8291;
}

.cart-total-row strong {
    font-size: 30px;
    font-weight: 900;
    letter-spacing: -0.8px;
    color: var(--pink);
}

.paypal-btn {
    width: 100%;
    background: #ffc439;
    color: #111;
    border: 0;
    border-radius: 999px;
    padding: 15px;
    font-size: 14px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 5px 0 #d9a21a;
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}

.paypal-btn:hover {
    transform: translateY(2px);
    box-shadow: 0 3px 0 #d9a21a;
}

.stripe-btn {
    width: 100%;
    background: #635bff;
    color: white;
    border: 0;
    border-radius: 999px;
    padding: 15px;
    font-size: 14px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 5px 0 #4338ca;
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}

.stripe-btn:hover {
    transform: translateY(2px);
    box-shadow: 0 3px 0 #4338ca;
}

.secure-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11px;
    line-height: 1.4;
    font-weight: 700;
    color: #8c8291;
    text-align: center;
    margin: 12px 0 0;
}

.secure-note svg {
    flex-shrink: 0;
    color: #2e9b5f;
    font-size: 14px;
}

.cart-success-view {
    position: relative;
    overflow: hidden;
    flex: 1;
    padding: 40px 24px;
    text-align: center;
}

.cart-success-view .sb1 {
    width: 150px;
    height: 150px;
    right: -50px;
    top: 10px;
}
.cart-success-view .sb2 {
    width: 80px;
    height: 80px;
    left: -20px;
    bottom: 80px;
    animation-delay: -4s;
}

.success-confetti {
    font-size: 78px;
    line-height: 1;
    color: #2e9b5f;
    margin-bottom: 12px;
    animation: ch-float 4s ease-in-out infinite;
}

.cart-success-view h3 {
    font-size: 24px;
    font-weight: 900;
    color: var(--ink);
    margin: 0 0 10px;
}

.order-summary-box {
    position: relative;
    background: #fff;
    border: 1.5px dashed #f2bfd9;
    border-radius: 18px;
    padding: 16px;
    text-align: left;
    font-size: 12.5px;
    margin: 20px 0;
    display: grid;
    gap: 9px;
}

.order-summary-box > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
}

@media (prefers-reduced-motion: reduce) {
    .ch-bubble,
    .success-confetti,
    .cart-drawer {
        animation: none;
    }
}
</style>
