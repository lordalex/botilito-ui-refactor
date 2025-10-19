import { createClient } from "npm:@supabase/supabase-js@2.30.0";

// --- (Logger, CORS, and other initial setup remains the same) ---
const LOG_LEVEL = parseInt(Deno.env.get('LOG_LEVEL') || '4', 10);
const logger = {
  error: (...args)=>console.error('[ingest-async-auth] [ERROR]', ...args),
  info: (...args)=>LOG_LEVEL >= 1 && console.log('[ingest-async-auth] [INFO]', ...args),
  debug: (...args)=>LOG_LEVEL >= 2 && console.log('[ingest-async-auth] [DEBUG]', ...args),
  trace: (...args)=>LOG_LEVEL >= 3 && console.log('[ingest-async-auth] [TRACE]', ...args),
  verbose: (...args)=>LOG_LEVEL >= 4 && console.log('[ingest-async-auth] [VERBOSE]', ...args)
};
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info'
};
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!SERVICE_KEY) throw new Error("CRITICAL: SUPABASE_SERVICE_ROLE_KEY is not set.");
const supabaseAdmin = createClient(Deno.env.get('SUPABASE_URL'), SERVICE_KEY);

// --- (All helper functions like invokeFunction, getAiConfig, etc., remain the same) ---
async function invokeFunction(functionName, endpoint, body) {
  const envVarName = `FUNCTION_${functionName.toUpperCase().replace(/-/g, '_')}_URL`;
  const functionUrl = Deno.env.get(envVarName);
  if (!functionUrl) throw new Error(`CRITICAL: Env var ${envVarName} is not set.`);
  const response = await fetch(`${functionUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_KEY}`
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`Failed to invoke ${functionName}: ${await response.text()}`);
  return response.json();
}
let aiConfig = null;
async function getAiConfig() {
  if (aiConfig) return aiConfig;
  const url = Deno.env.get('AI_CONFIG_URL') || "https://mdkswlgcqsmgfmcuorxq.supabase.co/storage/v1/object/public/prompts/ai_config.json";
  const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error(`Failed to fetch AI config: ${res.statusText}`);
  aiConfig = await res.json();
  return aiConfig;
}
async function verifyToken(token) {
  if (!token) return { userId: null, authenticated: false };
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return { userId: null, authenticated: false };
  return { userId: user.id, authenticated: true };
}
function validateTransmissionVector(vector) {
  const VALID = ['WhatsApp', 'Telegram', 'Facebook', 'Twitter', 'Email', 'Otro', 'URL'];
  return VALID.includes(vector) ? vector : 'Otro';
}
function formatResponse(dbData, caseData = null) {
  const metadata = dbData.metadata || {};
  return {
    id: dbData.id,
    url: dbData.url,
    title: dbData.title,
    summary: dbData.summary,
    created_at: dbData.created_at,
    metadata: {
      theme: metadata.theme,
      region: metadata.region,
      classification_labels: metadata.classification_labels,
      isTextSubmission: metadata.isTextSubmission,
      submissionType: metadata.submissionType,
      vectores_de_transmision: metadata.vectores_de_transmision
    },
    case_study: caseData
  };
}
async function generateContentHash(content) {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map((b)=>b.toString(16).padStart(2, '0')).join('');
}
async function fetchAndClean(url) {
  const BROWSERLESS_API_KEY = Deno.env.get('BROWSERLESS_API_KEY');
  if (!BROWSERLESS_API_KEY) throw new Error("BROWSERLESS_API_KEY is not set.");
  const browserlessUrl = `https://production-sfo.browserless.io/content?token=${BROWSERLESS_API_KEY}`;
  const response = await fetch(browserlessUrl, {
    method: 'POST',
    headers: { 'Cache-Control': 'no-cache', 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, gotoOptions: { waitUntil: "networkidle2" } })
  });
  if (!response.ok) throw new Error(`Browserless fetch failed: ${await response.text()}`);
  const html = await response.text();
  return html.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, ' ').trim();
}
async function callGenerator(prompt, modelKey, responseFormat = 'text') {
    const config = await getAiConfig();
    const model = config.models[modelKey];
    if (!model) throw new Error(`Model key "${modelKey}" not found.`);
    const API_KEY = Deno.env.get('OPENROUTER_API_KEY');
    if (!API_KEY) throw new Error("OPENROUTER_API_KEY is not set.");
    const body = { model, messages: [{ role: "user", content: prompt }] };
    if (responseFormat === 'json_object') body.response_format = { type: "json_object" };
    const resp = await fetch(`${config.api_base_url}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}`, 'HTTP-Referer': Deno.env.get('YOUR_SITE_URL') || "http://localhost:3000" },
        body: JSON.stringify(body)
    });
    if (!resp.ok) throw new Error(`OpenRouter API call failed: ${await resp.text()}`);
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content;
    if (content === undefined) throw new Error("No content in AI response.");
    if (responseFormat === 'json_object') {
        let cleanedContent = content.trim().replace(/^```+(json)?\s*/, '').replace(/```+$/, '').trim();
        try {
            return JSON.parse(cleanedContent);
        } catch (e) {
            console.error("Failed to parse JSON, raw content:", content);
            throw new Error("Failed to parse JSON response from AI.");
        }
    }
    return content;
}
async function callGoogleEmbedder(text, taskType) {
  const API_KEY = Deno.env.get('API_GEMINI_API_KEY');
  if (!API_KEY) throw new Error("CRITICAL: GEMINI_API_KEY is not set.");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${API_KEY}`;
  for(let i = 0; i < 3; i++){
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: { parts: [{ text }] }, taskType })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.embedding?.values) return data.embedding.values;
      }
    } catch (e) {}
    await new Promise((r)=>setTimeout(r, 1000));
  }
  throw new Error('Failed to get embedding from Google API.');
}

// --- MODIFIED processJob function ---
async function processJob(jobId) {
  logger.verbose(`[JOB ${jobId}] ========== Starting job processing ==========`);
  let documentIdToUpdate = null;
  try {
    // Steps 1-5 remain the same (Update status, fetch payload, get content, load config, run AI)
    logger.verbose(`[JOB ${jobId}] Step 1: Updating job status to 'processing'`);
    await supabaseAdmin.from('analysis_jobs').update({ status: 'processing' }).eq('id', jobId);
    
    logger.verbose(`[JOB ${jobId}] Step 2: Fetching job payload`);
    const { data: job } = await supabaseAdmin.from('analysis_jobs').select('payload').eq('id', jobId).single();
    if (!job) throw new Error(`Job ${jobId} not found.`);

    const { url, text, vector_de_transmision, content_hash } = job.payload;
    logger.verbose(`[JOB ${jobId}] Step 3: Retrieving document content`);
    const documentContent = text ? text : await fetchAndClean(url);
    
    logger.verbose(`[JOB ${jobId}] Step 4: Loading AI configuration`);
    const aiConfigData = await getAiConfig();

    logger.verbose(`[JOB ${jobId}] Step 5: Running AI analysis`);
    const [extractionData, classificationData] = await Promise.all([
        callGenerator(aiConfigData.prompts.summarizeAndExtract.personaGoal_es.prompt.replace('{text}', documentContent), 'generation', 'json_object'),
        callGenerator(aiConfigData.prompts.contentClassification.personaGoal_es.prompt.replace('{text}', documentContent), 'classification', 'json_object')
    ]);

    // Step 6: Generate embeddings (Enrichment is now deferred)
    const summaryForEmbedding = extractionData.summary || documentContent.slice(0, 512);
    logger.verbose(`[JOB ${jobId}] Step 6: Generating document embedding`);
    const enrichStart = Date.now();
    
    // MODIFICATION: Run ONLY the embedding generation. Comment out slow enrichment.
    const documentEmbedding = await callGoogleEmbedder(summaryForEmbedding, "RETRIEVAL_DOCUMENT");
    
    // ================== START OF MODIFICATION ==================
    // The following calls are too slow and cause timeouts. They are removed from the initial job.
    // They should be moved to a separate enrichment process or triggered on-demand.
    
    // const [documentEmbedding, relatedDocs, webResults] = await Promise.all([
    //   (async ()=>{ ... })(), // This is kept
    //   (async ()=>{ ... })(), // This is REMOVED
    //   (async ()=>{ ... })()  // This is REMOVED
    // ]);

    const relatedDocs = []; // Default to empty array
    const webResults = []; // Default to empty array
    logger.verbose(`[JOB ${jobId}] Deferring enrichment (related docs, web search) to prevent timeout.`);
    // =================== END OF MODIFICATION ===================
    
    const enrichDuration = Date.now() - enrichStart;
    logger.verbose(`[JOB ${jobId}] ✓ Primary enrichment (embedding) completed in ${enrichDuration}ms`);

    // Steps 7-13 remain the same (Upsert document, handle case, update job status)
    logger.verbose(`[JOB ${jobId}] Step 7: Preparing document for upsert`);
    const docToUpsert = {
      url: url || `text://${Date.now()}`,
      title: extractionData.headline,
      content: documentContent,
      summary: summaryForEmbedding,
      embedding: documentEmbedding,
      content_hash,
      ingestion_status: 'pending_case_assignment',
      metadata: {
        theme: extractionData.theme,
        region: extractionData.region,
        classification_labels: classificationData,
        isTextSubmission: !!text,
        submissionType: text ? 'Text' : 'URL',
        vectores_de_transmision: [ text ? validateTransmissionVector(vector_de_transmision) : 'URL' ]
      }
    };
    
    const { data: upsertedDoc, error: upsertError } = await supabaseAdmin.from('documents_vectors').upsert(docToUpsert, { onConflict: 'content_hash' }).select('id, case_id').single();
    if (upsertError) throw upsertError;
    documentIdToUpdate = upsertedDoc.id;

    let finalCaseId = upsertedDoc.case_id;
    if (!finalCaseId) {
      logger.verbose(`[JOB ${jobId}] Step 8: Creating new case`);
      const { data: newCase, error: createError } = await supabaseAdmin.from('cases').insert({ summary: extractionData.summary }).select('id').single();
      if (createError) throw createError;
      finalCaseId = newCase.id;
      await supabaseAdmin.from('documents_vectors').update({ case_id: finalCaseId }).eq('id', documentIdToUpdate);
    }
    
    logger.verbose(`[JOB ${jobId}] Step 9-11: Finalizing document and case`);
    if (typeof classificationData === 'object' && classificationData !== null) {
        const labelsToInsert = Object.keys(classificationData).map(labelKey => ({ case_id: finalCaseId, document_id: documentIdToUpdate, label: labelKey, source: 'AI' }));
        if (labelsToInsert.length > 0) {
            await supabaseAdmin.from('case_labels').upsert(labelsToInsert, { onConflict: 'case_id,document_id,label,source', ignoreDuplicates: true });
        }
    }
    await supabaseAdmin.from('documents_vectors').update({ ingestion_status: 'completed' }).eq('id', documentIdToUpdate);

    logger.verbose(`[JOB ${jobId}] Step 12-13: Fetching final doc and completing job`);
    const { data: finalDocument } = await supabaseAdmin.from('documents_vectors').select('*, cases(*)').eq('id', documentIdToUpdate).single();
    const formattedResponse = formatResponse(finalDocument, finalDocument.cases);
    await supabaseAdmin.from('analysis_jobs').update({ status: 'completed', result: formattedResponse, completed_at: new Date().toISOString() }).eq('id', jobId);
    
    logger.verbose(`[JOB ${jobId}] ========== JOB COMPLETED SUCCESSFULLY ==========`);

  } catch (error) {
    logger.error(`[JOB ${jobId}] ========== JOB FAILED ==========`);
    logger.error(`[JOB ${jobId}] Error: ${error.message}`);
    await supabaseAdmin.from('analysis_jobs').update({
      status: 'failed',
      error: { message: error.message, stack: error.stack },
      completed_at: new Date().toISOString()
    }).eq('id', jobId);
  }
}

// --- (Main Deno.serve handler remains the same) ---
Deno.serve(async (req)=>{
  if (req.method === 'OPTIONS') return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(p=>p);
    const endpoint = pathParts[pathParts.length - 1];
    
    if (req.method === 'GET' && pathParts.includes('status')) {
      const { data: job, error } = await supabaseAdmin.from('analysis_jobs').select('id, status, result, error').eq('id', endpoint).single();
      if (error || !job) return new Response(JSON.stringify({ error: `Job not found.` }), { status: 404 });
      return new Response(JSON.stringify(job), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    
    if (req.method === 'POST' && endpoint === 'submit') {
      const { authenticated, userId } = await verifyToken(req.headers.get('Authorization')?.replace('Bearer ', ''));
      if (!authenticated) return new Response(JSON.stringify({ error: 'Authentication required.' }), { status: 401 });
      const body = await req.json();
      const { url: contentUrl, text } = body;
      if (!contentUrl && !text) return new Response(JSON.stringify({ error: 'Body must contain "url" or "text".' }), { status: 400 });
      
      const contentHash = await generateContentHash(contentUrl || text);
      const { data: cachedDoc } = await supabaseAdmin.from('documents_vectors').select('*, cases(*)').eq('content_hash', contentHash).maybeSingle();
      
      if (cachedDoc?.ingestion_status === 'completed') {
        const response = formatResponse(cachedDoc, cachedDoc.cases);
        return new Response(JSON.stringify(response), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      
      const { data: existingActiveJob } = await supabaseAdmin.from('analysis_jobs').select('id').eq('content_hash', contentHash).in('status', ['pending', 'processing']).maybeSingle();
      if(existingActiveJob) {
        return new Response(JSON.stringify({ job_id: existingActiveJob.id, message: "Job already in progress." }), { status: 202, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      
      const { data: newJob, error: jobInsertError } = await supabaseAdmin.from('analysis_jobs').insert({ user_id: userId, status: 'pending', content_hash: contentHash, payload: body }).select('id').single();
      if (jobInsertError) throw jobInsertError;
      
      processJob(newJob.id); // Do not await this
      
      return new Response(JSON.stringify({ job_id: newJob.id, message: "Job accepted." }), { status: 202, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    
    return new Response(JSON.stringify({ error: 'Route not found' }), { status: 404, headers: corsHeaders });
  } catch (err) {
    logger.error('[SERVER ERROR]', err.message);
    return new Response(JSON.stringify({ error: "Server error.", details: err.message }), { status: 500, headers: corsHeaders });
  }
});
