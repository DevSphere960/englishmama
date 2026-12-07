import { ref, computed } from 'vue';

export interface CartItem {
    id: string | number;
    slug?: string;
    name: string;
    price: number;
    currency?: string;
    unit?: string;
    category?: string;
    type?: string;
    image?: string;
    quantity?: number;
}

const getInitialCart = (): CartItem[] => {
    if (
        typeof window !== 'undefined' &&
        typeof window.localStorage !== 'undefined'
    ) {
        try {
            const savedCart = window.localStorage.getItem('englishmama_cart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch {
            return [];
        }
    }
    return [];
};

const cartItems = ref<CartItem[]>(getInitialCart());
const isCartOpen = ref(false);

export function useCart() {
    const save = () => {
        if (
            typeof window !== 'undefined' &&
            typeof window.localStorage !== 'undefined'
        ) {
            window.localStorage.setItem(
                'englishmama_cart',
                JSON.stringify(cartItems.value),
            );
        }
    };

    const addToCart = (item: CartItem) => {
        const existing = cartItems.value.find((i) => i.id === item.id);
        if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
        } else {
            cartItems.value.push({
                ...item,
                quantity: 1,
            });
        }
        save();
        isCartOpen.value = true;
    };

    const removeFromCart = (id: string | number) => {
        cartItems.value = cartItems.value.filter((i) => i.id !== id);
        save();
    };

    const updateQuantity = (id: string | number, delta: number) => {
        const item = cartItems.value.find((i) => i.id === id);
        if (item) {
            const newQty = (item.quantity || 1) + delta;
            if (newQty <= 0) {
                removeFromCart(id);
            } else {
                item.quantity = newQty;
                save();
            }
        }
    };

    const clearCart = () => {
        cartItems.value = [];
        save();
    };

    const totalCount = computed(() => {
        return cartItems.value.reduce(
            (sum, item) => sum + (item.quantity || 1),
            0,
        );
    });

    const totalPrice = computed(() => {
        return cartItems.value.reduce(
            (sum, item) => sum + Number(item.price) * (item.quantity || 1),
            0,
        );
    });

    const openCart = () => {
        isCartOpen.value = true;
    };
    const closeCart = () => {
        isCartOpen.value = false;
    };
    const toggleCart = () => {
        isCartOpen.value = !isCartOpen.value;
    };

    return {
        items: cartItems,
        isCartOpen,
        totalCount,
        totalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        openCart,
        closeCart,
        toggleCart,
    };
}
