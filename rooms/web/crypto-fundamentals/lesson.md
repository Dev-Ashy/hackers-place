# Crypto Fundamentals

## Introduction

Every HTTPS connection, every VPN, every digital signature runs on cryptography. This room gives you the mental model of how encryption works so that when you later test crypto-related vulnerabilities (weak ciphers, broken TLS, hardcoded secrets), you know exactly what is broken and why.

## Concept: Symmetric encryption

**Symmetric** encryption uses **one key** for both encrypting and decrypting:

```
plaintext + key  -->  ciphertext
ciphertext + key -->  plaintext
```

- Algorithms: AES, ChaCha20.
- It is **fast** and used for the bulk of data.
- The problem: both sides must share the same secret key — how do you deliver it safely?

## Concept: Asymmetric encryption

**Asymmetric** encryption uses a **key pair**:

- A **public key**, which you can give to anyone.
- A **private key**, which you keep secret.

- Encrypt with the *public* key → only the *private* key can decrypt.
- Sign with the *private* key → anyone can verify with the *public* key.

Algorithms: RSA, ECC. Slower than symmetric, but it solves the key-sharing problem.

## Concept: How they combine (TLS)

Real systems use **hybrid** crypto. TLS (the S in HTTPS) does this:

1. Client and server negotiate.
2. The server presents its **certificate**, which contains its public key and proves its identity (signed by a trusted **Certificate Authority**).
3. They use asymmetric crypto to agree on a shared **session key**.
4. All actual data flows using fast symmetric encryption with that session key.

TLS gives you **confidentiality** (encrypted), **integrity** (tamper-proof), and **authentication** (you know who the server is).

## Concept: Base64 is not encryption

**Base64** is an *encoding*, not encryption:

```
hello -> aGVsbG8=
```

It converts binary to readable ASCII so it can travel in emails, URLs, and JSON (JWT tokens). It is completely reversible with `base64 -d`. Mistaking base64 for encryption — and hiding secrets in it — is a classic mistake. Attackers decode it in milliseconds.

## Exercise

Work through these steps in the crypto lab:

1. Encode a file:
   ```
   base64 /home/crypto/encoded.txt
   ```
2. Decode the flag file:
   ```
   base64 -d /home/crypto/flag.enc
   ```
   The decoded text is the flag.
3. Read the symmetric/asymmetric concepts:
   ```
   cat /home/crypto/docs/crypto-basics.txt
   ```
4. Read how TLS works:
   ```
   cat /home/crypto/docs/tls.txt
   ```

## Why this matters

You will meet cryptography constantly:

- **HTTPS everywhere** — and you will test whether it is configured weakly.
- **Hashes of passwords** — from the previous room.
- **JWTs** — signed tokens in API security.
- **Certificates** — stolen or misissued, they break authentication.

And when an "encrypted" flag turns out to be base64, you will recognize it instantly.

## Recap

- Symmetric crypto: one key, fast, key-sharing problem.
- Asymmetric crypto: key pair, solves sharing, slower.
- TLS: asymmetric to agree on a session key, symmetric for the data.
- Certificates + a trusted CA provide authentication.
- Base64 is encoding, not encryption — and trivial to reverse.

## Next room

This completes your Foundations batch. You can operate Linux, read a network, speak HTTP, script, and understand hashes and crypto. The next batch, **OWASP Top 10 Tour**, starts the Web Exploitation core — where you will learn to attack and defend the ten most dangerous web weaknesses.
