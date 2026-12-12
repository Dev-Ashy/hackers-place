# Cyber Security Basics

## Introduction

Welcome to the Cyber Arena academy. You have just joined ShieldCorp as a junior security analyst. Your first task is to complete onboarding by reading the security briefings left on your training workstation. Along the way you will learn the core ideas that every security professional uses every day.

This is a **zero-prior-knowledge** room. Everything you need is explained here, and every command you run is safe inside the simulation.

## Concept: What is cybersecurity?

Cybersecurity is the practice of protecting systems, networks, and data from attack, damage, or unauthorized access. It is not one skill — it is a collection of skills across many **domains**:

- Network security
- Web application security
- Operating system hardening (Linux and Windows)
- Identity and access management
- Incident response and digital forensics
- Governance, risk, and compliance

As you progress through the academy you will touch all of these. This room gives you the vocabulary to understand the rest.

## Concept: The CIA triad

The single most important model in security is the **CIA triad**. Every control you will ever deploy defends one of these three properties:

| Property | Meaning | Example control |
|----------|---------|-----------------|
| **Confidentiality** | Only authorized people can read the data | Encryption, access controls |
| **Integrity** | Data is correct and unmodified | Hashing, digital signatures |
| **Availability** | Authorized users can access data when needed | Redundancy, backups, DDoS protection |

Whenever someone says "this is a security issue", ask yourself: which of the three properties is at risk?

## Concept: Threat actors

An **adversary** is whoever is attacking you. Different adversaries have different skills, budgets, and motives:

- **Nation-state actors** — government sponsored; espionage and sabotage
- **Cybercriminals** — profit driven; ransomware, fraud
- **Hacktivists** — ideology driven; defacement, leaks
- **Insider threats** — employees/contractors; greed, revenge, carelessness
- **Script kiddies** — low skill, use other people's tools

Knowing your adversary tells you which attacks to worry about first.

## Exercise

Work through these steps on the training workstation:

1. Run `whoami` to confirm you are the `analyst` user.
2. Run `ls -la /home/analyst` to see the files in your home directory.
3. Read the CIA triad briefing:
   ```
   cat /etc/shieldcorp/briefings/cia-triad.txt
   ```
4. Read the threat actor briefing and find the `CA{...}` flag:
   ```
   cat /etc/shieldcorp/briefings/threat-actors.txt
   ```
5. Read the flag from your home directory:
   ```
   cat /home/analyst/flag.txt
   ```

**Did you know?** The `cat` command is short for "concatenate" — it prints file contents to the terminal. You will use it constantly.

## Why this matters

Every penetration test report, incident response playbook, and security policy is built on the ideas in this room. When you later learn about a vulnerability like SQL injection, you will recognize it as an **integrity** attack on data, or a **confidentiality** breach when data is stolen. The terminology sticks with you for your entire career — including on the Security+ exam.

## Recap

- Security protects **Confidentiality, Integrity, and Availability**.
- Adversaries differ in **skill, budget, and motive**; your defenses depend on which ones you face.
- Security work is organized into **domains**, and this academy covers them all.
- Basic Linux commands (`whoami`, `ls`, `cat`) are your way to explore a system.

## Next room

In the **Linux Command Line** room you will stop just reading files and start moving around the filesystem like a real operator — permissions, paths, pipes, and redirects. Head there next to continue your onboarding.
