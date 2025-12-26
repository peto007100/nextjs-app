import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hbnazrzohiatgzyfzofm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhibmF6cnpvaGlhdGd6eWZ6b2ZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNjYyODksImV4cCI6MjA4MTk0MjI4OX0.hBdcfIn0wjMfJp3QiwtIk3yDsDplhKi87z4eL7_I7E4'

export const supabase = createClient(supabaseUrl, supabaseKey)