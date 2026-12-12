# Vulnerabilities

The vulnerability system models exploitable weaknesses on simulated targets. It has two layers:

1. **Engine vulnerability modules** — `simulation-engine/src/vulns/builtin/` (currently SQL injection).
2. **Vulnerability SDK** — `packages/vulnerability-sdk/` — detectors for sqli, xss, csrf, ssrf, file-upload, command-injection, plus a registry.

## How Vulnerabilities Work

A `VulnerabilityRule` / `VulnerabilityModule` describes:

- **Detection** — patterns that recognize the vulnerability in a request, command, or payload.
- **Exploitation** — steps (`ExploitStep`) that produce an outcome (e.g. flag reveal, auth bypass, data exfiltration).
- **Metadata** — id, name, description, severity.

Vulnerabilities declared in a room's `machine.vulnerabilities[]` (e.g. `vuln-sqli`) can be bound to services (`service.vulnerabilityIds`) and objectives (`objective.type: vulnerability-exploited`).

## Engine Built-in

```ts
import { SqliVulnerability } from '@cyber-arena/simulation-engine';

const vuln = new SqliVulnerability();
```

The SQLi module powers `sqli-login` web-app pages: a request to `/login` interpolates user input into `loginQuery` against `VirtualDatabase`. Input like `' OR 1=1 --` matches the detection rule and yields the dashboard + flag.

## Vulnerability SDK

`@cyber-arena/vulnerability-sdk` ships detectors and a global registry:

```ts
import { globalRegistry, SqlInjectionDetector, XssDetector, CsrfDetector, SsrfDetector, CommandInjectionDetector, FileUploadDetector } from '@cyber-arena/vulnerability-sdk';
import { BaseDetector } from '@cyber-arena/vulnerability-sdk';

globalRegistry.register(new SqlInjectionDetector());
```

Detectors export a module and matching metadata, e.g.:

```ts
import { sqlInjectionMetadata, xssMetadata, csrfMetadata, ssrfMetadata, cmdInjectionMetadata, fileUploadMetadata } from '@cyber-arena/vulnerability-sdk';
```

### Writing a Detector

Extend `BaseDetector`:

```ts
import { BaseDetector, type DetectionContext, type DetectionResult } from '@cyber-arena/vulnerability-sdk';

export class MyVulnDetector extends BaseDetector {
  metadata = {
    id: 'vuln-my-vuln',
    name: 'My Vulnerability',
    description: '…',
    severity: 'high' as const,
    category: 'injection',
  };

  detect(ctx: DetectionContext): DetectionResult {
    // inspect ctx.request / ctx.command / ctx.state
    return { detected: true, confidence: 0.9, evidence: '…' };
  }
}
```

Register it on the registry and reference its id in room machine definitions.

## Severity Levels

`low | medium | high | critical` — used for display and for scoring/achievement weighting.

## Testing Vulnerabilities

The SDK packages run their own test suites (`node --test`). To validate a room's vulnerability end-to-end:

1. Load the room through `RoomEngine`.
2. Send the exploit request/command.
3. Assert the flag is captured or the objective completed.

See `tests/` in both packages for existing patterns (e.g. SQLi login-bypass flows).
