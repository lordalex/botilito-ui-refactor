"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase } from '@/lib/supabase';

// This structure matches what the frontend expects
interface MessageContextType {
    messages: any;
    isLoading: boolean;
}

// Deep merge utility
function deepMerge(target: any, source: any): any {
    const output = { ...target };
    if (isObject(target) && isObject(source)) {
        Object.keys(source).forEach(key => {
            if (isObject(source[key])) {
                if (!(key in target)) Object.assign(output, { [key]: source[key] });
                else output[key] = deepMerge(target[key], source[key]);
            } else {
                Object.assign(output, { [key]: source[key] });
            }
        });
    }
    return output;
}
function isObject(item: any): boolean { return (item && typeof item === 'object' && !Array.isArray(item)); }

const MessageContext = createContext<MessageContextType>({ messages: {}, isLoading: true });

export const MessageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [messages, setMessages] = useState<any>({});
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                // First, fetch the local default messages
                const localRes = await fetch('/messages.json');
                const defaultMessages = await localRes.json();
                
                // Then, try to fetch from Supabase
                const { data, error } = await supabase.from('mensajes').select('clave_mensaje, contenido');
                if (error) throw error;
                
                let finalMessages = JSON.parse(JSON.stringify(defaultMessages));

                if (data && data.length > 0) {
                    const dbMessages = data.reduce((acc: any, { clave_mensaje, contenido }) => {
                        const keys = clave_mensaje.split('.');
                        keys.reduce((obj: any, key: string, index: number) => {
                            if (index === keys.length - 1) {
                                try { obj[key] = JSON.parse(contenido); } catch (e) { obj[key] = contenido; }
                            } else {
                                obj[key] = obj[key] || {};
                            }
                            return obj[key];
                        }, acc);
                        return acc;
                    }, {});
                    finalMessages = deepMerge(finalMessages, dbMessages);
                }
                setMessages(finalMessages);
            } catch (error) {
                console.warn("[MessageProvider] Could not fetch from DB, falling back to local messages.", error);
                // Fallback to local messages if DB fetch fails
                if (Object.keys(messages).length === 0) {
                    fetch('/messages.json').then(res => res.json()).then(setMessages);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchMessages();
    }, []); 
    
    const value = useMemo(() => ({ messages, isLoading }), [messages, isLoading]);

    return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
};

export const useMessages = (): MessageContextType => {
    const context = useContext(MessageContext);
    if (!context) { return { messages: {}, isLoading: false }; }
    return context;
};
