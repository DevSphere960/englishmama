<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import {
    PhX,
    PhCheckCircle,
    PhShoppingBagOpen,
    PhFilePdf,
    PhGraduationCap,
    PhTrash,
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
const { t } = useTranslations();
const page = usePage();

const customerName = ref('');
const customerEmail = ref('');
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

const loadPayPalSdk = () => {
    if (typeof window === 'undefined') return;
    if (window.paypal) {
        paypalSdkLoaded.value = true;
        renderPayPalButton();
        return;
    }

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

watch([isCartOpen, activeTab], ([open, tab]) => {
    if (open && tab === 'paypal') {
        setTimeout(() => {
            loadPayPalSdk();
        }, 200);
    }
});

onMounted(() => {
    if (typeof window !== 'undefined') {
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
                <div class="cart-title">
                    <span class="cart-icon"></span>
                    <h3>{{ t('cart.title') }} ({{ totalCount }})</h3>
                </div>
                <button
                    class="cart-close-btn"
                    type="button"
                    aria-label="Close cart"
                    @click="closeCart"
                >
                    <PhX weight="bold" />
                </button>
            </div>

            <!-- Success Confirmation View -->
            <div v-if="orderSuccess" class="cart-success-view">
                <div class="success-confetti">
                    <PhCheckCircle weight="duotone" />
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
                    <span class="empty-emoji"><PhShoppingBagOpen /></span>
                    <p>{{ t('cart.empty') }}</p>
                    <a
                        href="#services"
                        class="button button-outline button-small mt-3"
                        @click="closeCart"
                    >
                        {{ t('cart.continue') }}
                    </a>
                </div>

                <div v-else class="cart-items-scroll">
                    <div
                        v-for="item in items"
                        :key="item.id"
                        class="cart-item-row"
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
                        <h4 class="mb-2 text-sm font-bold text-gray-800">
                            Student Checkout Details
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
                                placeholder="Your Email for Lesson Links & PDFs"
                                class="cart-input"
                                required
                            />
                        </div>

                        <!-- Payment Method Tabs -->
                        <div class="payment-tabs mt-3">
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
                        <span>{{ t('cart.total') }}</span>
                        <strong>£{{ payable.toFixed(2) }} GBP</strong>
                    </div>

                    <!-- PayPal Checkout Section -->
                    <div v-if="activeTab === 'paypal'" class="checkout-actions">
                        <!-- Official PayPal Smart Buttons Container -->
                        <div id="paypal-button-container" class="mb-2"></div>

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
                            <span v-if="isProcessing">Processing Card...</span>
                            <span v-else
                                >{{ t('cart.checkout_stripe') }} (£{{
                                    payable.toFixed(2)
                                }})</span
                            >
                        </button>
                    </div>

                    <p class="secure-note">
                        SSL 256-bit Encrypted Checkout · Instant Lesson Booking
                        & PDF Access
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
    background: rgba(10, 8, 12, 0.7);
    backdrop-filter: blur(4px);
    z-index: 999;
    display: flex;
    justify-content: flex-end;
}

.cart-drawer {
    width: min(440px, 100%);
    height: 100%;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    box-shadow: -10px 0 35px rgba(0, 0, 0, 0.2);
    animation: slide-in 0.25s ease-out;
}

@keyframes slide-in {
    from {
        transform: translateX(100%);
    }
    to {
        transform: translateX(0);
    }
}

.cart-header {
    padding: 18px 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0e5ed;
    background: #fff8fc;
}

.cart-title {
    display: flex;
    align-items: center;
    gap: 10px;
}

.cart-title h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 900;
    color: var(--ink);
}

.cart-close-btn {
    background: none;
    border: 0;
    font-size: 18px;
    font-weight: 900;
    color: #7b7482;
    cursor: pointer;
}

.cart-items-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
}

.cart-item-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #f4eef3;
}

.item-icon-col {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #fff0f8;
    display: grid;
    place-items: center;
    font-size: 20px;
    flex-shrink: 0;
}

.item-info-col {
    flex: 1;
    min-width: 0;
}

.item-info-col h4 {
    font-size: 13px;
    font-weight: 800;
    margin: 0 0 2px;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.item-unit-price {
    font-size: 11px;
    color: #8c8291;
    font-weight: 700;
}

.item-qty-col {
    display: flex;
    align-items: center;
    border: 1px solid #e5dbe4;
    border-radius: 20px;
    padding: 2px 6px;
    gap: 6px;
}

.qty-btn {
    border: 0;
    background: none;
    font-weight: 900;
    cursor: pointer;
    padding: 2px 4px;
}

.qty-num {
    font-size: 11px;
    font-weight: 800;
}

.item-total-col {
    text-align: right;
    min-width: 65px;
}

.item-total-col strong {
    display: block;
    font-size: 13px;
    font-weight: 900;
    color: var(--pink);
}

.item-remove-btn {
    background: none;
    border: 0;
    font-size: 12px;
    cursor: pointer;
    color: #999;
}

.cart-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    text-align: center;
}

.empty-emoji {
    font-size: 50px;
    margin-bottom: 12px;
}

.cart-checkout-form {
    margin-top: 18px;
    padding: 14px;
    background: #faf7f9;
    border-radius: 14px;
    border: 1px solid #f0e5ed;
}

.cart-input {
    width: 100%;
    padding: 9px 12px;
    border: 1px solid #ddd2dc;
    border-radius: 8px;
    font-size: 12px;
    background: white;
    outline: none;
}
.cart-input:focus {
    border-color: var(--pink);
}

.payment-tabs {
    display: flex;
    gap: 8px;
}

.tab-btn {
    flex: 1;
    border: 1px solid #ddd2dc;
    background: white;
    border-radius: 8px;
    padding: 8px;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
}

.tab-btn.active {
    background: var(--ink);
    color: white;
    border-color: var(--ink);
}

.cart-footer {
    padding: 18px 22px;
    border-top: 1px solid #f0e5ed;
    background: #ffffff;
}

.cart-coupon {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
}

.cart-coupon input {
    flex: 1;
    min-width: 0;
    padding: 9px 12px;
    border: 1.5px solid #e6dfe4;
    border-radius: 12px;
    font: inherit;
    font-size: 14px;
    text-transform: uppercase;
}

.cart-coupon input:focus {
    outline: none;
    border-color: #e0067a;
}

.cart-coupon button {
    padding: 9px 14px;
    border: 0;
    border-radius: 12px;
    background: #17151b;
    color: #fff;
    font: inherit;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
}

.cart-coupon button:disabled {
    opacity: 0.5;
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
    margin-bottom: 6px;
    color: #137a44;
    font-size: 13.5px;
    font-weight: 800;
}

.cart-total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
}

.cart-total-row span {
    font-size: 14px;
    font-weight: 800;
    color: #6d6874;
}

.cart-total-row strong {
    font-size: 22px;
    font-weight: 900;
    color: var(--ink);
}

.paypal-btn {
    width: 100%;
    background: #ffc439;
    color: #111;
    border: 0;
    border-radius: 30px;
    padding: 14px;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(255, 196, 57, 0.4);
    transition:
        transform 0.2s,
        background 0.2s;
}

.paypal-btn:hover {
    background: #f4b41a;
    transform: translateY(-2px);
}

.stripe-btn {
    width: 100%;
    background: #635bff;
    color: white;
    border: 0;
    border-radius: 30px;
    padding: 14px;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    transition:
        transform 0.2s,
        background 0.2s;
}

.stripe-btn:hover {
    background: #5046e5;
    transform: translateY(-2px);
}

.secure-note {
    font-size: 10px;
    color: #8c8291;
    text-align: center;
    margin: 10px 0 0;
}

.cart-success-view {
    flex: 1;
    padding: 40px 24px;
    text-align: center;
}

.success-confetti {
    font-size: 54px;
    margin-bottom: 14px;
}

.cart-success-view h3 {
    font-size: 22px;
    font-weight: 900;
    color: var(--ink);
    margin: 0 0 10px;
}

.order-summary-box {
    background: #fff8fc;
    border: 1px solid #f3b9d7;
    border-radius: 12px;
    padding: 14px;
    text-align: left;
    font-size: 12px;
    margin: 20px 0;
    display: grid;
    gap: 8px;
}
</style>
