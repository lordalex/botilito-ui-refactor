"use client";
import React from 'react';
import type { SchemaModel } from '@/components/SchemaProvider';
import { useConfig } from '@/components/ConfigProvider';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Info, AlertCircle, Award, BarChart, type LucideIcon } from 'lucide-react';
import BotilitoRobot from '@/components/BotilitoRobot';
import { cn } from '@/lib/utils';

const iconMap: Record<string, LucideIcon> = { Info, AlertCircle, Award, BarChart };

const DisplayBanner: React.FC<any> = ({ data }) => (
    <div className="bg-yellow-100/50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/20 p-4 rounded-lg flex items-center gap-4 mb-8">
        <BotilitoRobot isStatic={true} className="w-12 flex-shrink-0" />
        <div>
            <h2 className="font-bold text-lg">{data?.title}</h2>
            <p className="text-sm">{data?.subtitle}</p>
        </div>
    </div>
);

const DisplaySection: React.FC<any> = ({ override, data, label }) => {
    const renderType = override.renderType || 'paragraph';
    const Icon = override.icon ? iconMap[override.icon] : null;
    if (data === null || data === undefined || data === '') return null;
    return (
        <section className="space-y-2">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                {Icon && <Icon className="h-5 w-5 text-primary" />}
                {label}
            </h3>
            {renderType === 'title' && <p className="text-xl font-bold text-gray-900 dark:text-gray-50">{data}</p>}
            {renderType === 'paragraph' && <p className="text-gray-600 dark:text-gray-300">{data}</p>}
            {renderType === 'badge' && <Badge variant="secondary" className="text-base">{data}</Badge>}
        </section>
    );
};

const BadgeList: React.FC<any> = ({ override, data, label }) => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const Icon = override.icon ? iconMap[override.icon] : null;
    return (
        <section className="space-y-2">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                {Icon && <Icon className="h-5 w-5 text-primary" />}
                {label}
            </h3>
            <div className="flex flex-wrap gap-2">
                {data.map((item, index) => <Badge key={index} variant="outline">{item}</Badge>)}
            </div>
        </section>
    );
};

const ChipAccordion: React.FC<any> = ({ data, label }) => {
    const labelsArray = Object.entries(data || {});
    if (labelsArray.length === 0) return null;
    const getBadgeClass = (label: string) => 'border-border bg-card hover:bg-accent';
    return (
        <section>
            <h3 className="font-semibold mb-2">{label}</h3>
            <div className="flex flex-wrap gap-2">
                <Accordion type="single" collapsible className="w-full flex flex-wrap gap-2">
                    {labelsArray.map(([chipLabel, explanation], index) => (
                        <AccordionItem value={`item-${index}`} key={index} className="border-none">
                            <AccordionTrigger className="py-0 hover:no-underline [&>svg]:hidden w-fit">
                                <Badge className={cn("cursor-pointer text-sm font-semibold transition-colors", getBadgeClass(chipLabel))}>
                                    {chipLabel}
                                    <Info className="inline-block h-4 w-4 ml-2 opacity-70" />
                                </Badge>
                            </AccordionTrigger>
                            <AccordionContent className="w-full text-sm text-gray-600 dark:text-gray-300 p-3 mt-2 bg-gray-50 dark:bg-gray-800 rounded-md border dark:border-gray-700">
                                {String(explanation)}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </section>
    );
};

const componentMap: Record<string, React.FC<any>> = {
    'banner': DisplayBanner,
    'section': DisplaySection,
    'chip-accordion': ChipAccordion,
    'badge-list': BadgeList,
};

const getNestedValue = (obj: Record<string, any>, path: string): any => {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
};

interface SchemaDisplayerProps { modelSchema: SchemaModel; view: string; data: Record<string, any>; }

export const SchemaDisplayer: React.FC<SchemaDisplayerProps> = ({ modelSchema, view, data }) => {
    const { getStyles } = useConfig();
    const { formClassName, fieldOverrides } = getStyles(view);
    const correctedFieldOverrides = { ...fieldOverrides };
    if (correctedFieldOverrides["metadata.transmission_vectors"]) {
        correctedFieldOverrides["metadata.vectores_de_transmision"] = correctedFieldOverrides["metadata.transmission_vectors"];
        delete correctedFieldOverrides["metadata.transmission_vectors"];
    }
    const fieldsToRender = React.useMemo(() => {
        if (!correctedFieldOverrides) return [];
        return Object.keys(correctedFieldOverrides)
            .map(fieldName => ({
                fieldName,
                override: correctedFieldOverrides[fieldName],
                value: getNestedValue(data, fieldName),
                order: typeof correctedFieldOverrides[fieldName].order === 'number' ? correctedFieldOverrides[fieldName].order : 999,
            }))
            .filter(field => field.override?.displayAs && field.value !== undefined && field.value !== null)
            .sort((a, b) => a.order - b.order);
    }, [correctedFieldOverrides, data]);

    return (
        <div className={formClassName || "space-y-8"}>
            {fieldsToRender.map(({ fieldName, override, value }) => {
                const Component = componentMap[override.displayAs as string];
                if (!Component) return <div key={fieldName}>Unknown display type: {String(override.displayAs)}</div>;
                const componentProps = { key: fieldName, label: override.label || fieldName, data: value, override };
                return <Component {...componentProps} />;
            })}
        </div>
    );
};
