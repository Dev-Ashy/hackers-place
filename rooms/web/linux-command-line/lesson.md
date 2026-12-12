# Linux Command Line

## Introduction

Everything in this academy — and most of the real cybersecurity world — happens on a terminal. Servers run Linux, and attackers, defenders, and administrators all speak the same language: commands. This room gives you the reflexes to move around a Linux system confidently. It is your second step after learning the security basics.

## Concept: The filesystem is a tree

Linux organizes everything under a single root directory `/`. Every file lives somewhere inside this tree:

```
/            root
├── home     user home directories (your playground)
├── etc      system configuration files
├── var      variable data: logs, caches
├── usr      installed programs
├── tmp      temporary files
└── bin      essential commands
```

Two important ideas:

1. **Absolute vs relative paths.** `/home/operator/flag.txt` is absolute — it starts at the root. `docs/README.txt` is relative — it is interpreted from where you currently are.
2. **Hidden files.** Any file whose name starts with a dot (like `.bash_history`) is hidden by default. The `-a` flag on `ls` reveals them.

## Concept: The three commands you will run the most

| Command | What it does |
|---------|--------------|
| `pwd`   | Print **working directory** — where am I? |
| `ls`    | Li**s**t files in a directory |
| `cd`    | Change directory — move around |

`cat` (concatenate) prints a file to the screen; `head` shows the first lines; `tail` shows the last lines. These four commands let you read anything on a system.

## Concept: Searching

When a system has hundreds of files, you do not browse — you **search**:

- `grep PATTERN FILE` — prints lines in a file that contain a pattern.
  `grep WARNING /var/log/app.log`
- `find / -name "*.ini"` — locates files anywhere on the filesystem by name.

These two commands are superpowers on any Linux box — for administrators and for attackers alike.

## Concept: Permissions

Run `ls -l` and you will see a permission string like `-rw-r--r--` at the start of each line. It is ten characters: file type, then three groups of three (owner / group / others), each with `r` (read), `w` (write), `x` (execute):

```
-rw-r--r--  operator  operators  operator  flag.txt
^ ^^ ^^ ^^  owner     group
```

A world-readable file (like the config in this room) can be read by **any** user on the system — one of the simplest misconfigurations attackers look for.

## Exercise

Work through these on the training server:

1. `whoami` and `pwd` — confirm your identity and location.
2. `ls -la /home/operator` — what is in your home directory?
3. Search the log for warnings:
   ```
   grep WARNING /var/log/app.log
   ```
4. Find the config file anywhere on the system:
   ```
   find / -name config.ini
   ```
5. Read it with `cat` — notice the plaintext password and the flag.
6. Read the flag in your home directory: `cat /home/operator/flag.txt`

## Why this matters

Almost every attack in later rooms begins with an attacker running `ls`, `cat`, `grep`, and `find` on a compromised machine to understand it and find valuable files. By learning to use these commands fluently, you are also learning to **recognize** what an attacker might be doing, and you will be ready to hunt for it later in the Blue Team batch.

## Recap

- The filesystem is a tree rooted at `/`; paths can be absolute or relative.
- `pwd`, `ls`, and `cd` are your navigation trio; `cat`, `head`, `tail` read files.
- `grep` searches file contents; `find` searches for files by name.
- Permissions show who can read, write, or execute a file — world-readable means world-visible.

## Next room

You can now operate a Linux box. Next you will learn what happens **behind the terminal** — the networks that connect all these machines. Head to **Networking Fundamentals** to meet TCP/IP, ports, and DNS.
