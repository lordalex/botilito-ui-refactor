"use client";
import Image from 'next/image';
import { useConfig } from "@/components/ConfigProvider";

export const ResultsBanner = () => {
    const { stylesConfig } = useConfig();
    const robotImageSrc = stylesConfig?.analysisView?.robotImageSrc || "/assets/body_come_on_2.png";
    return (
        <div className="bg-[#FFEEA9] border-2 border-[#FFE97A]/60 rounded-2xl p-4 flex items-center gap-4">
            <div className="relative w-20 h-20 flex-shrink-0">
                <Image src={robotImageSrc} alt="Botilito" fill className="object-contain" />
            </div>
            <div className="text-black">
                <h2 className="font-bold text-lg">¡Mis circuitos ya escanearon esto de arriba a abajo! 🔬⚡</h2>
                <p className="text-sm mt-1">Ya le pasé este caso a mis parceros de carne y hueso de Digital-IA para que hagan su diagnóstico humano! 🤝</p>
            </div>
        </div>
    );
};
