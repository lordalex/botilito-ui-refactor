#!/bin/bash
echo "Creating .env.local file from template..."
cat > .env.local << 'EONV'
# Frontend-facing Variables (Public)
NEXT_PUBLIC_SUPABASE_URL="<Your-Supabase-URL-Here>"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<Your-Supabase-Anon-Key-Here>"
EONV
echo "'.env.local' created. Please open it and fill in your Supabase keys."
