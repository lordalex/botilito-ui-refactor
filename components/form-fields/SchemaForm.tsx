"use client";
import React, { useMemo } from 'react';
import { useForm, FieldValues, ControllerRenderProps } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle } from 'lucide-react';
import { useConfig } from '@/components/ConfigProvider';
import type { SchemaProperty, SchemaModel } from '@/components/SchemaProvider';

interface SchemaFormProps { 
  modelSchema: SchemaModel; 
  view: string; 
  onSubmit: (data: Record<string, unknown>) => Promise<void>; 
  isSubmitting?: boolean; 
  submitError?: string | null; 
  submitText?: string; 
}

const generateZodSchema = (fields: Record<string, SchemaProperty>, required: string[]): z.ZodObject<any> => { 
  const shape: Record<string, z.ZodType<unknown>> = {}; 
  for (const fieldName in fields) { 
    const prop = fields[fieldName]; 
    let fieldSchema: z.ZodTypeAny; 
    switch (prop.type) { 
      case 'string': 
        let stringSchema = z.string(); 
        if (prop.format === 'email') stringSchema = stringSchema.email({ message: "Correo electrónico inválido." }); 
        if (required.includes(fieldName)) stringSchema = stringSchema.min(1, { message: "Este campo es requerido." }); 
        fieldSchema = stringSchema; 
        break; 
      default: 
        fieldSchema = z.any(); 
        break; 
    } 
    if (!required.includes(fieldName)) { fieldSchema = fieldSchema.optional().nullable(); } 
    shape[fieldName] = fieldSchema; 
  } 
  return z.object(shape); 
};

const renderField = (prop: SchemaProperty, field: ControllerRenderProps<FieldValues, any>, overrides?: any) => { 
  const allProps = { ...field, ...overrides }; 
  if (prop.enum) { 
    return ( 
      <Select onValueChange={allProps.onChange} defaultValue={allProps.value}> 
        <FormControl>
          <SelectTrigger><SelectValue placeholder={overrides?.placeholder || `Seleccionar...`} /></SelectTrigger>
        </FormControl> 
        <SelectContent>{prop.enum.map((option: string) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent> 
      </Select> 
    ); 
  } 
  return <Input {...allProps} type={prop['x-type'] || prop.format || 'text'} value={allProps.value || ''} />; 
};

export const SchemaForm: React.FC<SchemaFormProps> = ({ modelSchema, view, onSubmit, isSubmitting = false, submitError = null, submitText = 'Submit' }) => {
    const { getStyles } = useConfig(); 
    const viewStyles = getStyles(view);
    const fieldsToRender = useMemo(() => { 
        if (!modelSchema?.properties) return {}; 
        return Object.entries(modelSchema.properties).reduce((acc, [fieldName, prop]) => { 
            const showRule = prop['x-show']; 
            if (showRule === undefined || [1, true, 'enabled', 'always'].includes(showRule) || showRule === view) { acc[fieldName] = prop; } 
            return acc; 
        }, {} as Record<string, SchemaProperty>); 
    }, [modelSchema, view]);
    
    const zodSchema = useMemo(() => { 
        if (!modelSchema) return z.object({}); 
        return generateZodSchema(fieldsToRender, modelSchema.required || []); 
    }, [fieldsToRender, modelSchema]);
    
    type FormValues = z.infer<typeof zodSchema>; 
    const form = useForm<FormValues>({ resolver: zodResolver(zodSchema) });
    
    const groupedFields = Object.keys(fieldsToRender).reduce((acc, fieldName) => { 
        const prop = fieldsToRender[fieldName]; 
        const groupKey = prop['x-layout-group'] || `single_${fieldName}`; 
        if (!acc[groupKey]) acc[groupKey] = []; 
        acc[groupKey].push(fieldName); 
        return acc; 
    }, {} as Record<string, string[]>);
    
    return ( 
        <Form {...form}> 
            <form onSubmit={form.handleSubmit(onSubmit as (data: FieldValues) => void)} className={viewStyles.formClassName}> 
                {Object.values(groupedFields).map((group, groupIndex) => ( 
                    <div key={groupIndex} className="flex flex-col sm:flex-row gap-4"> 
                        {group.map(fieldName => { 
                            const prop = fieldsToRender[fieldName]; 
                            const fieldOverrides = viewStyles.fieldOverrides?.[fieldName]; 
                            const label = (fieldOverrides?.label as string) || prop['x-label'] || fieldName; 
                            return ( 
                                <FormField key={fieldName} control={form.control} name={fieldName as any} render={({ field }) => ( 
                                    <FormItem className="flex-1 min-w-0"> 
                                        <div className="flex justify-between items-center"> 
                                            <FormLabel>{label}</FormLabel> 
                                            {fieldName === 'password' && view === 'loginView' && (<Button variant="link" type="button" className="p-0 h-auto text-xs">Olvidé mi contraseña</Button>)} 
                                        </div> 
                                        <FormControl>{renderField(prop, field, fieldOverrides)}</FormControl> 
                                        <FormMessage /> 
                                    </FormItem> 
                                )} /> 
                            ); 
                        })} 
                    </div> 
                ))} 
                {submitError && <Alert variant="destructive" className="!mt-6"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error al Enviar</AlertTitle><AlertDescription>{submitError}</AlertDescription></Alert>} 
                <Button type="submit" disabled={isSubmitting} className="w-full !mt-6 font-bold h-12 text-base"> 
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {isSubmitting ? 'Procesando...' : submitText} 
                </Button> 
            </form> 
        </Form> 
    );
};
