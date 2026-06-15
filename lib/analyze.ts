import type { JA4AnalysisResult, JA4Mapping, JA4Structure } from "../types/ja4.ts";

export function sanitizeJa4(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 256);
}

function parseTwoDigitCount(value: string): number | null {
  return /^\d{2}$/.test(value) ? Number.parseInt(value, 10) : null;
}

function describeAlpn(code: string): string {
  const normalized = code.toLowerCase();
  if (normalized === "h1") return "HTTP/1.1";
  if (normalized === "h2") return "HTTP/2";
  if (normalized === "h3") return "HTTP/3";
  if (normalized === "00") return "No ALPN advertised";
  return code ? `ALPN code ${code}` : "ALPN unknown";
}

function buildInterpretation(args: {
  transport: string;
  tlsVersion: string;
  sniMode: string;
  cipherCount: number | null;
  extensionCount: number | null;
  alpn: string;
}) {
  const notes: string[] = [
    "JA4_b/c are hashes; not reversible."
  ];

  if (args.tlsVersion === "TLS 1.2") {
    notes.push("TLS 1.2. Check client mix.");
  } else if (args.tlsVersion === "TLS 1.3") {
    notes.push("TLS 1.3. Common in browsers and libraries.");
  }

  if (args.transport === "QUIC") {
    notes.push("QUIC transport. Check HTTP/3 expectations.");
  }

  if (args.sniMode === "Domain/SNI present") {
    notes.push("Domain SNI present.");
  } else if (args.sniMode === "IP/no domain style") {
    notes.push("IP/no-domain SNI marker.");
  }

  if (args.cipherCount !== null) {
    if (args.cipherCount <= 3) {
      notes.push("Very small cipher set.");
    } else if (args.cipherCount <= 10) {
      notes.push("Compact cipher set.");
    } else if (args.cipherCount >= 14) {
      notes.push("Broad cipher set.");
    }
  }

  if (args.extensionCount !== null) {
    if (args.extensionCount <= 7) {
      notes.push("Low extension count.");
    } else if (args.extensionCount <= 12) {
      notes.push("Moderate extension count.");
    } else if (args.extensionCount >= 14) {
      notes.push("Rich extension count.");
    }
  }

  if (args.alpn === "No ALPN advertised") {
    notes.push("No ALPN advertised.");
  } else if (args.alpn === "HTTP/2" || args.alpn === "HTTP/3") {
    notes.push(`${args.alpn} ALPN present.`);
  }

  return notes;
}

export function parseJa4Structure(ja4: string): JA4Structure | null {
  const [rawA, rawB, rawC, ...extra] = sanitizeJa4(ja4).split("_");
  if (!rawA || !rawB || !rawC) return null;

  const issues: string[] = [];
  if (extra.length > 0) issues.push("JA4 has more than three underscore-separated parts.");
  if (rawA.length < 10) issues.push("JA4_a is shorter than expected.");
  if (!/^[a-z0-9]+$/i.test(rawA)) issues.push("JA4_a contains unexpected characters.");
  if (!/^[a-f0-9]{12}$/i.test(rawB)) issues.push("JA4_b should usually be a 12-character hexadecimal hash.");
  if (!/^[a-f0-9]{12}$/i.test(rawC)) issues.push("JA4_c should usually be a 12-character hexadecimal hash.");

  const protocolCode = rawA[0] ?? "";
  const tlsCode = rawA.slice(1, 3);
  const sniCode = rawA[3] ?? "";
  const cipherCount = parseTwoDigitCount(rawA.slice(4, 6));
  const extensionCount = parseTwoDigitCount(rawA.slice(6, 8));
  const alpnCode = rawA.slice(8);

  const transport = protocolCode === "q" ? "QUIC" : protocolCode === "t" ? "TCP/TLS" : "Unknown transport";
  const tls_version = tlsCode === "13" ? "TLS 1.3" : tlsCode === "12" ? "TLS 1.2" : `TLS code ${tlsCode || "unknown"}`;
  const sni_mode = sniCode === "d" ? "Domain/SNI present" : sniCode === "i" ? "IP/no domain style" : `SNI mode ${sniCode || "unknown"}`;
  const alpn = describeAlpn(alpnCode);
  const interpretation = buildInterpretation({ transport, tlsVersion: tls_version, sniMode: sni_mode, cipherCount, extensionCount, alpn });

  if (transport === "Unknown transport") issues.push(`Unknown JA4 protocol marker "${protocolCode || "empty"}".`);
  if (cipherCount === null) issues.push("Cipher suite count is not a two-digit number.");
  if (extensionCount === null) issues.push("Extension count is not a two-digit number.");

  return {
    protocol_code: protocolCode,
    transport,
    tls_version_code: tlsCode,
    tls_version,
    sni_code: sniCode,
    sni_mode,
    cipher_count: cipherCount,
    extension_count: extensionCount,
    alpn_code: alpnCode,
    alpn,
    http_version: alpn,
    cipher_hash: rawB,
    extension_hash: rawC,
    raw_a: rawA,
    raw_b: rawB,
    raw_c: rawC,
    is_valid: issues.length === 0,
    issues,
    interpretation
  };
}

export function inferFamily(mapping: JA4Mapping | null): string {
  const text = `${mapping?.label ?? ""} ${mapping?.notes ?? ""}`.toLowerCase();
  if (!text.trim()) return "Unknown";
  if (text.includes("chromium") || text.includes("chrome")) return "Browser: Chromium/Chrome";
  if (text.includes("firefox")) return "Browser: Firefox";
  if (text.includes("safari")) return "Browser: Safari";
  if (text.includes("python")) return "Automation/tooling: Python";
  if (text.includes("go")) return "Automation/tooling: Go";
  if (text.includes("cobalt") || text.includes("sliver") || text.includes("icedid")) return "Threat tooling or malware mapping";
  if (text.includes("vpn")) return "VPN client";
  if (text.includes("iot") || text.includes("bulb") || text.includes("nest") || text.includes("hue")) return "IoT/device";
  if (text.includes("wininet")) return "Windows WinINET";
  return "Known public mapping";
}

export function analyzeJa4(ja4: string, mappings: JA4Mapping[]): JA4AnalysisResult {
  const cleanJa4 = sanitizeJa4(ja4);
  const mapping = mappings.find((item) => item.ja4.toLowerCase() === cleanJa4.toLowerCase()) ?? null;
  const structure = parseJa4Structure(cleanJa4);
  const family = inferFamily(mapping);
  const label = mapping?.label ?? "Unknown JA4";
  const matchedSummary = mapping?.source === "Local custom mapping"
    ? `Local custom match: ${label}.`
    : `Mapped as ${label}.`;

  return {
    ja4: cleanJa4,
    matched: Boolean(mapping),
    mapping,
    label,
    family,
    structure,
    summary: mapping
      ? matchedSummary
      : structure
        ? "No mapping match. Structure decoded."
        : "No mapping match.",
    guidance: [
      "JA4 is context, not verdict.",
      "Correlate with UA, paths, volume, and auth state.",
      mapping ? "Pivot on exact JA4 if unexpected." : "Use structure as context."
    ]
  };
}
