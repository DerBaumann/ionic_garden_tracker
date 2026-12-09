import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js'

@Service()
export class SupabaseService {
  public client = createClient("https://xdxtjsdwzvsjtinadecd.supabase.co", "sb_publishable_xja9jAajsGIE3ghqAoHLcw_PTEf0YVG")
}
