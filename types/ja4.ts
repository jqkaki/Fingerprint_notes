export interface JA4Mapping {
  id: string;
  ja4: string;
  application: string;
  library: string;
  device: string;
  os: string;
  label: string;
  notes: string;
  source: string;
  imported_at: string;
}

export interface JA4Lookup {
  id: string;
  created_at: string;
  ja4: string;
  matched: boolean;
  label: string;
}

export interface JA4Database {
  source: {
    name: string;
    url: string;
    imported_at: string;
  };
  mappings: JA4Mapping[];
  lookups: JA4Lookup[];
}

export interface JA4Structure {
  protocol_code: string;
  transport: string;
  tls_version_code: string;
  tls_version: string;
  sni_code: string;
  sni_mode: string;
  cipher_count: number | null;
  extension_count: number | null;
  alpn_code: string;
  alpn: string;
  http_version: string;
  cipher_hash: string;
  extension_hash: string;
  raw_a: string;
  raw_b: string;
  raw_c: string;
  is_valid: boolean;
  issues: string[];
  interpretation: string[];
}

export interface JA4AnalysisResult {
  ja4: string;
  matched: boolean;
  mapping: JA4Mapping | null;
  label: string;
  family: string;
  structure: JA4Structure | null;
  summary: string;
  guidance: string[];
}
