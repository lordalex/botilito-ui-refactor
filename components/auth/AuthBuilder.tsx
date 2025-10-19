"use client";
import React, { useMemo, useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useConfig } from '@/components/ConfigProvider';
import { useSchema, type SchemaModel } from '@/components/SchemaProvider';
import { useMessages } from '@/components/MessageProvider';
import { SchemaForm } from '@/components/form-fields/SchemaForm';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface AuthBuilderProps {
  workflowName: "loginFlow" | "registerFlow" | "profileCompletionFlow";
  onSuccess: () => void;
  formTitle?: string;
  submitButtonText?: string;
}

const AuthBuilder: React.FC<AuthBuilderProps> = ({ workflowName, onSuccess }) => {
  const { supabase } = useAuth();
  const { builderConfig, isLoading: isConfigLoading } = useConfig();
  const { getOrFetchSchema } = useSchema();
  const { messages, isLoading: isLoadingMessages } = useMessages();
  
  const [modelSchema, setModelSchema] = useState<SchemaModel | null>(null);
  const [isLoadingSchema, setIsLoadingSchema] = useState(true);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const workflow = useMemo(() => builderConfig?.authFlows[workflowName], [builderConfig, workflowName]);
  const messageKey = workflowName === 'loginFlow' ? 'login' : 'register';
  const workflowMessages = useMemo(() => messages?.auth?.[messageKey], [messages, messageKey]);

  useEffect(() => {
    if (workflow?.baseModel && getOrFetchSchema) {
      setIsLoadingSchema(true);
      setSchemaError(null);
      getOrFetchSchema(workflow.baseModel)
        .then(schema => setModelSchema(schema))
        .catch(err => setSchemaError(err.message))
        .finally(() => setIsLoadingSchema(false));
    } else {
        setIsLoadingSchema(false);
    }
  }, [workflow, getOrFetchSchema]);

  const handleSubmit = async (formData: Record<string, unknown>) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
        switch (workflowName) {
            case 'loginFlow':
                const { error: loginError } = await supabase.auth.signInWithPassword({
                    email: formData.email as string,
                    password: formData.password as string,
                });
                if (loginError) throw loginError;
                break;
            case 'registerFlow':
                 const { error: registerError } = await supabase.auth.signUp({
                    email: formData.email as string,
                    password: formData.password as string,
                });
                if (registerError) throw registerError;
                alert("Registro exitoso! Por favor, revisa tu correo para verificar tu cuenta.");
                break;
            case 'profileCompletionFlow':
                // This would require a dedicated function, not implemented yet
                break;
        }
        onSuccess();
    } catch (err: any) {
        setAuthError(err.message || "Ocurrió un error.");
    } finally {
        setIsSubmitting(false);
    }
  };

  const isLoading = isConfigLoading || isLoadingSchema || isLoadingMessages;
  if (isLoading || !builderConfig || !workflow || !modelSchema) {
    return <div className="flex h-64 w-full items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }
  
  if (schemaError) { return (<Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error de Formulario</AlertTitle><AlertDescription>{schemaError}</AlertDescription></Alert>); }

  return (
    <>
      {workflowMessages?.form_title && <div className="text-center mb-8"><h1 className="text-3xl font-bold">{workflowMessages?.form_title}</h1></div>}
      {authError && (<Alert variant="destructive" className="my-4"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error de Autenticación</AlertTitle><AlertDescription>{authError}</AlertDescription></Alert>)}
      <SchemaForm 
        modelSchema={modelSchema} 
        view={workflow.view} 
        onSubmit={handleSubmit} 
        isSubmitting={isSubmitting} 
        submitText={workflowMessages?.submit_button}
        submitError={authError}
      />
    </>
  );
};

export default AuthBuilder;
