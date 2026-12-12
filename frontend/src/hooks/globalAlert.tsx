"use client";
import { useShallow } from 'zustand/react/shallow';
import { useEffect } from "react";
import { Alert } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";

export default function GlobalAlert() {
    const { alert, clearAlert } = useHomeStore(useShallow((s) => ({ alert: s.alert, clearAlert: s.clearAlert })));

    useEffect(() => {

        if (!alert) return;

        const timer = setTimeout(() => {
            clearAlert();
        }, 3000);

        return () => clearTimeout(timer);

    }, [alert, clearAlert]);

    if (!alert) return null;

    return (
        <Alert
            color={alert.type}
            rounded
            className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
            icon={() => (
                <Icon
                    icon={alert.icon}
                    className="text-green"
                    height={25}
                />
            )}
        >
            <span className="ms-2 font-medium">
                {alert.message}
            </span>
        </Alert>
    );
};