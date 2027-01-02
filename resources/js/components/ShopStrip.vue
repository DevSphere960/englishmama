<script setup>
import { Link } from '@inertiajs/vue3';
import { PhArrowRight, PhShoppingBagOpen } from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
</script>

<template>
    <div class="shop-wrap">
        <Link href="/shop" class="shop-strip">
            <span class="shop-ico"><PhShoppingBagOpen weight="fill" /></span>
            <span class="shop-text">
                <strong>{{
                    L(
                        'Looking for worksheets and PDFs?',
                        'Szukasz kart pracy i PDF?',
                    )
                }}</strong>
                <small>{{
                    L(
                        'Free and premium downloads live in our Shop.',
                        'Darmowe i płatne materiały znajdziesz w naszym Sklepie.',
                    )
                }}</small>
            </span>
            <span class="shop-go"
                >{{ L('Visit the Shop', 'Odwiedź Sklep') }}
                <PhArrowRight weight="bold"
            /></span>
        </Link>
    </div>
</template>

<style scoped>
.shop-wrap {
    max-width: 1240px;
    margin: 8px auto 36px;
    padding: 0 18px;
}

.shop-strip {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    text-decoration: none;
    border: 3px solid #17151b;
    border-radius: 22px;
    background: #fff;
    color: #17151b;
    box-shadow: 6px 6px 0 #17151b;
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
}
.shop-strip:hover {
    transform: translate(-2px, -3px);
    box-shadow: 9px 9px 0 #17151b;
}
.shop-ico {
    display: grid;
    place-items: center;
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: #ffd21f;
    font-size: 26px;
    border: 2px solid #17151b;
}
.shop-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}
.shop-text strong {
    font-size: 18px;
    font-weight: 900;
}
.shop-text small {
    font-size: 14px;
    color: #5a5463;
    font-weight: 600;
}
.shop-go {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex: none;
    padding: 12px 20px;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-weight: 800;
    font-size: 15px;
    box-shadow: 0 4px 0 #a10458;
}

@media (max-width: 720px) {
    .shop-strip {
        flex-wrap: wrap;
    }
    .shop-go {
        width: 100%;
        justify-content: center;
    }
}
</style>
