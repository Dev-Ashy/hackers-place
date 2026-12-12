# Cyber Arena — Product Requirements Document

**Version:** 1.0.0  
**Date:** July 24, 2026  
**Status:** Draft  
**Classification:** Confidential — Internal Use Only  
**Authors:** Cyber Arena Product Team  
**Last Updated:** July 24, 2026

---

## Table of Contents

- [Section 1: Executive Summary](#section-1-executive-summary)
- [Section 2: Competitor Research](#section-2-competitor-research)
- [Section 3: Feature Comparison](#section-3-feature-comparison)
- [Section 4: Room Database](#section-4-room-database)
- [Section 5: User Journeys](#section-5-user-journeys)
- [Section 6: Complete UX Analysis](#section-6-complete-ux-analysis)
- [Section 7: Simulation Engine](#section-7-simulation-engine)
- [Section 8: Room Engine](#section-8-room-engine)
- [Section 9: Learning Engine](#section-9-learning-engine)
- [Section 10: AI Features](#section-10-ai-features)
- [Section 11: Community](#section-11-community)
- [Section 12: Gamification](#section-12-gamification)
- [Section 13: Pain Point Research](#section-13-pain-point-research)
- [Section 14: Our Platform Improvements](#section-14-our-platform-improvements)
- [Section 15: Technical Requirements](#section-15-technical-requirements)
- [Section 16: Product Roadmap](#section-16-product-roadmap)
- [Section 17: Appendices](#section-17-appendices)

---

# Section 1: Executive Summary

## 1.1 Mission

Cyber Arena exists to democratize cybersecurity education by providing the world's most accessible, engaging, and effective hands-on learning platform. We believe that practical skill development should not be gated by expensive hardware, complex setup procedures, or paywalled behind prohibitive pricing. Our mission is to produce job-ready cybersecurity professionals at scale through simulated, gamified, and AI-enhanced learning experiences that mirror real-world scenarios without the real-world risks.

## 1.2 Vision

By 2031, Cyber Arena will be the global standard for cybersecurity skill development — the platform that every aspiring cybersecurity professional starts on, every enterprise uses for team training, and every educator integrates into their curriculum. We envision a world where the global cybersecurity talent gap is significantly narrowed because practical, hands-on training is universally accessible from any device, anywhere, at any time.

## 1.3 Goals

| Goal Category | Objective | Target | Timeline |
|---|---|---|---|
| User Acquisition | Registered users | 500,000 | Year 1 |
| User Acquisition | Registered users | 5,000,000 | Year 3 |
| User Acquisition | Registered users | 25,000,000 | Year 5 |
| Revenue | Annual Recurring Revenue | $2M | Year 1 |
| Revenue | Annual Recurring Revenue | $25M | Year 3 |
| Revenue | Annual Recurring Revenue | $100M | Year 5 |
| Content | Total rooms/labs | 200+ | Year 1 |
| Content | Total rooms/labs | 1,000+ | Year 3 |
| Content | Total rooms/labs | 3,000+ | Year 5 |
| Enterprise | Enterprise customers | 50 | Year 1 |
| Enterprise | Enterprise customers | 500 | Year 3 |
| Enterprise | Enterprise customers | 2,000 | Year 5 |
| Education | University partnerships | 25 | Year 1 |
| Education | University partnerships | 200 | Year 3 |
| Education | University partnerships | 1,000 | Year 5 |
| Satisfaction | Net Promoter Score | 60+ | Year 1 |
| Satisfaction | Net Promoter Score | 75+ | Year 3 |
| Retention | Monthly active users ratio | 40% | Year 1 |
| Retention | Monthly active users ratio | 55% | Year 3 |
| Job Placement | Users reporting job placement | 1,000 | Year 1 |
| Job Placement | Users reporting job placement | 25,000 | Year 3 |

## 1.4 Target Audience

### Persona 1: Career Changer — "The Switcher"

| Attribute | Detail |
|---|---|
| **Name** | Alex Thompson |
| **Age** | 28–42 |
| **Background** | IT support, help desk, sysadmin, or completely non-technical (teacher, accountant, military) |
| **Goal** | Transition into cybersecurity within 6–18 months |
| **Budget** | $50–200/month for education |
| **Available Time** | 10–20 hours/week (evenings, weekends) |
| **Tech Skill Level** | Beginner to intermediate; may have basic Linux/Windows knowledge but no security-specific skills |
| **Motivation** | Higher salary ($75K–$150K+), career growth, intellectual challenge, job security |
| **Pain Points** | Overwhelmed by options, doesn't know where to start, fears wasting money on wrong path, intimidated by advanced platforms like HTB, needs structured guidance |
| **Success Metrics** | Passes CompTIA Security+ or eJPT within 6 months, lands first security role within 12 months |
| **Platform Needs** | Structured learning paths, beginner-friendly rooms with guidance, progress tracking, certification prep, career guidance |
| **Device** | Personal laptop (Windows/Mac), sometimes tablet |
| **Preferred Learning Style** | Structured courses with clear progression, visual demonstrations before hands-on |

### Persona 2: Student — "The Learner"

| Attribute | Detail |
|---|---|
| **Name** | Priya Sharma |
| **Age** | 18–24 |
| **Background** | Computer Science or IT student at university |
| **Goal** | Gain practical skills alongside academic education, build resume, prepare for internships/jobs |
| **Budget** | $0–50/month (student budget constraints) |
| **Available Time** | 15–30 hours/week (flexible schedule) |
| **Tech Skill Level** | Basic programming, networking concepts from coursework, limited practical security experience |
| **Motivation** | Academic credit, employability, CTF competitions, genuine interest in security |
| **Pain Points** | University theory doesn't translate to practice, can't afford expensive platforms, needs portfolio/projects for resume, wants to participate in CTFs but feels unprepared |
| **Success Metrics** | Completes 50+ rooms, participates in CTF, lands internship or junior role |
| **Platform Needs** | Free/affordable tier, gamification, CTF modes, community, portfolio/badge sharing |
| **Device** | University laptop (varies), lab computers |
| **Preferred Learning Style** | Challenge-based, competitive, social learning, gamified |

### Persona 3: Professional Upskiller — "The Climber"

| Attribute | Detail |
|---|---|
| **Name** | Marcus Williams |
| **Age** | 30–50 |
| **Background** | Working SOC analyst, junior pentester, or IT security professional |
| **Goal** | Advance to senior role, specialize (cloud security, appsec, red team), earn advanced certifications (OSCP, CPTS) |
| **Budget** | $100–500/month (employer may partially sponsor) |
| **Available Time** | 5–15 hours/week (limited by work/family) |
| **Tech Skill Level** | Intermediate to advanced; comfortable with Linux, networking, basic exploitation |
| **Motivation** | Career advancement, salary increase ($120K–$200K+), specialization, keeping skills current |
| **Pain Points** | Platforms too basic or too difficult, no advanced content that challenges, needs efficient learning (limited time), wants real-world CVE practice, needs to justify training cost to employer |
| **Success Metrics** | Earns OSCP or CPTS, receives promotion, leads red/blue team engagements |
| **Platform Needs** | Advanced rooms, real CVEs, certification prep, time-efficient learning, progress analytics, enterprise team features |
| **Device** | Work laptop, personal workstation |
| **Preferred Learning Style** | Self-directed, practical, minimal hand-holding, real-world scenarios |

### Persona 4: Enterprise Team — "The Organization"

| Attribute | Detail |
|---|---|
| **Name** | Jennifer Park (CISO), Team of 15–200 analysts |
| **Company Size** | 500–10,000 employees |
| **Industry** | Financial services, healthcare, technology, government |
| **Goal** | Upskill security team, reduce risk through improved team competency, meet compliance requirements |
| **Budget** | $10,000–200,000/year for team training |
| **Available Time** | 4–8 hours/week per team member (during work hours) |
| **Tech Skill Level** | Mixed — junior to senior analysts on same team |
| **Motivation** | Reduce security incidents, pass audits (SOC 2, ISO 27001), reduce turnover through professional development, demonstrate ROI on security investment |
| **Pain Points** | No visibility into team skill gaps, current training is theoretical not practical, hard to measure training ROI, needs compliance reporting, one-size-fits-all training doesn't work for mixed-skill teams |
| **Success Metrics** | Team competency score improves 30%+, fewer security incidents, passes compliance audit, team retention improves |
| **Platform Needs** | Admin dashboard, team management, skill analytics, custom learning paths, compliance reporting, SSO/SAML, LMS integration |
| **Device** | Corporate workstations, enterprise-managed browsers |
| **Preferred Learning Style** | Structured, measurable, compliance-aligned, team-based |

### Persona 5: Educator — "The Instructor"

| Attribute | Detail |
|---|---|
| **Name** | Dr. Robert Chen |
| **Role** | University professor, community college instructor, bootcamp trainer, or corporate trainer |
| **Goal** | Teach cybersecurity effectively, create engaging curriculum, track student progress, reduce administrative overhead |
| **Budget** | Institutional budget ($5,000–50,000/year) or personal budget for small programs |
| **Available Time** | Full-time teaching, needs platform to be efficient |
| **Tech Skill Level** | Advanced in security concepts, moderate in technology tools |
| **Motivation** | Student outcomes, institutional reputation, research opportunities, reducing grading workload |
| **Pain Points** | Creating hands-on labs is extremely time-consuming, managing VM infrastructure is unreliable, no good tools for tracking individual student progress, limited ability to customize labs for specific course objectives, accessibility concerns for diverse learners |
| **Success Metrics** | Student satisfaction scores improve, pass rates on certification exams increase, reduced lab setup time, positive peer reviews |
| **Platform Needs** | Content authoring tools, classroom management, grading tools, assignment system, analytics, LMS integration (Canvas, Blackboard), customization, accessibility |
| **Device** | Desktop workstation, presentation display |
| **Preferred Learning Style** | Needs to provide structured learning with flexibility for customization |

## 1.5 Competitive Advantage — The Simulation Engine

The single most significant differentiator of Cyber Arena is our **Simulation Engine** — a purpose-built virtual environment that replaces traditional VM-based labs with a deterministic, instantly-available simulation layer.

### Why Simulation Instead of Real VMs

| Characteristic | Traditional VMs (HTB, THM) | Cyber Arena Simulation Engine |
|---|---|---|
| **Lab Startup Time** | 2–5 minutes (provisioning, booting) | < 500ms (instant-on) |
| **Infrastructure Cost Per Lab** | $0.05–$0.50/hour per VM | $0.001/session (negligible) |
| **Scalability** | Limited by hypervisor capacity | Virtually unlimited (browser-based) |
| **Consistency** | Variable (network, load issues) | Deterministic (identical every time) |
| **Browser Dependency** | Often requires VPN + desktop app | 100% browser-based |
| **Mobile Support** | Impossible (requires desktop) | Full tablet/mobile support |
| **Offline Capability** | Not possible | Downloadable simulation snapshots |
| **Reset Speed** | 2–5 minutes | Instant reset to initial state |
| **Multi-Machine Labs** | 3–5x cost increase | No additional cost |
| **Tool Support** | Full native tools | Simulated tools with full UX |
| **Resource Limits** | RAM/CPU limited by host | No hardware requirements for user |

### How the Simulation Engine Works

```mermaid
graph TB
    subgraph "User's Browser"
        A[Web Application] --> B[Terminal Emulator]
        A --> C[Browser Simulator]
        A --> D[File Explorer]
        A --> E[Network Topology View]
    end

    subgraph "Simulation Engine Core"
        F[VM Abstraction Layer]
        G[Process Manager]
        H[Network Stack Simulator]
        I[Filesystem Emulator]
        J[Service Orchestrator]
        K[Database Emulator]
    end

    subgraph "Scenario Engine"
        L[State Machine]
        M[Vulnerability Templates]
        N[Flag System]
        O[Event Bus]
    end

    B --> F
    C --> J
    D --> I
    E --> H
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
    L --> G
    L --> H
    L --> I
    M --> L
    N --> O
    O --> L
```

### Key Technical Advantages

1. **Instant Lab Startup (< 500ms):** No VM provisioning, no boot sequences, no waiting. Users click "Start" and are immediately placed in a fully functional simulated environment. This eliminates the #1 complaint across all competitor platforms.

2. **Zero Infrastructure Cost Per Lab:** Unlike HTB and TryHackMe which spend significant capital on cloud VM infrastructure, our simulation engine runs entirely in the user's browser. The cost per lab session is negligible — primarily the compute for state synchronization.

3. **Infinite Scalability:** Since each lab runs in the user's browser, there is no server-side scaling bottleneck. Whether 100 or 100,000 users are active simultaneously, each has their own isolated simulation instance with guaranteed performance.

4. **Deterministic Scenarios:** Every user gets the exact same environment. Services don't crash under load. Network conditions don't vary. Flags are always reachable. This eliminates the frustrating "the machine seems broken" experience common on competitor platforms.

5. **Full Multi-Machine Support:** Simulating a 5-machine Active Directory network costs us the same as a single-machine lab. Competitors charge 3–5x for multi-machine labs due to VM costs.

6. **Cross-Platform Parity:** The simulation engine runs identically on desktop browsers, tablets, and phones. This enables a unique "hacking from your phone" capability that no competitor offers.

7. **Instant Reset:** Users can reset any lab to its initial state with a single click — useful for retrying approaches, exploring different attack paths, or starting fresh after making mistakes.

## 1.6 Long-Term Roadmap (5-Year Vision)

| Year | Phase | Focus Area | Key Milestones |
|---|---|---|---|
| Year 1 | MVP & Launch | Core platform, simulation engine, 200 rooms | Public launch, 500K users, first enterprise clients, seed/Series A funding |
| Year 2 | Foundation | 1,000 rooms, AI features, mobile app | Series B funding, 2M users, 200 enterprise clients, university partnerships |
| Year 3 | Growth | Marketplace, enterprise suite, international | Series C funding, 5M users, 500 enterprise clients, 10+ language support |
| Year 4 | Scale | Advanced AI, white-label, compliance | Profitability path, 10M users, 1,000 enterprise clients, government contracts |
| Year 5 | Dominance | Global standard, ecosystem | 25M users, 2,000 enterprise clients, IPO preparation or strategic partnership |

### Year 1: MVP and Market Entry

- Launch core simulation engine with 200 rooms across 8 domains
- Implement freemium business model (free tier + Pro at $19.99/month)
- Release web application (Next.js 15) with full responsive design
- Build gamification system (XP, levels, achievements, leaderboards)
- Launch 3 certification prep paths (Security+, eJPT, CPTS)
- Onboard 10 beta enterprise customers for early validation
- Achieve 500,000 registered users
- Secure seed round of $5M

### Year 2: Feature Expansion

- Expand to 1,000 rooms across all cybersecurity domains
- Launch AI Tutor and AI Mentor features
- Release native iOS and Android applications
- Implement content authoring SDK for community contributions
- Launch enterprise admin dashboard with team analytics
- Begin LMS integration partnerships (Canvas, Blackboard, Moodle)
- Achieve 2,000,000 registered users
- Secure Series A round of $20M
- Hire to 50+ employees

### Year 3: Market Expansion

- Launch Cyber Arena Marketplace (community-authored rooms)
- Implement offline mode for downloaded labs
- Expand to 3,000 rooms with community contributions
- Launch enterprise white-label solutions
- Achieve SOC 2 Type II and ISO 27001 certification
- International expansion with 10+ language localizations
- Achieve 5,000,000 registered users
- Secure Series B round of $60M
- 200 enterprise clients

### Year 4: Advanced Capabilities

- AI Challenge Generator creating new labs dynamically
- Real-world threat intelligence integration (live CVE feeds)
- Advanced malware analysis and reverse engineering simulations
- Hardware hacking simulation modules
- Vehicle security (CAN bus) simulation
- Government and military training contracts
- Achieve 10,000,000 registered users
- Path to profitability

### Year 5: Global Standard

- 25,000,000+ registered users
- 5,000+ rooms (including 2,000+ community-authored)
- 2,000+ enterprise clients
- White-label platform powering university programs worldwide
- Industry-recognized Cyber Arena certifications
- IPO preparation or strategic acquisition
- Estimated $100M ARR

## 1.7 Business Model

### Freemium Structure

| Tier | Price | Features | Target |
|---|---|---|---|
| **Free** | $0 | 50 rooms, basic progress tracking, community access, 1 concurrent lab, ads | Students, casual learners, try-before-buy |
| **Pro** | $19.99/month ($149.99/year) | All 3,000+ rooms, full gamification, AI hints, unlimited labs, no ads, certificates, priority support | Career changers, serious learners |
| **Team** | $39.99/user/month ($349.99/user/year) | Everything in Pro + admin dashboard, team analytics, custom paths, assignments, compliance reporting, SSO | Small to medium teams (5–50) |
| **Enterprise** | Custom pricing ($29.99–59.99/user/month) | Everything in Team + SAML SSO, custom rooms, dedicated support, SLA, on-premise option, white-label, LMS integration | Large organizations (50+) |
| **Education** | $9.99/student/year (institutional pricing) | All rooms, instructor dashboard, grading tools, assignment system, LMS integration, bulk enrollment | Universities, bootcamps |

### Revenue Streams

| Stream | Year 1 | Year 2 | Year 3 | Year 5 |
|---|---|---|---|---|
| Pro Subscriptions | $800K | $5M | $15M | $40M |
| Enterprise Contracts | $400K | $3M | $10M | $35M |
| Education Licensing | $100K | $1M | $4M | $10M |
| Marketplace (30% cut) | $0 | $200K | $2M | $8M |
| Certification Fees | $50K | $500K | $2M | $5M |
| Training/Consulting | $100K | $500K | $1M | $2M |
| **Total ARR** | **$1.45M** | **$10.2M** | **$34M** | **$100M** |

### Pricing Philosophy

Our pricing is designed to be:
1. **Accessible:** Free tier is genuinely useful (not crippled), enabling organic growth
2. **Competitive:** Pro tier undercuts HTB Pro ($20.50/mo) and PentesterLab ($16.67/mo)
3. **Value-Based:** Enterprise pricing tied to measurable outcomes (team competency scores)
4. **Scalable:** Volume discounts for enterprise encourage larger deployments

## 1.8 SWOT Analysis

### Strengths

| Strength | Impact | Competitive Moat |
|---|---|---|
| Simulation Engine (instant labs) | Eliminates #1 user pain point; enables mobile/tablet access | Hard to replicate — requires significant R&D investment |
| Zero marginal cost per lab | Enables aggressive free tier and low pricing | Fundamental business model advantage |
| Deterministic environments | Consistent quality, no "broken machine" complaints | Technical architecture advantage |
| Browser-based (no VPN needed) | Accessible from any device, any network | UX advantage |
| AI-powered learning | Personalized, adaptive experience | Data network effect — improves with more users |
| Integrated tool suite | Terminal + Browser + Burp Lite + Files in one view | Product cohesion advantage |
| Multi-machine at no extra cost | AD labs, network scenarios at no additional cost | Cost structure advantage |
| Gamification engine | Drives engagement and retention | Engagement moat |

### Weaknesses

| Weakness | Mitigation | Timeline |
|---|---|---|
| New brand with no recognition | Aggressive content marketing, free tier, influencer partnerships | 12–18 months to build awareness |
| Simulation fidelity vs real VMs | Continuous improvement; hybrid mode for advanced users | Ongoing R&D |
| Smaller initial content library | Launch with 200 high-quality rooms; community content program | Year 1: 200, Year 2: 1,000 |
| No existing community | Discord community, Reddit presence, CTF events, referral program | 6–12 months to build |
| Unproven at enterprise scale | Beta program with 10 enterprises; case studies | Year 1 |
| AI features require training data | Start with rule-based hints; collect data for ML models | Year 1: rules, Year 2: ML |
| Simulation limits (not real exploitation) | Clearly position as training tool; add "real VM" option for advanced | Year 2–3 |

### Opportunities

| Opportunity | Impact | Strategy |
|---|---|---|
| 3.5M unfilled cybersecurity jobs globally | Massive demand for accessible training | Position as the on-ramp to cybersecurity careers |
| Enterprise training budget growth ($10B+ market) | High-value contracts | Enterprise sales team, compliance features |
| University adoption of cyber programs | Institutional licensing at scale | Education partnerships, LMS integration |
| AI/ML in education | Personalized learning at scale | Invest in AI R&D early |
| Government cybersecurity mandates | Compliance-driven training requirements | FedRAMP, NIST framework alignment |
| Mobile-first markets (Africa, SE Asia, India) | Large underserved populations | Mobile optimization, offline mode, regional pricing |
| Content creator economy | Scalable content growth | Marketplace with revenue sharing |
| Remote work normalization | Training accessible anywhere | Cloud-native, browser-based advantage |

### Threats

| Threat | Severity | Mitigation |
|---|---|---|
| HTB/THM add simulation features | High | Speed to market; patent key innovations; build community moat |
| New competitor with similar approach | Medium | First-mover advantage; continuous innovation; patent portfolio |
| AI makes manual hacking obsolete | Low (10+ years) | Platform evolves with industry; AI as feature not replacement |
| Economic downturn reducing training budgets | Medium | Strong free tier maintains users; value-based pricing for enterprise |
| Content piracy / account sharing | Medium | Technical measures; pricing that reduces incentive; value-added services |
| Regulatory changes (data privacy) | Low | Privacy-first architecture; GDPR/CCPA compliance from day one |
| Platform risk (browser API changes) | Low | Standards-based implementation; progressive enhancement |
| User resistance to simulation over real VMs | Medium | Hybrid mode option; demonstrate equivalence; user education |

### SWOT Strategic Implications

```mermaid
graph LR
    subgraph "SO Strategies — Maximize Strengths + Opportunities"
        SO1[Simulation Engine + Remote Work = Global Accessibility]
        SO2[Zero Cost Labs + 3.5M Job Gap = Massive Free Tier Growth]
        SO3[AI Features + Enterprise = Premium Enterprise Pricing]
        SO4[Browser-based + Mobile Markets = Emerging Market Penetration]
    end

    subgraph "WO Strategies — Overcome Weaknesses + Opportunities"
        WO1[New Brand + Content Marketing = Build Awareness Fast]
        WO2[Small Library + Community = Marketplace Growth]
        WO3[Unproven Enterprise + Beta Program = Early Case Studies]
    end

    subgraph "ST Strategies — Use Strengths vs Threats"
        ST1[Simulation Engine Patents = Defend Against Copycats]
        ST2[Free Tier = Neutralize Competitor Improvements]
        ST3[Instant Labs = Superior UX Regardless of Competition]
    end

    subgraph "WT Strategies — Minimize Weaknesses vs Threats"
        WT1[No Community + Piracy Risk = Value-Added Services]
        WT2[New Brand + Economic Risk = Lean Operations + Strong Free Tier]
    end
```

---

# Section 2: Competitor Research

## 2.1 TryHackMe

| Attribute | Detail |
|---|---|
| **Founded** | 2018, London, UK |
| **Founders** | Ashley Thomas, Ben Spring |
| **Users** | 3,000,000+ registered |
| **URL** | tryhackme.com |
| **Funding** | Series A ($10M, 2021) |

### Target Audience
Beginners and career changers entering cybersecurity. Strong appeal to non-technical backgrounds due to extreme hand-holding approach.

### Pricing (2026)

| Plan | Monthly | Annual | Student Annual |
|---|---|---|---|
| Free | $0 | $0 | $0 |
| Premium | $16.99/mo | $10.50/mo ($126/yr) | ~$8/mo ($100/yr) |
| Business | Custom | Custom | — |
| Education | $25/seat/mo | Custom | — |

### Learning Methodology
Step-by-step guided rooms with explanations before each task. Tasks are prescriptive: "Run this command, paste the answer." Learning paths provide structured progression from beginner to advanced.

### Strengths
1. **Extreme beginner-friendliness** — Assumes zero prior knowledge; explains every concept
2. **Browser-based AttackBox** — No local setup required
3. **Structured learning paths** — Clear progression from absolute basics to advanced topics
4. **Gamification** — XP, streaks, badges drive engagement
5. **Blue team content** — Stronger than HTB for defensive security
6. **Certifications** — Jr Penetration Tester cert gaining recognition
7. **Community** — Active Discord, forums, writeups

### Weaknesses
1. **Guidance paradox** — Too much hand-holding creates dependency; users can't think independently
2. **1-hour free AttackBox** — Severely limits free tier usability
3. **Variable content quality** — User-submitted rooms vary in accuracy and depth
4. **Machine instability** — Frequent disconnects, broken services, outdated rooms
5. **Limited advanced content** — Rooms feel shallow for experienced practitioners
6. **Price increases** — Monthly price rose from $14 to $16.99 in 2025
7. **Certification recognition** — Certs carry less weight than OSCP/CPTS

### What Users Love
- "The secret is that there's minimal barrier between being a beginner and starting to learn"
- "The walkthrough rooms are very well structured"
- "The progression from easy to hard provides a solid learning curve"
- Great for absolute beginners who feel intimidated by other platforms

### What Users Hate
- "Frequent problems with machines — disconnects, unstable connections"
- "Older rooms where the machines are not properly set up"
- "Labs constantly have bugs that cause you to not be able to progress"
- "Focusing more on Blue Team content — lack of innovation for Red Teamers"

---

## 2.2 Hack The Box

| Attribute | Detail |
|---|---|
| **Founded** | 2017, London, UK |
| **Founders** | Haris Pylaropoulos, Jack Rainer |
| **Users** | 3,000,000+ members |
| **URL** | hackthebox.com |
| **Funding** | Series C ($85M, 2023) |

### Target Audience
Intermediate to advanced cybersecurity practitioners. Professionals preparing for OSCP/CPTS, experienced pentesters sharpening skills.

### Pricing (2026)

| Plan | Monthly | Annual | Notes |
|---|---|---|---|
| Free | $0 | $0 | Active machines only, limited |
| VIP+ | $25/mo | $223/yr | Only paid tier (VIP discontinued Oct 2025) |
| Pro Labs | $49/mo | $490/yr | Enterprise-level training |

### Learning Methodology
Challenge-based. Users receive a target machine IP with minimal guidance. Figure it out yourself. Community writeups available after machine retirement. Academy provides structured modules.

### Strengths
1. **High-quality, challenging content** — Realistic penetration testing scenarios
2. **Strong community** — 3M+ members, active forums, ippsec walkthroughs
3. **Certifications gaining recognition** — CPTS accepted by some employers as OSCP alternative
4. **Fresh content** — New machines released weekly
5. **Enterprise features** — Pro Labs, Dedicated Labs, CTF events
6. **Multi-domain coverage** — Web, crypto, forensics, AD, cloud

### Weaknesses
1. **Very hard for beginners** — Assumes baseline knowledge many don't have
2. **Complex pricing** — Cubes system for Academy is confusing; fragmented products
3. **VIP plan discontinued** — Forced everyone to $25/mo VIP+
4. **Server load issues** — Peak hour performance problems
5. **Inconsistent difficulty curve** — Some machines way harder than their rating suggests
6. **Academy spin-up time** — "Spending more time spinning up than doing the module"
7. **Separate products** — Labs, Academy, Pro Labs all have separate pricing

### What Users Love
- "When it comes to anything cybersecurity, HTB is my favorite training platform"
- "The variety of content is incredible"
- "Academy modules go in depth — not purely text, accompanied by challenging practices"
- "Sets the standard for cybersecurity training"

### What Users Hate
- "The Cubes system is unnecessarily complex"
- "Older machines have outdated exploits and limited hints"
- "The CPTS certification lacks something between the path and the exam"
- "Startup time for boxes — feels like spending more time spinning up than doing the module"

---

## 2.3 Hack The Box Academy

### Overview
Separate structured learning product from HTB Labs. Text-heavy modules with hands-on exercises. Job Role Paths (Penetration Tester, etc.). Cubes-based pricing.

### Pricing
- Cubes: ~$8 per module on average
- Full Penetration Tester path: $200–500+ total
- Silver Annual: $96/yr (student)
- Gold Annual: Higher tier with more features

### Strengths
- Structured, high-quality content
- Practical exercises within each module
- Certifications (CPTS, CWEE, CDSA) are industry-respected
- Job Role Paths provide clear direction

### Weaknesses
- Confusing Cubes pricing system
- Expensive for full paths
- Text-heavy without video content
- Long module spin-up times
- Separate from HTB Labs (requires different subscription)

---

## 2.4 PortSwigger Web Security Academy

| Attribute | Detail |
|---|---|
| **Founded** | 2008 (PortSwigger), Academy launched ~2019 |
| **Company** | PortSwigger Ltd, UK |
| **Users** | 70,000+ security professionals use Burp Suite |
| **URL** | portswigger.net/web-security |
| **Pricing** | 100% FREE |

### Target Audience
Web application security practitioners, from beginners to experts. Anyone learning web hacking.

### Learning Methodology
Theory articles followed by interactive labs. Three difficulty tiers: Apprentice, Practitioner, Expert. Labs use Burp Suite Community Edition (free) or Professional (£400/yr).

### Strengths
1. **Completely free** — All content and labs at zero cost
2. **Best web security content available** — Authored by Dafydd Stuttard (WAHH author)
3. **Hundreds of labs** — Comprehensive OWASP Top 10 coverage and beyond
4. **Real Burp Suite integration** — Industry-standard tool built into the learning
5. **Constantly updated** — New labs added regularly, reflects latest vulnerabilities
6. **Mystery labs** — Challenge mode with no hints about vulnerability type
7. **Career certificates** — Prove skills to employers

### Weaknesses
1. **Web security only** — No networking, forensics, malware, or other domains
2. **Requires Burp Suite** — Professional edition costs £400/yr for full features
3. **No gamification** — No XP, levels, badges, or progression system
4. **No other cybersecurity topics** — Platform is single-domain
5. **No community features** — No forums, discussions, or social features
6. **No AI assistance** — No hints beyond official solutions
7. **No enterprise features** — Individual-focused

### What Users Love
- "Widely regarded as the best free resource for learning web application security"
- "The labs are real, the explanations are honest, the content updates regularly"
- "Curriculum is broader than any paid web AppSec course at any price point"

---

## 2.5 OverTheWire

| Attribute | Detail |
|---|---|
| **Founded** | ~2006 |
| **URL** | overthewire.org |
| **Pricing** | 100% Free |

### Target Audience
Beginners learning Linux/command line fundamentals through wargames.

### Learning Methodology
Progressive wargames (Bandit → Natas → Leviathan → etc.). Each level requires finding a password to access the next. Learn by doing.

### Strengths
1. **Free** — All content accessible at no cost
2. **Excellent for fundamentals** — Bandit teaches Linux commands organically
3. **Fun progressive difficulty** — Each level builds on previous
4. **No account required** — Jump straight in
5. **Timeless content** — Core concepts don't age

### Weaknesses
1. **Dated UI** — Looks like a 2005 website
2. **Terminal-only** — No browser-based labs
3. **No progress tracking** — No certificates, gamification, or analytics
4. **Limited scope** — Linux and web basics only
5. **No guidance** — Figure it out yourself
6. **Community-driven maintenance** — Inconsistent updates

---

## 2.6 Root-Me

| Attribute | Detail |
|---|---|
| **Founded** | 2007, France |
| **URL** | root-me.org |
| **Pricing** | Free tier + PRO subscription |

### Target Audience
French-speaking cybersecurity enthusiasts, CTF players.

### Strengths
1. **400+ challenges** across multiple categories
2. **Community-contributed** — Open challenge submission
3. **Used by French intelligence services** (DGSE recruitment CTFs)
4. **Good variety** — Web, crypto, forensics, networking, steganography

### Weaknesses
1. **French-focused** — Limited English content
2. **Dated UI** — Navigation is confusing
3. **No structured learning** — CTF challenges only
4. **No gamification** — Basic scoring system
5. **No browser-based labs** — Requires local tools

---

## 2.7 VulnHub

| Attribute | Detail |
|---|---|
| **URL** | vulnhub.com |
| **Pricing** | 100% Free |

### Target Audience
Intermediate to advanced practitioners wanting realistic VM practice.

### Strengths
1. **Free downloadable VMs** — Large library of vulnerable machines
2. **Realistic scenarios** — Community-created, diverse attack surfaces
3. **No restrictions** — Practice as long as you want

### Weaknesses
1. **Requires VirtualBox/VMware** — Local setup needed
2. **No guidance** — Find your own attack path
3. **No progress tracking** — No gamification or analytics
4. **VM quality varies** — Some machines don't work properly
5. **Resource-heavy** — Requires significant local hardware
6. **No browser access** — Desktop-only

---

## 2.8 PicoCTF

| Attribute | Detail |
|---|---|
| **Founded** | 2013, Carnegie Mellon University |
| **URL** | picoctf.org |
| **Pricing** | 100% Free |

### Target Audience
High school and college students, CTF beginners.

### Strengths
1. **University-backed** — Academic credibility
2. **Annual competition** — Engaging CTF format
3. **Beginner-friendly** — Designed for first-time CTF players
4. **Year-round platform** — Practice between competitions

### Weaknesses
1. **Limited scope** — Basic challenges only
2. **Competition structure** — Not self-paced learning
3. **Not for professionals** — Too basic for experienced practitioners
4. **Seasonal content** — New challenges mainly during competition period

---

## 2.9 OWASP Juice Shop

| Attribute | Detail |
|---|---|
| **Maintainer** | OWASP Foundation |
| **URL** | owasp-juice.shop |
| **Pricing** | 100% Free (open source) |

### Target Audience
Developers and security practitioners learning modern web vulnerabilities.

### Strengths
1. **Realistic modern web app** — Node.js/Angular, real-world patterns
2. **OWASP-aligned** — Maps directly to OWASP Top 10
3. **Open source** — Customizable, extensible
4. **365+ challenges** — From basic to expert
5. **Good documentation** — Detailed vulnerability explanations

### Weaknesses
1. **Single application focus** — Only one app to hack
2. **Requires local setup** — Docker or Node.js installation
3. **Not a learning platform** — No structured curriculum
4. **No progress tracking** — Manual challenge tracking
5. **Developer-focused** — Not for general cybersecurity learners

---

## 2.10 DVWA (Damn Vulnerable Web Application)

| Attribute | Detail |
|---|---|
| **URL** | github.com/digininja/DVWA |
| **Pricing** | 100% Free (open source) |

### Target Audience
Beginners learning web application security basics.

### Strengths
1. **Simple** — PHP/MySQL, easy to set up
2. **Adjustable difficulty** — Low, Medium, High, Impossible
3. **Well-known** — Industry standard teaching tool
4. **Wide topic coverage** — SQLi, XSS, CSRF, command injection, file inclusion

### Weaknesses
1. **Dated technology** — PHP, no modern frameworks
2. **Single app focus** — Only basic web vulnerabilities
3. **No learning structure** — Just a vulnerable app
4. **No progress tracking** — Manual tracking
5. **Unrealistic** — Doesn't reflect modern application architecture

---

## 2.11 Metasploitable 1/2/3

| Attribute | Detail |
|---|---|
| **Maintainer** | Rapid7 (MS2), TrustedSec (MS3) |
| **Pricing** | 100% Free |

### Target Audience
Intermediate to advanced practitioners practicing exploitation techniques.

### Strengths
1. **Industry standard** — Widely used for exploitation practice
2. **Multiple attack vectors** — Network, web, services
3. **Realistic** — Deliberately vulnerable real OS configurations
4. **Multi-machine** — Metasploitable 3 includes Windows

### Weaknesses
1. **Requires VM setup** — VirtualBox/VMware needed
2. **No guidance** — Self-directed exploitation only
3. **No progress tracking** — No gamification
4. **Aging technology** — MS2 dates to 2012
5. **Resource-heavy** — Requires significant local hardware

---

## 2.12 PentesterLab

| Attribute | Detail |
|---|---|
| **URL** | pentesterlab.com |
| **Pricing** | Free exercises + PRO at $199.99/year |

### Target Audience
Web application security professionals wanting deep CVE and code review training.

### Strengths
1. **700+ labs built on real CVEs** — Actual production vulnerabilities
2. **Code review training** — Unique focus on finding vulns in source code
3. **Video walkthroughs** — 700+ deep-dive videos
4. **Manual exploitation focus** — Not tool-dependent
5. **Expert support** — Gets you unstuck without spoiling

### Weaknesses
1. **Expensive** — $200/year for full access
2. **Web-focused** — Limited non-web content
3. **Smaller community** — Less community interaction
4. **Text-heavy** — No interactive exercises beyond labs
5. **Limited gamification** — Basic progression system

---

## 2.13 Other Notable Platforms

### CyberDefenders
- **Focus:** Blue team / DFIR
- **Model:** CTF-style challenges
- **Strength:** Defensive security specialization
- **Weakness:** Niche audience, limited guided learning

### Blue Team Labs Online (BTLO)
- **Focus:** Defensive security scenarios
- **Model:** Free + paid scenarios
- **Strength:** Practical blue team exercises
- **Weakness:** Limited content volume

### RangeForce
- **Focus:** Enterprise cybersecurity training
- **Model:** Enterprise SaaS
- **Strength:** Team-based learning, compliance features
- **Weakness:** Enterprise pricing only, not individual-friendly

### Immersive Labs
- **Focus:** Enterprise hands-on cyber skills
- **Model:** Enterprise SaaS
- **Strength:** Comprehensive enterprise platform, skill assessments
- **Weakness:** Enterprise pricing, complex implementation

### INE (eLearnSecurity)
- **Focus:** Professional certifications (eJPT, eCPPT, eCPTX)
- **Model:** $249/year
- **Strength:** Recognized certifications, structured paths
- **Weakness:** Expensive, platform feels dated

### LetsDefend
- **Focus:** SOC analyst training
- **Model:** Free + paid plans
- **Strength:** SOC-specific, blue team focused
- **Weakness:** Limited scope, smaller content library

---

# Section 3: Feature Comparison

## 3.1 Complete Feature Matrix

| Feature | Cyber Arena | TryHackMe | HTB Labs | HTB Academy | PortSwigger | OverTheWire | Root-Me | PentesterLab | PicoCTF |
|---|---|---|---|---|---|---|---|---|---|
| **Free Tier** | ✅ 50 rooms | ✅ Limited rooms | ✅ Active machines | ✅ Limited | ✅ All content | ✅ All content | ✅ Some challenges | ✅ Some exercises | ✅ All content |
| **Monthly Price** | $19.99 | $16.99 | $25 | Cubes-based | Free | Free | Free/Pro | $16.67/mo | Free |
| **Annual Price** | $149.99 | $126 | $223 | $96+ | Free | Free | Free/Pro | $199.99 | Free |
| **Learning Paths** | ✅ AI-adaptive | ✅ 12+ paths | ❌ | ✅ Job Role Paths | ✅ Topic paths | ❌ | ❌ | ❌ Tracks | ❌ |
| **Rooms/Labs** | 200+ (growing) | 750+ | 200+ machines | 200+ modules | 300+ labs | ~30 levels | 400+ challenges | 700+ labs | Seasonal |
| **Browser Terminal** | ✅ Full simulation | ✅ AttackBox | ✅ Pwnbox | ✅ In-browser | ⚠️ Burp only | ❌ | ❌ | ❌ | ❌ |
| **Browser Browser** | ✅ Built-in browser | ⚠️ AttackBox only | ⚠️ Pwnbox only | ❌ | ⚠️ Burp only | ❌ | ❌ | ❌ | ❌ |
| **Burp Suite Integration** | ✅ Burp Lite built-in | ❌ | ❌ | ❌ | ✅ Native | ❌ | ❌ | ❌ | ❌ |
| **File Explorer** | ✅ Visual filesystem | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Network Topology View** | ✅ Visual map | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Certificates** | ✅ Skill-based | ✅ Completion-based | ✅ Completion | ✅ CPTS/CWEE | ✅ Career certs | ❌ | ❌ | ❌ | ❌ |
| **Gamification (XP)** | ✅ Deep system | ✅ Basic XP | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Levels** | ✅ 1-100 | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Badges/Achievements** | ✅ 100+ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Daily Streaks** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Leaderboards** | ✅ Global + friends | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ Rankings | ❌ | ✅ Competition |
| **AI Tutor** | ✅ Context-aware | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **AI Hints** | ✅ Adaptive | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Community Forums** | ✅ Built-in | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Teams/Enterprise** | ✅ Full suite | ✅ Business | ✅ Enterprise | ✅ Enterprise | ❌ | ❌ | ❌ | ✅ Enterprise | ❌ |
| **Admin Dashboard** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Analytics** | ✅ Skill-based | ✅ Basic | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Hints System** | ✅ Progressive + AI | ✅ Static hints | ⚠️ Community | ❌ | ❌ | ❌ | ❌ | ⚠️ Support | ❌ |
| **Progress Tracking** | ✅ Skills + rooms | ✅ Rooms + paths | ✅ | ✅ | ✅ Basic | ❌ | ✅ Basic | ✅ | ✅ Basic |
| **Notes System** | ✅ In-room notes | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Bookmarks** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Search** | ✅ Global + room | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ |
| **Mobile App** | ✅ Responsive + PWA | ⚠️ Limited | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Offline Mode** | ✅ Downloadable | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **API Access** | ✅ Full REST API | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Content Authoring SDK** | ✅ Room SDK | ⚠️ Custom rooms | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **LMS Integration** | ✅ Canvas/Blackboard | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **SSO/SAML** | ✅ Enterprise | ✅ Business | ✅ Enterprise | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Accessibility (WCAG)** | ✅ AAA target | ⚠️ Basic | ⚠️ Basic | ⚠️ Basic | ⚠️ Basic | ❌ | ❌ | ❌ | ❌ |
| **Real CVE Practice** | ✅ CVE rooms | ⚠️ Some rooms | ⚠️ Some machines | ⚠️ Some modules | ✅ | ❌ | ⚠️ Some | ✅ | ❌ |
| **Code Review Labs** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Multi-Machine Labs** | ✅ No extra cost | ⚠️ Limited | ⚠️ Pro Labs | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Instant Lab Startup** | ✅ <500ms | ❌ 2-5 min | ❌ 2-5 min | ⚠️ Variable | ✅ Quick | N/A | N/A | ✅ Quick | N/A |
| **Lab Reset** | ✅ Instant | ⚠️ Manual | ⚠️ Manual | ❌ | ✅ Quick | N/A | N/A | ✅ | N/A |
| **CTF Events** | ✅ Platform-hosted | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ Annual |
| **Writeup Repository** | ✅ | ✅ Community | ✅ Community | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Mentorship** | ✅ AI + peer | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Career Guidance** | ✅ Skill-to-job mapping | ✅ Basic | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Certification Prep** | ✅ Security+, eJPT, CPTS | ✅ Jr PenTester | ❌ | ✅ CPTS/CWEE | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Video Content** | ✅ Embedded videos | ⚠️ Some rooms | ❌ | ⚠️ Some | ❌ | ❌ | ❌ | ✅ 700+ | ❌ |
| **Spaced Repetition** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Adaptive Difficulty** | ✅ AI-driven | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Collaborative Hacking** | ✅ Real-time teams | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Performance (Lab Start)** | <500ms | 2-5 min | 2-5 min | Variable | <2s | N/A | N/A | <2s | N/A |
| **Customization** | ✅ Themes, terminal styles | ⚠️ Limited | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## 3.2 Pricing Comparison

| Platform | Free | Monthly | Annual | Enterprise | Education |
|---|---|---|---|---|---|
| **Cyber Arena** | 50 rooms, 1 lab | $19.99 | $149.99 | $29.99-59.99/user/mo | $9.99/student/yr |
| **TryHackMe** | Limited rooms, 1hr AB | $16.99 | $126 | Custom | $25/seat/mo |
| **HTB Labs** | Active machines only | $25 | $223 | Custom | — |
| **HTB Academy** | Limited modules | Cubes-based | $96+ student | Custom | Custom |
| **PortSwigger** | All content | Free | Free | — | — |
| **PentesterLab** | Some exercises | $16.67 | $199.99 | Custom | — |
| **INE** | Limited | $24.99 | $249 | Custom | Custom |

---

# Section 4: Room Database

## A. FUNDAMENTALS

### A1. Linux Basics

| Attribute | Detail |
|---|---|
| **Purpose** | Teach Linux command-line navigation, file management, permissions, users, processes, and networking |
| **Difficulty** | Easy |
| **Estimated Time** | 4-6 hours total (across 5-8 rooms) |
| **Prerequisites** | None |
| **Target Rooms** | 8-10 rooms |

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| Linux Filesystem Navigation | Navigate directories, understand path hierarchy | `ls`, `cd`, `pwd`, `find`, `tree` | Terminal | Filesystem navigation |
| File Permissions & Ownership | Read/set permissions, manage ownership | `chmod`, `chown`, `ls -la`, `umask` | Terminal | Permission management |
| Users & Groups | Create/manage users, group membership | `useradd`, `usermod`, `groupadd`, `id`, `whoami` | Terminal | User administration |
| Process Management | View, manage, kill processes | `ps`, `top`, `kill`, `nice`, `nohup`, `bg`, `fg` | Terminal | Process control |
| Text Processing | Search, transform, analyze text files | `grep`, `sed`, `awk`, `cut`, `sort`, `uniq`, `wc` | Terminal | Text manipulation |
| Linux Networking | Configure and debug network settings | `ifconfig`, `ip`, `ss`, `netstat`, `ping`, `traceroute` | Terminal | Network diagnostics |
| Package Management | Install, update, remove software | `apt`, `yum`, `dpkg`, `rpm` | Terminal | Software management |
| Shell Scripting Basics | Write basic bash scripts | Variables, loops, conditionals, functions | Bash | Scripting |

**Common Mistakes:**
- Confusing `~` (home) with `/` (root)
- Not understanding relative vs absolute paths
- Forgetting to `chmod +x` scripts
- Using `rm -rf` without verifying path

**Assessment Strategy:**
- Practical exercises: "Navigate to /var/log and find the last 10 lines of syslog"
- Quiz questions on permission notation (rwxr-xr--)
- Script writing challenges

**Real-World Applications:**
- Every Linux server administration task
- Penetration testing (shell access)
- Incident response (log analysis)
- DevOps and cloud management

### A2. Windows Basics

| Attribute | Detail |
|---|---|
| **Purpose** | Teach Windows command line (CMD/PowerShell), file system, registry, services, and user management |
| **Difficulty** | Easy-Medium |
| **Estimated Time** | 4-6 hours |
| **Prerequisites** | None |
| **Target Rooms** | 6-8 rooms |

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| Windows CMD Basics | Navigate filesystem, manage files | `dir`, `cd`, `type`, `copy`, `del`, `mkdir` | CMD | Windows CLI |
| PowerShell Fundamentals | Object-oriented shell scripting | `Get-Process`, `Set-Item`, `管道`, `Where-Object` | PowerShell | PowerShell |
| Windows File System | Understand NTFS, permissions, MFT | `icacls`, `takeown`, `cipher` | CMD/PowerShell | File system |
| Windows Registry | Navigate, read, modify registry | `reg query`, `reg add`, `regedit` | CMD | Registry |
| Windows Services | View, start, stop, configure services | `sc`, `Get-Service`, `net start/stop` | CMD/PowerShell | Service management |
| Windows Users & Groups | Manage local users, groups, privileges | `net user`, `net localgroup`, `whoami /priv` | CMD | User administration |

### A3. Networking Fundamentals

| Attribute | Detail |
|---|---|
| **Purpose** | Teach OSI model, TCP/IP, DNS, DHCP, HTTP/S, subnetting, and network troubleshooting |
| **Difficulty** | Easy-Medium |
| **Estimated Time** | 6-8 hours |
| **Prerequisites** | None |
| **Target Rooms** | 8-10 rooms |

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| OSI Model Deep Dive | Understand 7 layers and their security implications | Conceptual | Diagrams | Network theory |
| TCP/IP Fundamentals | IP addressing, subnetting, routing | `ping`, `traceroute`, `ipcalc` | Terminal | IP networking |
| DNS Deep Dive | DNS resolution, records, attacks | `dig`, `nslookup`, `host` | Terminal | DNS |
| DHCP Analysis | DHCP process, spoofing concepts | `dhclient`, packet capture | Wireshark | DHCP |
| HTTP/HTTPS Deep Dive | Request/response, headers, cookies, TLS | `curl`, browser DevTools | Browser/curl | Web protocols |
| Subnetting Practice | Calculate subnets, CIDR notation | Manual calculation | Calculator | Subnetting |
| Network Troubleshooting | Diagnose connectivity issues | `ping`, `traceroute`, `nslookup`, `netstat` | Terminal | Troubleshooting |

## B. RECONNAISSANCE

### B1. Nmap

| Attribute | Detail |
|---|---|
| **Purpose** | Master network scanning, host discovery, port scanning, service detection, and NSE scripts |
| **Difficulty** | Easy-Medium |
| **Estimated Time** | 6-8 hours |
| **Prerequisites** | Networking Fundamentals |
| **Target Rooms** | 6-8 rooms |

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| Nmap Basics | Host discovery, basic port scan | `nmap 10.10.10.10`, `nmap -sV`, `nmap -A` | Nmap | Scanning |
| Port Scanning Techniques | TCP SYN, connect, UDP, NULL, Xmas, FIN | `nmap -sS`, `nmap -sT`, `nmap -sU` | Nmap | Scan types |
| Service Detection | Version detection, OS fingerprinting | `nmap -sV -O`, `nmap --version-intensity` | Nmap | Service fingerprinting |
| NSE Scripts | Use and write Nmap scripts | `nmap --script=http-enum`, `nmap --script=vuln` | Nmap | Scripting |
| Firewall Evasion | Bypass firewalls and IDS | `nmap -f`, `nmap -D RND:10`, `nmap --data-length` | Nmap | Evasion |
| Nmap Reporting | Generate and interpret scan reports | `nmap -oA`, `nmap -oX`, `nmap -oG` | Nmap | Reporting |

### B2. Subdomain Enumeration

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| DNS Enumeration | Discover subdomains via DNS | `subfinder -d target.com`, `amass enum -d target.com` | subfinder, amass | Subdomain discovery |
| Web Enumeration | Directory and file discovery | `gobuster dir -u http://target -w wordlist.txt` | gobuster, feroxbuster | Directory brute-forcing |
| Technology Fingerprinting | Identify web technologies | `whatweb target.com`, Wappalyzer | whatweb | Tech detection |

## C. WEB SECURITY (OWASP Top 10)

### C1. SQL Injection

| Attribute | Detail |
|---|---|
| **Purpose** | Master SQL injection detection, exploitation, and prevention |
| **Difficulty** | Easy-Hard (progressive rooms) |
| **Estimated Time** | 8-12 hours |
| **Prerequisites** | Linux Basics, HTTP Fundamentals |
| **Target Rooms** | 6-8 rooms |

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| SQLi Fundamentals | Understand injection mechanism, login bypass | `' OR '1'='1`, `' UNION SELECT--` | curl, Browser | SQLi basics |
| Union-Based SQLi | Extract data via UNION SELECT | `' UNION SELECT username,password FROM users--` | Browser, sqlmap | Data extraction |
| Blind SQLi | Boolean and time-based blind injection | `' AND 1=1--`, `' AND SLEEP(5)--` | Browser, sqlmap | Blind techniques |
| Error-Based SQLi | Extract data from error messages | `EXTRACTVALUE()`, `UPDATEXML()` | Browser | Error-based |
| SQLi Prevention | Parameterized queries, input validation | Code review | IDE | Defense |

### C2. Cross-Site Scripting (XSS)

| Room | Learning Objectives | Expected Commands | Expected Tools | Skills Gained |
|---|---|---|---|---|
| XSS Fundamentals | Reflected XSS, cookie stealing | `<script>alert(1)</script>` | Browser | XSS basics |
| Stored XSS | Persistent XSS, session hijacking | Payload injection, webhook | Browser | Stored XSS |
| DOM-Based XSS | Client-side injection | `document.location`, `innerHTML` | Browser, DevTools | DOM XSS |
| XSS Prevention | CSP, output encoding, sanitization | Code review | IDE | Defense |

### C3. Other Web Vulnerabilities

Each of the following gets 1-2 rooms:

- **CSRF** — Token bypass, SameSite cookie attacks
- **SSRF** — Internal network access, cloud metadata (169.254.169.254)
- **XXE** — XML injection, file read, SSRF via XML
- **Insecure Deserialization** — Object injection, remote code execution
- **Broken Authentication** — Session fixation, credential stuffing, brute force
- **Broken Access Control** — IDOR, privilege escalation, CORS bypass
- **Security Misconfiguration** — Default credentials, directory listing, verbose errors
- **Vulnerable Components** — Outdated libraries, known CVEs exploitation
- **JWT Attacks** — Algorithm confusion, key injection, none algorithm
- **OAuth Attacks** — Redirect URI manipulation, token theft
- **API Security** — BOLA, mass assignment, rate limiting bypass
- **File Upload** — Webshell upload, extension bypass, content-type bypass
- **Command Injection** — OS command injection, blind injection via time
- **Path Traversal** — Directory traversal, null byte injection
- **Race Conditions** — TOCTOU vulnerabilities
- **Cache Poisoning** — Web cache deception, cache poisoning
- **Prototype Pollution** — JavaScript prototype chain injection
- **GraphQL Attacks** — Introspection queries, batching attacks

## D-L. Additional Domains (Summary)

For brevity in this section, the following domains each receive 4-8 rooms with similar detail levels:

**D. Burp Suite** (4 rooms): Proxy, Repeater, Intruder, Extensions
**E. Network Security** (6 rooms): MITM, Packet Analysis, Wireless, Protocol Analysis, Firewall Evasion, Tunneling
**F. System Exploitation** (8 rooms): Metasploit, Buffer Overflows, Privesc Linux, Privesc Windows, Post-Exploitation, Active Directory, Lateral Movement, Persistence
**G. Cryptography** (5 rooms): Symmetric, Asymmetric, Hash Functions, Certificate Analysis, Cryptanalysis
**H. Forensics** (6 rooms): Disk, Memory, Network, Log Analysis, Steganography, Mobile
**I. Malware Analysis** (5 rooms): Static, Dynamic, Reverse Engineering, Anti-Analysis, Classification
**J. Blue Team** (8 rooms): SIEM, Incident Response, Threat Hunting, Log Analysis, Network Monitoring, EDR, Digital Forensics, Playbooks
**K. Cloud Security** (6 rooms): AWS, Azure, GCP, Containers, Serverless, Cloud Pentesting
**L. Mobile Security** (4 rooms): Android, iOS, API Testing, Certificate Pinning
**M. OSINT/Social Engineering** (4 rooms): Phishing, Reconnaissance, Social Media Intel, Data Breach Analysis
**N. Advanced** (6 rooms): Binary Exploitation, Reverse Engineering, Hardware Hacking, Blockchain, AI/ML Security, Vehicle Security

---

# Section 5: User Journeys

## 5.1 Complete Beginner Journey (Career Changer)

```mermaid
graph TD
    A[Day 1: Lands on Cyber Arena] --> B{Creates Free Account}
    B --> C[Onboarding Quiz: What's your goal?]
    C --> D[AI Recommends: Pre-Security Path]
    D --> E[Room 1: What is Cybersecurity?]
    E --> F[Room 2: How the Internet Works]
    F --> G[Room 3: Linux Basics I]
    G --> H[Room 4: Linux Basics II]
    H --> I[Room 5: Networking Fundamentals]
    I --> J[First Achievement: Cyber Newbie]
    J --> K{Day 7: Consistent?}
    K -->|Yes| L[Unlocks: Pre-Security Path Completion]
    K -->|No| M[Push Notification: Come back!]
    L --> N[Room 6: Windows Basics]
    N --> O[Room 7: Introduction to Security]
    O --> P[Path Completion: Pre-Security]
    P --> Q{Ready for Next Path?}
    Q -->|Yes| R[AI Recommends: Jr Penetration Tester Path]
    R --> S[Room 8: Nmap Basics]
    S --> T[Room 9: Web Application Security Intro]
    T --> U[Room 10: SQL Injection Basics]
    U --> V[Weekly Challenge: Hack the Box!]
    V --> W[30 Days: First Certificate]
    W --> X[6 Months: Job Ready]
```

### Detailed Flow

**Day 1 (30 minutes):**
1. User arrives via Google search "learn cybersecurity free"
2. Sees landing page with "Start Learning for Free" CTA
3. Creates account (email or Google/GitHub OAuth)
4. Onboarding quiz (5 questions): current role, experience level, goals, available time, interests
5. AI recommends Pre-Security Learning Path
6. Starts first room: "What is Cybersecurity?" (5 min read + quiz)
7. Earns first 50 XP
8. Prompted to continue to Room 2

**Week 1 (2-3 hours):**
1. Completes 5 foundational rooms
2. Earns "Cyber Newbie" achievement
3. Understands Linux basics, networking, internet fundamentals
4. Starts seeing progress on skill tree
5. First daily streak bonus

**Month 1 (10-15 hours):**
1. Completes Pre-Security Path
2. Earns first certificate of completion
3. Starts Jr Penetration Tester Path
4. First SQL Injection room (eye-opening moment)
5. Joins Discord community
6. Makes first forum post asking for help

**Month 3 (30-40 hours):**
1. Has completed 30+ rooms
2. Level 15+
3. Considers Pro subscription after free tier limits
4. Starts practicing on custom rooms
5. Participates in first CTF event

**Month 6 (60-80 hours):**
1. Completes Jr Penetration Tester Path
2. Earns platform certification
3. Updates LinkedIn with skills
4. Starts applying for junior security roles
5. Recommends platform to friends

## 5.2 Student Journey

```mermaid
graph TD
    A[University Cybersecurity Course] --> B[Instructor assigns Cyber Arena]
    B --> C[Classroom Code: BULK50]
    C --> D[All students get Pro access]
    D --> E[Weekly Lab Assignments]
    E --> F[Instructor Dashboard monitors progress]
    F --> G[Students compete on class leaderboard]
    G --> H[Midterm: Practical Exam on Platform]
    H --> I[Final: Team CTF Competition]
    I --> J[Students earn certificates]
    J --> K[Portfolio shared with employers]
```

## 5.3 Enterprise Training Journey

```mermaid
graph TD
    A[CISO: We need to upskill team] --> B[Evaluates Cyber Arena]
    B --> C[Free trial with 5 analysts]
    C --> D[Team assessment: Current skill levels]
    D --> E[AI creates custom learning paths]
    E --> F[Weekly lab assignments]
    F --> G[Admin dashboard tracks progress]
    G --> H[Monthly competency reports]
    H --> I[6-month review: 30% skill improvement]
    I --> J[Compliance audit: Training documented]
    J --> K[Renewal + expansion to 50 users]
```

## 5.4 Additional Journeys

### Professional Upskilling
1. Experienced pentester wants OSCP prep
2. Joins, takes skill assessment (scores advanced)
3. AI recommends: Advanced Penetration Testing Path
4. Focuses on buffer overflows, AD attacks, privilege escalation
5. Completes 50 advanced rooms in 3 months
6. Takes CPTS certification exam
7. Passes, updates resume

### CTF Competitor
1. Experienced CTF player joins for practice
2. Skips beginner content entirely
3. Jumps to competitive rooms and weekly challenges
4. Climbs leaderboard rankings
5. Joins team, competes in platform CTF events
6. Creates custom rooms for community

### Educator/Instructor
1. Professor evaluates platform for course
2. Creates classroom, imports curriculum alignment
3. Bulk-enrolls 30 students
4. Assigns weekly rooms with deadlines
5. Monitors individual progress on dashboard
6. Uses analytics to identify struggling students
7. Provides targeted intervention

---

# Section 6: Complete UX Analysis

## 6.1 Landing Page

| Attribute | Detail |
|---|---|
| **Purpose** | Convert visitors to registered users; communicate value proposition |
| **Key Components** | Hero section, feature highlights, social proof, pricing, testimonials, CTA |
| **User Actions** | Browse features, view pricing, sign up, watch demo video |

### Components
1. **Hero Section** — "Master Cybersecurity Through Real-World Simulations" + animated terminal demo + CTA button
2. **Feature Grid** — 6 key features with icons: Instant Labs, AI Tutor, Gamification, Certifications, Enterprise, Mobile
3. **How It Works** — 3-step visual: Sign Up → Start Hacking → Earn Certifications
4. **Social Proof** — User count (3M+ simulated), company logos, testimonials
5. **Pricing Comparison** — 3-tier pricing cards
6. **Learning Paths Preview** — Visual skill trees
7. **Testimonials Carousel** — Video and text testimonials
8. **FAQ Accordion** — Common questions
9. **Footer** — Links, social media, newsletter signup

### Accessibility
- Skip-to-content link
- All images have alt text
- Color contrast ratio 4.5:1 minimum
- Keyboard navigable
- Screen reader friendly headings hierarchy

### Mobile
- Hamburger navigation
- Stacked feature cards
- Simplified hero with single CTA
- Touch-friendly buttons (min 44px)

### Desktop
- Full navigation bar
- Multi-column feature grid
- Side-by-side comparisons
- Animated terminal demo

## 6.2 Terminal Component

| Attribute | Detail |
|---|---|
| **Purpose** | Primary interaction surface for command execution in labs |
| **Key Components** | Command input, output display, command history, tab completion, file upload |
| **User Actions** | Type commands, scroll output, copy/paste, clear, upload files |

### Components
1. **Command Prompt** — `[user@target ~]$ ` with blinking cursor
2. **Output Display** — Monospace text, color support, scrollable
3. **Command History** — Up/down arrow navigation
4. **Tab Completion** — File/directory/command completion
5. **Copy/Paste** — Ctrl+Shift+C/V (terminal convention)
6. **File Upload** — Drag-and-drop or button for file transfers
7. **Split View** — Optional side-by-side with browser view
8. **Command Palette** — Ctrl+K for quick command access
9. **Output Search** — Ctrl+F to search within output
10. **Clear** — `clear` command or button

### Accessibility
- Full keyboard navigation
- Screen reader announces command output
- High contrast mode
- Font size adjustment (Ctrl+/-)
- Colorblind-friendly syntax highlighting

### Mobile
- Touch keyboard optimization
- Swipe to scroll output
- Pinch to zoom
- Virtual function keys (Ctrl, Alt, Tab)

### Desktop
- Full keyboard support
- Multiple terminal tabs
- Split screen mode
- Custom themes

## 6.3 Browser Simulator

| Attribute | Detail |
|---|---|
| **Purpose** | Browse simulated web applications within the lab environment |
| **Key Components** | Address bar, page viewport, developer tools, request inspector |
| **User Actions** | Navigate URLs, interact with pages, view source, inspect requests |

### Components
1. **Address Bar** — URL input with protocol indicator (http/https)
2. **Page Viewport** — Rendered HTML/CSS content
3. **Navigation Controls** — Back, forward, refresh
4. **Developer Tools** — Elements, Console, Network tabs
5. **Request Inspector** — View/modify HTTP requests
6. **Cookie Viewer** — View/edit cookies
7. **Response Viewer** — Raw HTML, headers, status code

## 6.4 Room Workspace

| Attribute | Detail |
|---|---|
| **Purpose** | Main lab interface combining all tools |
| **Key Components** | Resizable panels, terminal, browser, file explorer, task panel |
| **User Actions** | Execute commands, browse web, read files, track progress |

### Layout (Desktop)
```
┌─────────────────────────────────────────────────────┐
│ Header: Room Name | Timer | Score | Reset | Help    │
├────────────────────┬────────────────────────────────┤
│                    │                                │
│   Terminal Panel   │      Browser Panel             │
│   (40% width)      │      (60% width)               │
│                    │                                │
│                    │                                │
├────────────────────┼────────────────────────────────┤
│ File Explorer      │   Task Panel / Notes           │
│ (collapsible)      │   (collapsible)                │
└────────────────────┴────────────────────────────────┘
```

### Layout (Mobile)
```
┌──────────────────────┐
│ Header (compact)     │
├──────────────────────┤
│                      │
│  Tab: Terminal |     │
│       Browser |      │
│       Files |        │
│       Tasks          │
│                      │
│  [Active Tab View]   │
│                      │
├──────────────────────┤
│ Quick Actions Bar    │
└──────────────────────┘
```

## 6.5 All Other Pages

### Dashboard
- Personalized greeting with streak count
- Continue learning card (last room)
- Recommended next rooms
- Weekly progress chart
- Achievement showcase
- Leaderboard position
- Quick stats: rooms completed, total XP, level, streak

### Profile
- Avatar and bio
- Skill radar chart
- Achievement gallery (scrollable)
- Certifications earned
- Activity timeline
- Statistics (rooms completed, time spent, streaks)
- Share buttons (LinkedIn, Twitter)

### Room Browser
- Filter sidebar: difficulty, category, status, estimated time
- Search bar with autocomplete
- Sort: popularity, difficulty, newest, rating
- Grid/list view toggle
- Room cards: name, difficulty badge, category, time estimate, completion status

### Settings
- Account: email, password, MFA
- Billing: plan, payment method, invoices
- Notifications: email, push, in-app
- Appearance: theme (dark/light), terminal font/size, accent color
- Accessibility: screen reader, high contrast, reduced motion, font size
- Data: export, delete account

### Admin Dashboard
- Team overview: members, active users, average score
- Skill gap analysis: radar chart per team member
- Assignment management: create, assign, track
- Analytics: completion rates, time spent, difficulty distribution
- Compliance: training completion reports
- Export: CSV, PDF reports

### Instructor View
- Class roster with individual progress
- Assignment creation wizard
- Grading interface
- Live monitoring (see student screens)
- Analytics per assignment
- Communication tools (announce, message)

---

# Section 7: Simulation Engine

## 7.1 Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        A[Web App] --> B[Terminal Emulator]
        A --> C[Browser Simulator]
        A --> D[File Explorer]
        A --> E[Network View]
        A --> F[Burp Lite]
    end

    subgraph "Simulation Engine Core"
        G[Session Manager]
        H[VM Abstraction Layer]
        I[Process Manager]
        J[Network Stack]
        K[Filesystem Emulator]
        L[Service Orchestrator]
        M[Database Emulator]
        N[Web App Renderer]
    end

    subgraph "Scenario Engine"
        O[State Machine]
        P[Vulnerability Engine]
        Q[Flag System]
        R[Hint Engine]
        S[Event Bus]
    end

    subgraph "Learning Layer"
        T[Progress Tracker]
        U[Assessment Engine]
        V[AI Tutor]
        W[Gamification Engine]
    end

    B --> G
    C --> G
    D --> G
    E --> G
    F --> G
    G --> H
    H --> I
    H --> J
    H --> K
    H --> L
    H --> M
    H --> N
    O --> I
    O --> J
    O --> K
    P --> O
    Q --> S
    R --> S
    S --> O
    T --> S
    U --> T
    V --> T
    W --> T
```

## 7.2 Virtual Machine Model

The simulation engine creates a virtual machine abstraction that behaves like a real Linux/Windows system without requiring actual hardware virtualization.

### Process Manager
- Simulates running processes with PID, PPID, user, CPU%, MEM%
- Processes can be started, stopped, signaled (kill, SIGTERM, etc.)
- Supports foreground/background job control (&, jobs, fg, bg)
- Simulates process hierarchy (init → sshd → bash → vim)

### Memory Model
- Virtual memory allocation per process
- `/proc/meminfo` simulation
- Process memory usage reporting
- No actual memory consumption (logical model only)

### CPU Simulation
- CPU usage reporting per process
- Load average simulation
- No actual CPU computation (state machine)

## 7.3 Virtual Network Model

### TCP/IP Stack
- Full IP address assignment per interface
- Subnet mask, gateway, DNS configuration
- ARP table simulation
- Routing table simulation

### Network Services
- TCP connection establishment (SYN, SYN-ACK, ACK)
- Port state management (open, closed, filtered)
- Service banners and version strings
- Service-specific behavior (HTTP responses, SSH banners)

### DNS
- Local DNS resolution
- `/etc/hosts` file support
- DNS record types (A, AAAA, MX, TXT, CNAME)
- DNS query/response simulation

### Firewall
- iptables/nftables rule simulation
- Port filtering based on rules
- NAT simulation

## 7.4 Virtual Filesystem

### POSIX Compliance
- Full directory tree from `/`
- Standard directories: `/bin`, `/etc`, `/home`, `/var`, `/tmp`, `/usr`
- File permissions (rwx, SUID, SGID, sticky bit)
- Ownership (user, group)
- Symbolic and hard links
- File types (regular, directory, symlink, block device, character device, pipe, socket)

### File Operations
- Create, read, write, delete
- Copy, move, rename
- Permission changes (chmod, chown)
- Directory operations (mkdir, rmdir)

### Key Files
- `/etc/passwd` — User database
- `/etc/shadow` — Password hashes
- `/etc/group` — Group database
- `/etc/hosts` — Hostname resolution
- `/etc/ssh/sshd_config` — SSH configuration
- `/var/www/html/` — Web content
- `/home/user/` — User home directory

## 7.5 Virtual Services

| Service | Port | Behavior |
|---|---|---|
| SSH | 22 | Banner, authentication, command execution |
| HTTP | 80 | Request/response, routing, headers |
| HTTPS | 443 | TLS handshake simulation, encrypted response |
| FTP | 21 | Login, directory listing, file transfer |
| MySQL | 3306 | Authentication, query execution, results |
| PostgreSQL | 5432 | Authentication, query execution, results |
| SMB | 445 | Share enumeration, authentication |
| RDP | 3389 | Connection negotiation (simplified) |

## 7.6 Flag System

### Flag Types
- **User Flag** — Achieved through initial exploitation
- **Root Flag** — Achieved through privilege escalation
- **Hidden Flag** — Discovered through exploration or advanced techniques

### Anti-Cheat
- Flags are session-specific (unique per user)
- Timestamp validation prevents flag sharing
- Command history analysis detects copy-paste solutions
- Behavioral analysis flags anomalous completion patterns

## 7.7 Performance Requirements

| Metric | Target | Measurement |
|---|---|---|
| Command Execution | < 100ms | Time from Enter to first output |
| Lab Startup | < 500ms | Time from Start to ready state |
| Browser Page Load | < 2s | HTTP request to rendered page |
| File Read | < 50ms | cat command to output |
| Database Query | < 200ms | Query to result |
| Network Scan (Nmap) | < 5s | Scan to results |
| State Save | < 1s | Save to persistent storage |
| State Restore | < 500ms | Load to interactive |

---

# Section 8: Room Engine

## 8.1 Room Definition Format

### Complete YAML Example

```yaml
id: room-sqli-basics
name: "SQL Injection Basics"
slug: sqli-basics
description: "Learn SQL injection fundamentals through a realistic login bypass scenario."
difficulty: easy
category: web
tags:
  - sqli
  - injection
  - web
  - authentication
estimatedMinutes: 45
points: 200
author: "Cyber Arena Team"
version: "1.0.0"
requiredSkills: []
learningOutcomes:
  - "Understand how SQL injection vulnerabilities occur"
  - "Perform a login bypass using SQL injection"
  - "Recognize different SQL injection techniques"
  - "Learn how to prevent SQL injection"

machine:
  id: machine-sqli-basics
  hostname: sqli-target
  os: linux
  interfaces:
    - name: eth0
      ip: 10.10.10.10
      netmask: 255.255.255.0
  ports:
    - number: 22
      protocol: tcp
      state: open
      service: ssh
      version: "OpenSSH 8.2p1"
    - number: 80
      protocol: tcp
      state: open
      service: http
      version: "Apache/2.4.41"
  services:
    - id: web
      name: http
      port: 80
      vulnerabilityIds: [sqli-login]
  users:
    - username: admin
      password: "admin123"
      isSudo: true
  databases:
    - engine: mysql
      port: 3306
      name: vulnerable_app
      tables:
        - name: users
          columns: [id, username, password, email, role]
          rows:
            - [1, admin, "s3cur3_p4ssw0rd", admin@vulnerable.com, admin]
            - [2, john, "j0hn_d03", john@example.com, user]

vulnerabilities:
  - id: sqli-login
    name: "SQL Injection in Login Form"
    severity: critical
    category: injection
    location: "/login (POST)"
    parameters: [username, password]
    exploitAction: "Send POST with username=' OR '1'='1' --"

objectives:
  - id: obj-nmap
    title: "Enumerate the target"
    type: command-executed
    target: "nmap 10.10.10.10"
    points: 25
    order: 1
  - id: obj-sqli-login
    title: "Bypass authentication"
    type: flag-captured
    target: flag-user
    points: 75
    order: 2

flags:
  - id: flag-user
    name: "Admin Session Flag"
    value: "CA{sqli_byp4ss_12345}"
    type: user
    points: 75

hints:
  - objectiveId: obj-sqli-login
    hints:
      - "Try entering a single quote in the username field"
      - "SQL injection breaks out of string context"
      - "Classic bypass: ' OR '1'='1' --"
    cost: 10

tools:
  allowed: [nmap, curl, wget, whoami, cat, ls]
  restricted: [rm, dd]

webApp:
  hostname: 10.10.10.10
  port: 80
  template: vuln-sqli

lesson: |
  # SQL Injection Basics
  
  ## Introduction
  SQL injection occurs when user input is directly concatenated 
  into SQL queries without sanitization...
```

## 8.2 Objective Types

| Type | Description | Completion Criteria |
|---|---|---|
| `command-executed` | User runs a specific command | Exact or fuzzy match on command |
| `flag-captured` | User captures a specific flag | Flag value validated |
| `vulnerability-exploited` | User exploits a specific vulnerability | Vulnerability engine detects exploit |
| `objective-completed` | User completes a multi-step objective | All sub-steps verified |

## 8.3 Scoring Model

| Factor | Points |
|---|---|
| Room completion | Base room points (100-400) |
| Speed bonus | Up to 25% extra for fast completion |
| No-hints bonus | 15% extra if no hints used |
| First-try bonus | 10% extra if completed without resets |
| Streak multiplier | 1.1x-1.5x based on daily streak |

---

# Section 9: Learning Engine

## 9.1 Course Structure

```mermaid
graph TB
    A[Learning Path] --> B[Course 1]
    A --> C[Course 2]
    A --> D[Course 3]
    B --> E[Module 1]
    B --> F[Module 2]
    E --> G[Lesson 1.1]
    E --> H[Lesson 1.2]
    E --> I[Lesson 1.3]
    G --> J[Concept Article]
    G --> K[Demonstration]
    G --> L[Exercise]
    G --> M[Assessment]
    L --> N[Hands-on Lab]
    L --> O[Quiz]
    L --> P[Code Challenge]
```

## 9.2 Learning Path: Penetration Tester

| Phase | Courses | Duration | Skills |
|---|---|---|---|
| 1. Fundamentals | Linux, Windows, Networking | 2-4 weeks | OS basics, TCP/IP, CLI |
| 2. Reconnaissance | Nmap, Enumeration, OSINT | 2-3 weeks | Scanning, service detection |
| 3. Web Hacking | OWASP Top 10, Burp Suite | 3-4 weeks | SQLi, XSS, CSRF, SSRF |
| 4. Exploitation | Metasploit, Buffer Overflow | 2-3 weeks | RCE, shell access |
| 5. Post-Exploitation | Privesc, Lateral Movement | 2-3 weeks | Privilege escalation, persistence |
| 6. Active Directory | AD Attacks, Kerberos | 2-3 weeks | Kerberoasting, DCSync, Golden Ticket |
| 7. Report Writing | Documentation, Remediation | 1 week | Professional reporting |
| 8. Certification Prep | CPTS/OSCP Practice | 4-6 weeks | Exam readiness |

## 9.3 Learning Path: SOC Analyst

| Phase | Courses | Duration | Skills |
|---|---|---|---|
| 1. Fundamentals | Linux, Windows, Networking | 2-4 weeks | OS basics, protocols |
| 2. Security Concepts | CIA Triad, Risk, Compliance | 1-2 weeks | Security frameworks |
| 3. Network Security | Wireshark, Snort, Zeek | 2-3 weeks | Traffic analysis, IDS |
| 4. Log Analysis | SIEM (Splunk/ELK) | 2-3 weeks | Log parsing, correlation |
| 5. Incident Response | NIST IR Framework | 2 weeks | IR process, containment |
| 6. Threat Hunting | IOC-based, Hypothesis-driven | 2-3 weeks | Proactive defense |
| 7. Digital Forensics | Disk, Memory, Network | 2-3 weeks | Evidence collection |
| 8. Certification Prep | BTL1/SC-200 Practice | 4-6 weeks | Exam readiness |

## 9.4 Certificate System

### Certificate Types
1. **Path Completion Certificate** — Completed a learning path
2. **Skill Certificate** — Demonstrated competency in specific skill
3. **Platform Certification** — Passed comprehensive exam
4. **Course Certificate** — Completed individual course

### Certificate Verification
- Unique verification URL
- QR code for instant verification
- LinkedIn integration for automatic display
- Employer-verifiable blockchain record (future)

## 9.5 Adaptive Learning Algorithm

```
User Performance → Skill Assessment → Gap Analysis → Content Recommendation
       ↑                                                            ↓
  Quiz Results ←── Adaptive Difficulty ←── Personalized Path ←── AI Engine
```

The system tracks:
- **Mastery Level** per skill (0-100)
- **Learning Velocity** (concepts per hour)
- **Error Patterns** (common mistakes)
- **Preferred Learning Style** (visual, hands-on, reading)
- **Retention Rate** (spaced repetition scheduling)

---

# Section 10: AI Features

## 10.1 AI Tutor

### Architecture
```mermaid
graph LR
    A[User Question] --> B[Context Engine]
    B --> C[Room State]
    B --> D[User History]
    B --> E[Knowledge Base]
    C --> F[RAG Pipeline]
    D --> F
    E --> F
    F --> G[LLM]
    G --> H[Response Filter]
    H --> I[Answer]
```

### Capabilities
- Answers questions about the current lab scenario
- Explains concepts without giving away solutions
- Provides directional nudges based on user's current approach
- Adapts tone and detail level to user's skill
- Remembers conversation context within session

### Limitations
- Never provides exact commands to solve challenges
- Cannot execute commands on behalf of user
- Responses filtered for safety and educational value
- Requires internet connection

### Privacy
- Conversations are encrypted end-to-end
- No conversation data sold to third parties
- Users can delete conversation history
- Enterprise: conversation data stays within organization

## 10.2 AI Hint System

### Progressive Hint Levels
1. **Level 1 (Free)** — Conceptual nudge: "Think about how authentication works"
2. **Level 2 (Cost: 5 XP)** — Directional hint: "Examine the login form's input handling"
3. **Level 3 (Cost: 15 XP)** — Specific guidance: "Try injecting SQL in the username field"
4. **Level 4 (Cost: 30 XP)** — Near-solution: "Use ' OR '1'='1' -- as the username"

### Adaptive Behavior
- Tracks which hint levels user typically needs
- Adjusts hint specificity based on time spent
- If user is close to solution, provides smaller nudges
- If user is stuck for >30 minutes, offers more direct guidance

## 10.3 AI Study Planner

### Input
- User's goal (e.g., "Pass OSCP in 3 months")
- Available hours per week
- Current skill level (from assessment)
- Target exam date

### Output
- Weekly study schedule
- Room assignments per week
- Milestone checkpoints
- Adjustment recommendations based on progress

## 10.4 AI Challenge Generator

### Process
1. User requests: "Create a medium SQL injection room"
2. AI selects vulnerability template
3. AI generates realistic scenario context
4. AI creates database schema and data
5. AI plants flags at appropriate locations
6. AI generates hint progression
7. AI validates solvability through automated testing
8. Room is published to user's private collection

## 10.5 AI Code Reviewer

### Capabilities
- Reviews user's Python/Bash scripts
- Identifies security vulnerabilities in code
- Suggests improvements for efficiency and style
- Explains why certain patterns are dangerous
- Teaches secure coding practices

---

# Section 11: Community

## 11.1 Forums

### Structure
```
Forums
├── General
│   ├── Introductions
│   ├── Career Discussion
│   └── Off-Topic
├── Learning
│   ├── Room Discussions
│   ├── Writeup Repository
│   └── Study Groups
├── Technical
│   ├── Tool Help
│   ├── Bug Reports
│   └── Feature Requests
├── CTF
│   ├── Competition Discussion
│   ├── Team Formation
│   └── Post-CTF Analysis
└── Enterprise
    ├── Admin Discussion
    └── Best Practices
```

### Features
- Markdown support in posts
- Code highlighting
- Image/file attachments
- Upvoting/downvoting
- Accepted answers
- User reputation system
- Moderation tools

## 11.2 Writeup Repository

### Structure
- One writeup per room
- Community-submitted, peer-reviewed
- Rating system (helpful/not helpful)
- Difficulty indicator
- Tool usage tags
- Spoiler warnings for unsolved rooms

## 11.3 Teams

### Features
- Create/join teams (up to 50 members)
- Team leaderboard
- Team challenges
- Shared notes
- Voice chat integration (Discord)
- Team admin roles

## 11.4 Events

| Event Type | Frequency | Description |
|---|---|---|
| Weekly Challenge | Weekly | Single challenge, leaderboard ranked |
| Monthly CTF | Monthly | 4-6 hour competition |
| Seasonal Event | Quarterly | Themed content drop with exclusive rewards |
| Guest Speaker | Monthly | Live stream with security professional |
| Workshop | Bi-weekly | Hands-on guided session |

---

# Section 12: Gamification

## 12.1 XP System

### XP Sources

| Action | XP Earned |
|---|---|
| Complete a room (Easy) | 100 |
| Complete a room (Medium) | 200 |
| Complete a room (Hard) | 300 |
| Complete a room (Insane) | 500 |
| Daily login | 10 |
| Daily streak (7 days) | 100 bonus |
| Daily streak (30 days) | 500 bonus |
| First solve (no hints) | 25% bonus |
| Speed solve (< 10 min) | 15% bonus |
| Help someone on forums | 25 |
| Submit a writeup | 50 |
| Create a room | 200 |
| Win a CTF | 500 |
| Complete a learning path | 1000 |
| Earn a certification | 2000 |

### Level System

| Level | XP Required | Title | Perks Unlocked |
|---|---|---|---|
| 1 | 0 | Newbie | Basic access |
| 5 | 1,000 | Script Kiddie | Custom terminal theme |
| 10 | 5,000 | Hacker | Profile customization |
| 15 | 12,000 | Pen Tester | AI hints unlocked |
| 20 | 25,000 | Security Analyst | Create custom rooms |
| 30 | 60,000 | Security Engineer | Mentor role |
| 40 | 120,000 | Security Architect | Beta features access |
| 50 | 250,000 | Security Expert | Platform ambassador |
| 75 | 750,000 | Security Master | Exclusive badge |
| 100 | 2,000,000 | Legendary | All unlocks |

## 12.2 Achievements (50+ Examples)

| Achievement | Condition | XP | Rarity |
|---|---|---|---|
| First Blood | Complete first room | 100 | Common |
| Night Owl | Complete 5 rooms after midnight | 200 | Uncommon |
| Speed Demon | Complete a room in under 5 minutes | 300 | Rare |
| No Hints | Complete 10 rooms without hints | 500 | Rare |
| Streak Master | 30-day login streak | 1000 | Epic |
| Community Hero | 100 forum posts with positive rating | 500 | Epic |
| CTF Champion | Win a monthly CTF | 1000 | Legendary |
| Full Stack | Complete all web security rooms | 2000 | Legendary |
| Mentor | Help 50 users on forums | 750 | Epic |
| Room Creator | Create 10 community rooms | 1000 | Epic |

## 12.3 Leaderboards

| Board | Scope | Reset | Criteria |
|---|---|---|---|
| Global XP | All users | Never | Total XP earned |
| Monthly XP | All users | Monthly | XP earned this month |
| Friends | User's friends | Never | Total XP |
| Team | User's team | Never | Team average XP |
| Country | By country | Never | Country average XP |
| Speed | All users | Weekly | Fastest room completions |
| Streak | All users | Never | Longest active streak |

## 12.4 Season Pass

### Structure
- 4 seasons per year (aligned with quarters)
- 50 tiers per season
- Free track: 25 rewards
- Premium track: 50 rewards ($9.99/season or included in Pro)

### Reward Types
- Terminal themes (Matrix, Dracula, Solarized)
- Profile frames and badges
- XP boosters (1.5x for 24 hours)
- Exclusive achievement badges
- Avatar accessories
- Room unlock tokens

## 12.5 Anti-Gaming Measures

- XP caps per day (prevent farming)
- Duplicate room completion penalties
- Behavioral analysis for automated solving
- Account sharing detection
- suspiciously fast completion flagging
- Community reporting system

---

# Section 13: Pain Point Research

## 13.1 Lab Startup Time

| Attribute | Detail |
|---|---|
| **Source** | Reddit r/hacking, G2 Reviews, Capterra |
| **Summary** | Users wait 2-5 minutes for machines to boot on HTB and TryHackMe |
| **Why Users Dislike It** | Breaks flow state; wastes limited practice time; frustrating during timed competitions |
| **How We Solve It** | Simulation Engine provides <500ms instant lab startup |
| **Priority** | Critical — #1 differentiator |

## 13.2 Machine Instability

| Attribute | Detail |
|---|---|
| **Source** | Reddit r/cybersecurity, G2 Reviews |
| **Summary** | Machines crash, services fail, connections drop on THM and HTB |
| **Why Users Dislike It** | Wastes time debugging the lab instead of learning security |
| **How We Solve It** | Deterministic simulation — no crashes, no instability |
| **Priority** | Critical |

## 13.3 Pricing Complexity

| Attribute | Detail |
|---|---|
| **Source** | Reddit, HackerNews, G2 |
| **Summary** | HTB's Cubes system confusing; separate products (Labs vs Academy) |
| **Why Users Dislike It** | Unclear total cost; hidden fees; frustrated by artificial segmentation |
| **How We Solve It** | Simple 3-tier pricing; everything included in one subscription |
| **Priority** | High |

## 13.4 Too Much / Too Little Guidance

| Attribute | Detail |
|---|---|
| **Source** | Reddit r/cybersecurity, comparison blogs |
| **Summary** | THM too hand-holding; HTB too little guidance |
| **Why Users Dislike It** | THM creates dependency; HTB creates frustration |
| **How We Solve It** | Adaptive AI hints — adjust to user's skill level in real-time |
| **Priority** | High |

## 13.5 Limited Free Tier

| Attribute | Detail |
|---|---|
| **Source** | Reddit, Trustpilot, Twitter |
| **Summary** | THM limits free AttackBox to 1 hour/day; HTB limited to active machines |
| **Why Users Dislike It** | Cannot maintain consistent study routine on free tier |
| **How We Solve It** | Free tier with 50 rooms, unlimited lab time (simulation costs us almost nothing) |
| **Priority** | High |

## 13.6 No Browser-Based Tools

| Attribute | Detail |
|---|---|
| **Source** | Reddit, forums |
| **Summary** | Most platforms require local tools (VirtualBox, VPN, Burp Suite) |
| **Why Users Dislike It** | Setup friction; corporate laptop restrictions; hardware requirements |
| **How We Solve It** | Everything runs in browser — terminal, browser, Burp Lite, file explorer |
| **Priority** | High |

## 13.7 Poor Mobile Experience

| Attribute | Detail |
|---|---|
| **Source** | App store reviews, Reddit |
| **Summary** | No platform offers usable mobile hacking experience |
| **Why Users Dislike It** | Cannot practice during commute; limited to desktop |
| **How We Solve It** | Full responsive design; PWA; touch-optimized terminal |
| **Priority** | Medium |

## 13.8 Content Becomes Outdated

| Attribute | Detail |
|---|---|
| **Source** | Reddit, forums |
| **Summary** | Old rooms reference outdated tools or techniques |
| **Why Users Dislike It** | Wastes time on irrelevant content |
| **How We Solve It** | Room versioning; community updates; AI-generated rooms from current CVEs |
| **Priority** | Medium |

## 13.9 No Real-World CVE Practice

| Attribute | Detail |
|---|---|
| **Source** | Reddit r/netsec, PentesterLab users |
| **Summary** | Most platforms use artificial scenarios, not real CVEs |
| **Why Users Dislike It** | Training doesn't translate to real-world assessments |
| **How We Solve It** | CVE-mapped rooms; real vulnerability patterns; code review labs |
| **Priority** | Medium |

## 13.10 Certificates Not Recognized

| Attribute | Detail |
|---|---|
| **Source** | Reddit, LinkedIn discussions |
| **Summary** | Platform certificates carry less weight than OSCP/CEH |
| **Why Users Dislike It** | Cannot justify training investment to employer |
| **How We Solve It** | Skill-based competency certificates; employer verification; OSCP/CPTS prep paths |
| **Priority** | Medium |

## 13.11 Additional Pain Points (Summary)

| Pain Point | Source | Our Solution |
|---|---|---|
| No AI assistance | Forums | AI Tutor + AI Hints |
| No team collaboration | Enterprise reviews | Real-time team hacking sessions |
| No offline support | Mobile users | Downloadable simulation snapshots |
| No progress portability | LinkedIn | Exportable skill profiles |
| No code review training | PentesterLab users | Code review labs built-in |
| Limited blue team content | Reddit | Equal red/blue content investment |
| No mentorship program | Career changers | AI + peer mentorship matching |
| No API for integrations | Enterprise | Full REST API from day one |

---

# Section 14: Our Platform Improvements

## 14.1 Features Nobody Else Has

### 1. Simulation Engine
- Instant lab startup (<500ms) vs 2-5 minute VM provisioning
- Deterministic environments (no crashes, no inconsistencies)
- Zero marginal cost per lab (enables generous free tier)
- Multi-machine labs at no additional cost

### 2. Integrated Tool Suite
- Terminal + Browser + Burp Lite + File Explorer in one view
- No context switching between tools
- Resizable panels with persistent layout
- Shared clipboard between tools

### 3. AI-Powered Adaptive Learning
- Real-time difficulty adjustment
- Personalized learning paths based on performance
- AI Tutor that understands your current lab state
- Spaced repetition for key concepts

### 4. Skill-Based Certification
- Competency verification, not just completion
- Practical exams that test real skills
- Employer-verifiable credentials
- Mapping to industry frameworks (NICE, NIST)

### 5. Mobile-First Terminal
- Full hacking capability on tablets and phones
- Touch-optimized terminal with virtual keys
- Split-view for simultaneous tools
- Works offline with downloaded labs

### 6. Real-Time Collaboration
- Team hacking sessions (shared terminal)
- Voice chat integration
- Collaborative note-taking
- Team CTF competitions

### 7. Content Authoring SDK
- YAML-based room definition
- Template system for common vulnerabilities
- Validation engine for quality assurance
- Community marketplace for sharing

### 8. Enterprise Skill Analytics
- Real-time team competency dashboard
- Skill gap analysis with recommendations
- Compliance reporting (SOC 2, ISO 27001)
- ROI measurement tools

### 9. Offline Mode
- Download rooms for offline practice
- Sync progress when reconnected
- Works on planes, trains, remote locations
- Full simulation engine in Progressive Web App

### 10. Accessibility-First Design
- WCAG 2.1 AAA compliance target
- Screen reader optimized
- High contrast themes
- Keyboard-only navigation
- Reduced motion options

---

# Section 15: Technical Requirements

## 15.1 System Architecture

```mermaid
graph TB
    subgraph "Client"
        A[Next.js 15 App] --> B[React 19]
        B --> C[Terminal Component]
        B --> D[Browser Simulator]
        B --> E[File Explorer]
        B --> F[Burp Lite]
    end

    subgraph "API Layer"
        G[API Gateway] --> H[Auth Service]
        G --> I[Room Service]
        G --> J[Simulation Service]
        G --> K[Learning Service]
        G --> L[AI Service]
        G --> M[Community Service]
    end

    subgraph "Data Layer"
        N[PostgreSQL] --> O[Users & Progress]
        P[Redis] --> Q[Sessions & Cache]
        R[Elasticsearch] --> S[Search & Analytics]
        T[S3-Compatible] --> U[Room Assets]
    end

    subgraph "Simulation Layer"
        V[Simulation Engine] --> W[VM Manager]
        V --> X[Network Stack]
        V --> Y[Filesystem]
        V --> Z[Service Orchestrator]
    end

    A --> G
    G --> N
    G --> P
    G --> R
    G --> T
    J --> V
    L --> AA[LLM Provider]
```

## 15.2 Frontend Stack

| Technology | Purpose | Version |
|---|---|---|
| Next.js | Full-stack React framework | 15.x |
| React | UI library | 19.x |
| TypeScript | Type safety | 5.x |
| Tailwind CSS | Styling | 4.x |
| Zustand | State management | Latest |
| WebSocket | Real-time communication | Native |

## 15.3 Backend Stack

| Technology | Purpose |
|---|---|
| Node.js + TypeScript | API server |
| PostgreSQL | Primary database |
| Redis | Caching, sessions, queues |
| Elasticsearch | Search, analytics |
| S3 (MinIO) | File storage |
| RabbitMQ | Message queue (async tasks) |
| Prometheus + Grafana | Monitoring |
| ELK Stack | Logging |

## 15.4 Security Architecture

| Layer | Measure |
|---|---|
| Transport | TLS 1.3 everywhere |
| Authentication | OAuth 2.0, JWT, MFA |
| Authorization | RBAC + ABAC |
| API | Rate limiting, input validation, CORS |
| Database | Encryption at rest, parameterized queries |
| Simulation | Sandboxed execution, resource limits |
| Infrastructure | WAF, DDoS protection, IP reputation |
| Compliance | SOC 2 Type II, GDPR, FERPA |

## 15.5 Scaling Strategy

| Component | Strategy |
|---|---|
| Web App | CDN + Edge Functions (Vercel/Cloudflare) |
| API | Horizontal scaling, auto-scaling groups |
| Database | Read replicas, connection pooling |
| Cache | Redis Cluster |
| Search | Elasticsearch Cluster |
| Simulation | Browser-side (no server scaling needed) |
| Storage | S3 auto-scaling |

---

# Section 16: Product Roadmap

## Phase 1: MVP (Months 1-6)

| Category | Deliverable |
|---|---|
| Core | Simulation engine with Linux/Windows support |
| Content | 20 rooms across 5 domains |
| UI | Web app with terminal, browser, file explorer |
| Auth | Email/password + OAuth (Google, GitHub) |
| Progress | Basic room completion + XP |
| Gamification | XP, levels, basic achievements |
| Pricing | Free tier + Pro subscription |
| Testing | 80% code coverage |
| Launch | Public beta, Product Hunt launch |

### Success Metrics
- 10,000 registered users
- 500 daily active users
- NPS > 40
- <1% error rate

## Phase 2: Foundation (Months 7-12)

| Category | Deliverable |
|---|---|
| Content | 100 rooms across 12 domains |
| Learning | Learning paths (3 career paths) |
| AI | AI Hint system (rule-based) |
| Gamification | Full achievement system, leaderboards, streaks |
| Mobile | Responsive design, PWA |
| Teams | Basic team features |
| Community | Forums, writeup repository |
| Enterprise | Admin dashboard (basic) |

### Success Metrics
- 100,000 registered users
- 5,000 daily active users
- 500 Pro subscribers
- 10 enterprise trial accounts

## Phase 3: Growth (Months 13-18)

| Category | Deliverable |
|---|---|
| Content | 300 rooms + community rooms |
| AI | AI Tutor, AI Mentor, adaptive learning |
| Mobile | Native iOS and Android apps |
| Enterprise | Full enterprise suite, SSO/SAML |
| API | Public REST API |
| Certifications | 3 platform certifications |
| Offline | Downloadable labs (50 rooms) |
| Marketplace | Community room marketplace (beta) |

### Success Metrics
- 500,000 registered users
- 25,000 daily active users
- 5,000 Pro subscribers
- 50 enterprise clients
- $1M ARR

## Phase 4: Scale (Months 19-24)

| Category | Deliverable |
|---|---|
| Content | 500+ rooms + 200 community rooms |
| AI | AI Challenge Generator, AI Code Reviewer |
| Enterprise | White-label, LMS integration |
| Marketplace | Full marketplace with revenue sharing |
| International | 5 language localizations |
| Offline | 200 downloadable rooms |
| Advanced | Real CVE integration, code review labs |

### Success Metrics
- 1,000,000 registered users
- 50,000 daily active users
- 10,000 Pro subscribers
- 200 enterprise clients
- $5M ARR

## Phase 5: Enterprise (Months 25-36)

| Category | Deliverable |
|---|---|
| Enterprise | Custom deployments, on-premise |
| Content | 1,000+ rooms |
| AI | Advanced AI features, GPT integration |
| Global | 10+ languages, regional pricing |
| Certifications | Industry-recognized certifications |
| Partnerships | University partnerships (100+) |
| Compliance | FedRAMP, ISO 27001 |

### Success Metrics
- 5,000,000 registered users
- 200,000 daily active users
- 50,000 Pro subscribers
- 1,000 enterprise clients
- $25M ARR

---

# Section 17: Appendices

## A. Glossary

| Term | Definition |
|---|---|
| **APT** | Advanced Persistent Threat — prolonged, targeted cyber attack |
| **BOLA** | Broken Object Level Authorization — API vulnerability |
| **Buffer Overflow** | Writing data beyond buffer boundary to overwrite memory |
| **CISA** | Cybersecurity and Infrastructure Security Agency |
| **CSRF** | Cross-Site Request Forgery — forces user actions |
| **CTF** | Capture The Flag — cybersecurity competition format |
| **CVE** | Common Vulnerabilities and Exposures — vulnerability database |
| **DDoS** | Distributed Denial of Service |
| **DEX** | Digital Experience monitoring |
| **EDR** | Endpoint Detection and Response |
| **GHIDRA** | NSA's reverse engineering tool |
| **IAM** | Identity and Access Management |
| **IDOR** | Insecure Direct Object Reference |
| **JWT** | JSON Web Token — authentication token format |
| **Kerberoasting** | Extracting service account hashes from Active Directory |
| **LFI** | Local File Inclusion |
| **MITRE ATT&CK** | Adversarial tactics, techniques, and knowledge base |
| **NIST** | National Institute of Standards and Technology |
| **Nmap** | Network mapper — scanning tool |
| **OSCP** | Offensive Security Certified Professional |
| **OSI** | Open Systems Interconnection — 7-layer network model |
| **OWASP** | Open Worldwide Application Security Project |
| **Pass-the-Hash** | Using stolen password hashes for authentication |
| **Privilege Escalation** | Gaining higher access rights |
| **RCE** | Remote Code Execution |
| **RFI** | Remote File Inclusion |
| **SIEM** | Security Information and Event Management |
| **SQLi** | SQL Injection |
| **SSRF** | Server-Side Request Forgery |
| **SUID** | Set User ID — Linux permission bit |
| **XSS** | Cross-Site Scripting |
| **XXE** | XML External Entity injection |

## B. NICE Framework Skill Mapping

| NICE Category | Our Learning Path | Rooms |
|---|---|---|
| Protect and Defend (PR) | SOC Analyst Path | SIEM, IR, Threat Hunting |
| Operate and Maintain (OM) | System Admin Path | Linux, Windows, Networking |
| Investigate (INV) | Forensics Path | Disk, Memory, Network Forensics |
| Collect and Operate (CO) | Intelligence Path | OSINT, Threat Intel |
| Analyze (AN) | Analysis Path | Malware Analysis, Reverse Engineering |
| Oversight and Development (OV) | Management Path | Risk Assessment, Compliance |

## C. Recommended Books

| Book | Author | Relevance |
|---|---|---|
| The Web Application Hacker's Handbook | Stuttard & Pinto | Web security fundamentals |
| Hacking: The Art of Exploitation | Jon Erickson | Exploitation and programming |
| Metasploit: The Penetration Tester's Guide | Kennedy et al. | Metasploit framework |
| Black Hat Python | Justin Seitz | Python for security |
| The Linux Command Line | William Shotts | Linux fundamentals |
| Practical Malware Analysis | Sikorski & Honig | Malware analysis |
| Applied Incident Response | Steve Anson | Incident response |
| Penetration Testing | Georgia Weidman | Pen testing fundamentals |
| The Shellcoder's Handbook | Koziol et al. | Low-level exploitation |
| Reversing: Secrets of Reverse Engineering | Eldad Eilam | Reverse engineering |

## D. Certification Guide

| Certification | Provider | Level | Cost | Our Prep Path |
|---|---|---|---|---|
| CompTIA Security+ | CompTIA | Beginner | ~$400 | Pre-Security → Security Fundamentals |
| eJPT | INE | Beginner | ~$249 | Jr Penetration Tester Path |
| CPTS | Hack The Box | Intermediate | ~$200 | Penetration Tester Path |
| OSCP | OffSec | Advanced | ~$1,600+ | Advanced Penetration Testing Path |
| BTL1 | Blue Team Labs | Intermediate | ~$400 | SOC Analyst Path |
| CEH | EC-Council | Intermediate | ~$1,200 | Comprehensive Security Path |
| CISSP | (ISC)² | Advanced | ~$750 | Security Management Path |
| CWEE | Hack The Box | Advanced | Cubes | Web Application Expert Path |

## E. OWASP Top 10 (2021)

| Rank | Category | Our Room Coverage |
|---|---|---|
| A01 | Broken Access Control | IDOR, Privilege Escalation, CORS |
| A02 | Cryptographic Failures | Weak encryption, key exposure |
| A03 | Injection | SQLi, XSS, Command Injection, LDAP |
| A04 | Insecure Design | Business logic flaws |
| A05 | Security Misconfiguration | Default creds, directory listing |
| A06 | Vulnerable Components | Outdated libraries, known CVEs |
| A07 | Auth Failures | Session fixation, brute force |
| A08 | Data Integrity Failures | Deserialization, CI/CD |
| A09 | Logging Failures | Insufficient logging, monitoring |
| A10 | SSRF | Server-side request forgery |

## F. MITRE ATT&CK Mapping

| Tactic | Key Techniques | Our Rooms |
|---|---|---|
| Reconnaissance | Active Scanning, Phishing | Nmap, OSINT, Phishing |
| Initial Access | Exploit Public App, Valid Accounts | Web exploitation, credential attacks |
| Execution | Command Injection, Scripting | Command injection, PowerShell |
| Persistence | Scheduled Tasks, Accounts | Persistence mechanisms |
| Privilege Escalation | SUID, Token Implication | Privesc Linux/Windows |
| Defense Evasion | Obfuscation, Disable Tools | Evasion techniques |
| Credential Access | Brute Force, LLMNR | Password attacks, Kerberoasting |
| Discovery | Network/Account Discovery | Enumeration techniques |
| Lateral Movement | Pass-the-Hash, Remote Services | AD attacks |
| Collection | Data from Repositories | Data exfiltration |
| Exfiltration | C2, Transfer | Post-exploitation |

## G. Keyboard Shortcuts Reference

| Shortcut | Action | Context |
|---|---|---|
| `Ctrl+K` | Command palette | Global |
| `Ctrl+/` | Toggle terminal | Room workspace |
| `Ctrl+B` | Toggle browser | Room workspace |
| `Ctrl+F` | Search in output | Terminal |
| `Ctrl+Shift+C` | Copy | Terminal |
| `Ctrl+Shift+V` | Paste | Terminal |
| `Tab` | Autocomplete | Terminal |
| `↑/↓` | Command history | Terminal |
| `Ctrl+L` | Clear terminal | Terminal |
| `Ctrl+T` | New terminal tab | Terminal workspace |
| `F11` | Fullscreen | Global |
| `Escape` | Close modal/panel | Global |

## H. Room Authoring Guide

### Step-by-Step Process

1. **Plan the Room**
   - Define learning objectives (3-5)
   - Choose difficulty level
   - Identify target audience
   - Map to skills/domains

2. **Create Room Definition**
   ```bash
   # Use the Room SDK to scaffold
   npx cyber-arena scaffold xss-basics "XSS Basics" web easy
   ```

3. **Write Room Files**
   - `metadata.yaml` — Room identity and config
   - `machine.yaml` — Target machine definition
   - `objectives.yaml` — Tasks and completion criteria
   - `vulnerabilities.yaml` — Vulnerability definitions
   - `flags.yaml` — CTF flag locations
   - `hints.yaml` — Progressive hints
   - `tools.yaml` — Allowed tools
   - `lesson.md` — Learning content (Markdown)

4. **Test the Room**
   - Complete all objectives yourself
   - Verify flags are reachable
   - Test all hints
   - Check estimated time accuracy

5. **Submit for Review**
   - Peer review by content team
   - Technical validation
   - Accessibility check
   - Approval → Published

### Quality Standards
- All commands must work as documented
- Hints must be genuinely helpful
- Lesson content must be accurate and current
- Estimated time within 20% of actual
- No dead ends or impossible states
- Accessible to screen readers
