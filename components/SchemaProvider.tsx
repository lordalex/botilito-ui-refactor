"use client";
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

const SCHEMA_ENDPOINT = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/CRUD/esquema`;

export interface SchemaProperty { type: string; format?: string; enum?: string[]; "x-label"?: string; "x-placeholder"?: string; "x-type"?: string; "x-layout-group"?: string; "x-show"?: string | boolean | number; }
export interface SchemaModel { type: "object"; properties: Record<string, SchemaProperty>; required?: string[]; }
interface SchemaContextType { getOrFetchSchema: (modelName: string) => Promise<SchemaModel>; }

const SchemaContext = createContext<SchemaContextType | undefined>(undefined);

export const SchemaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [schemas, setSchemas] = useState<Record<string, SchemaModel>>({});
    const getOrFetchSchema = useCallback(async (modelName: string): Promise<SchemaModel> => {
        if (schemas[modelName]) { return schemas[modelName]; }
        try {
            const supabase = createClientComponentClient();
            const { data: { session } } = await supabase.auth.getSession();
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if(session?.access_token) { headers['Authorization'] = `Bearer ${session.access_token}`; }
            if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { headers['apikey'] = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; }

            const response = await fetch(SCHEMA_ENDPOINT, {
                method: 'POST', headers, body: JSON.stringify({ documento: { nombreTabla: modelName } })
            });
            const schema = await response.json();
            if(!response.ok) throw new Error(schema.error || "Failed to fetch schema");
            setSchemas(prev => ({ ...prev, [modelName]: schema }));
            return schema;
        } catch (error) {
             throw new Error(`Could not fetch schema for ${modelName}: ${(error as Error).message}`);
        }
    }, [schemas]);
    const value = useMemo(() => ({ getOrFetchSchema }), [getOrFetchSchema]);
    return <SchemaContext.Provider value={value}>{children}</SchemaContext.Provider>;
};
export const useSchema = (): SchemaContextType => {
    const context = useContext(SchemaContext);
    if (context === undefined) { throw new Error("useSchema must be used within a SchemaProvider."); }
    return context;
};
