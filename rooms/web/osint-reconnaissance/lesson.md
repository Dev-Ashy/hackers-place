# OSINT and Reconnaissance

## Introduction

Every penetration test starts before a single packet is sent. The first phase is **reconnaissance** — and the most important kind is **passive** intelligence gathering: OSINT (Open Source Intelligence). In this room you learn how attackers and defenders find their target's weak spots using public information and smart searching.

## Concept: What is OSINT?

OSINT is information collected from **publicly available sources**:

- Websites and blogs
- Search engines
- Domain registries (WHOIS)
- Social media and forums
- Paste dumps and public breach archives

The crucial rule: you are not touching the target's systems. You are only reading information that is already public. That is what makes it passive — and it is why it is legal to do as part of any engagement.

## Concept: The OSINT process

Treat reconnaissance like a job, not a search binge:

1. **Define the target** — organization, domain names, key people.
2. **Collect** public data from many sources.
3. **Correlate** — join the pieces into one picture (this employee's email shows up on that forum).
4. **Document** — save everything; it becomes the "intelligence" section of your report.

## Concept: Google dorking

Search engines have **operators** that let you find exactly what you want — and that includes things companies did not mean to expose:

```
site:target.com            only that domain
inurl:admin                URLs containing "admin"
intitle:"index of"         open directory listings
filetype:pdf               only PDF files
ext:sql                    SQL files
inurl:php?type=            pages with URL parameters
"@shieldcorp.com"          exact email matches
```

Combine them for precision:

```
site:shieldcorp.com inurl:admin
```

This is how attackers find exposed admin panels, backups, and documents that search engines indexed but the company forgot about.

## Concept: Pivoting on data

One piece of intelligence becomes many. A corporate email found in a paste dump (`alice.chen@shieldcorp.com`) lets an attacker:

- **Phish** — a targeted email that looks legitimate.
- **Credential-stuff** — try that email with reused passwords.
- **Enumerate** — confirm naming conventions for other accounts.

For a defender, the same search tells you what the public already knows about your company — which is exactly what you must clean up.

## Exercise

Work through these steps in the OSINT lab:

1. Read the methodology:
   ```
   cat /home/recon/methodology.txt
   ```
2. Read the dork cheatsheet:
   ```
   cat /home/recon/dork-cheatsheet.txt
   ```
3. Extract the corporate emails from the sample results:
   ```
   grep shieldcorp.com /home/recon/sample-results.txt
   ```
   Notice how a single grep acts like a `site:` search.
4. Capture the flag:
   ```
   cat /home/recon/flag.txt
   ```

## Why this matters

Reconnaissance determines the whole engagement. A tester who finds a forgotten backup or an admin login in public data saves hours of scanning. A defender who knows what attackers can find about them can close those gaps before they are exploited. OSINT skills are core for penetration testers, threat intelligence analysts, and SOC analysts alike.

## Recap

- OSINT is **passive** collection of public information.
- Follow a process: define, collect, correlate, document.
- Search operators (dorks) find exposed files, panels, and data.
- A single public email is a pivot point for phishing and credential attacks.

## Next room

You know how to find a target. Now you will learn how to **map it** — the first active step: host discovery and network discovery. From passive OSINT, you move to active reconnaissance in the **Network Discovery** room.
