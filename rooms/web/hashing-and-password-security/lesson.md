# Hashing and Password Security

## Introduction

Passwords are everywhere, and most of them are stored badly. This room explains how passwords *should* be stored and how attackers crack the ones that are not. You will compute real hashes and see first-hand why "hash" is not "encryption".

## Concept: What is a hash?

A **cryptographic hash function** takes any input and produces a fixed-length output:

```
sha256("hello")   = 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
sha256("hello!")  = a1997146...   (completely different)
```

Key properties:

1. **One-way** — you cannot "reverse" a hash to recover the input.
2. **Deterministic** — the same input always yields the same hash.
3. **Avalanche** — changing one character changes the entire output.
4. **Collision-resistant** — finding two inputs with the same hash should be infeasible.

A hash is used for **integrity** (did this file change?) and for storing passwords without storing the password itself.

## Concept: Hash vs encryption

- **Encryption** is reversible — with the key you can get the plaintext back. It provides *confidentiality*.
- **Hashing** is one-way — there is no key and no way back. It provides *integrity*.

Saying "we encrypt passwords with MD5" is a common mistake — you hash them, you do not encrypt them.

## Concept: Why a plain hash is not enough

If a website simply stores `sha256(password)`, an attacker with the database can:

- Build a **rainbow table**: a precomputed hash of every common password, then look up hashes.
- Notice that two users with the same password have the same hash — a strong hint.

The fix is **salting**: add random data before hashing.

```
hash(password + random_salt)     salt stored next to the hash
```

Now every user has a different salt, so identical passwords produce different hashes, and precomputed rainbow tables become useless.

## Concept: How cracking works

Tools like **John the Ripper** and **hashcat** brute-force in the simplest way imaginable:

1. Guess a password (from a dictionary or by mutation rules).
2. Hash it (using the same algorithm and salt).
3. Compare to the target hash.
4. Repeat millions of times per second.

That is why `Password123` falls instantly and `v8#Kx!mQ2$pR9@wL` effectively never falls. Length and randomness are everything.

## Exercise

Work through these steps in the hashing lab:

1. Compute a SHA-256 digest:
   ```
   sha256sum /home/sec/integrity/data.txt
   ```
   Notice the 64-character hex digest — that is the fingerprint of the file.
2. Compute an MD5 digest:
   ```
   md5sum /home/sec/hash-demo/sample.txt
   ```
   MD5 is 32 characters and is considered broken for security use.
3. Read the hashing concept:
   ```
   cat /home/sec/docs/hashing.txt
   ```
4. Read the password security guide:
   ```
   cat /home/sec/docs/password-security.txt
   ```
5. Capture the flag:
   ```
   cat /home/sec/docs/flag.txt
   ```

## Why this matters

Every time you see a leaked password database in the news, this is the story: were the passwords salted and hashed with a strong algorithm (bcrypt, Argon2) or stored in plaintext/MD5? As an attacker, knowing hash formats lets you identify and crack them. As a defender, you audit that storage before a breach happens. The Web Exploitation batch will revisit this in the **Cryptographic Failures** room.

## Recap

- A hash is a fixed-length, one-way fingerprint; it is not encryption.
- Hashes prove **integrity**; encryption provides **confidentiality**.
- Unsalted hashes are vulnerable to **rainbow tables**.
- **Salting** defeats precomputation; strong algorithms resist brute force.
- Cracking = guess, hash, compare — done at massive scale.

## Next room

Hashes are one-way. But cryptography has a second side: **encryption**. In **Crypto Fundamentals** you will learn symmetric and asymmetric encryption, TLS, and public key infrastructure.
