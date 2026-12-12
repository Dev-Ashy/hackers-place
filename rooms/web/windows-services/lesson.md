# Windows Services

## Concept: services run as SYSTEM

Windows **services** start at boot and run in the background — typically as **LocalSystem (SYSTEM)**, the highest-privilege account. Service settings live in the registry:

    sc query          (list services)
    sc qc <name>      (query configuration)
    sc config <name> binPath= <path>   (change binary path)
    sc start|stop <name>

## Concept: the unquoted service path

If a service's \`BINARY_PATH_NAME\` contains spaces but is **not quoted**:

    C:\Program Files\Updater\update.exe

Windows tries to resolve the path one token at a time:

    C:\Program.exe          <- tries this FIRST
    C:\Program Files\Updater\update.exe

If an attacker can place a file called \`Program.exe\` in \`C:\\\`, the service will happily run *their* binary as SYSTEM.

## Exercise

1. \`sc query\` — find UpdateSvc.
2. \`sc qc UpdateSvc\` — read the unquoted BINARY_PATH_NAME.
3. \`type /Users/svc_acc/Documents/notes.txt\` — confirm C:\\ is writable.
4. \`echo "payload" > /Program.exe\` — plant the binary.
5. \`sc start UpdateSvc\` — SYSTEM executes your file and the flag appears.

## Defensive guidance

- **Always quote** service binary paths.
- Services directories must not be world-writable.
- Run services under least-privilege service accounts, not SYSTEM, where possible.
- Audit: \`wmic service get name,pathname\` and look for unquoted paths.

## Summary

Unquoted service path + a writable location = the service runs your code as SYSTEM. Quote your paths.

## Next room

Windows Privilege Escalation — combine stored credentials and service misconfigurations.
