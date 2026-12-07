<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import {
    PhCalendarCheck,
    PhGlobeHemisphereWest,
    PhSquaresFour,
    PhStorefront,
    PhWhatsappLogo,
} from '@phosphor-icons/vue';
import AppLogo from '@/components/AppLogo.vue';
import NavFooter from '@/components/NavFooter.vue';
import NavMain from '@/components/NavMain.vue';
import NavUser from '@/components/NavUser.vue';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: PhSquaresFour,
    },
    {
        title: 'Book a lesson',
        href: '/booking',
        icon: PhCalendarCheck,
    },
    {
        title: 'Packages & shop',
        href: '/services',
        icon: PhStorefront,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'View website',
        href: '/',
        icon: PhGlobeHemisphereWest,
    },
    {
        title: 'WhatsApp support',
        href: 'https://wa.me/447700900077',
        icon: PhWhatsappLogo,
    },
];
</script>

<template>
    <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg" as-child>
                        <Link :href="dashboard()">
                            <AppLogo />
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
            <NavMain :items="mainNavItems" />
        </SidebarContent>

        <SidebarFooter>
            <NavFooter :items="footerNavItems" />
            <NavUser />
        </SidebarFooter>
    </Sidebar>
    <slot />
</template>
