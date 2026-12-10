import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js';

import { environment } from '../../environments/environment';

@Service()
export class SupabaseService {
  public client = createClient(environment.supabaseUrl, environment.supabaseKey);
}
