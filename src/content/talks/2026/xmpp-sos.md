---
title: "XMPP SoS"
event: "40c3-2026"
date: 2026-12-30
rating: 3
tags: [xmpp, messaging, federation]
---

## Alternatives covered

- **Matrix:** no internet standard, so it is subject to change.
- **Signal:** mobile focused. The app relies on push notifications (binary blobs from Google) and the backend is centralised. Strong encryption, but meh from a hosting point of view.
- **SimpleX:** not standardised, subject to change.
- **IRC:** you can create networks of servers, but the servers are still very centralised.
- **Delta Chat:** works on top of email, which bridges the adoption gap.

## XMPP

- Federated protocol that exchanges data as XML. It really federates; there is no single central server.
- Extensible: extensions are standardised in format, not implementation.
- Supported pretty much everywhere.
- Lightweight, efficient and scalable. A Raspberry Pi is enough to host it.
- End-to-end encryption, with a post-quantum standard still in progress.

## Why use it

- Open standard, so anyone can implement it without fear of lawsuits (e.g. for robots talking to each other).
- Lots of XMPP software, and no vendor lock-in.
- Global, with no single jurisdiction.
- Provider list: [polarian.dev](https://polarian.dev/)

## My take

Eh talk I guess. The moment I remembered Mattermost exists I kind of lost motivation. But since XMPP is a framework, even if I don't use it as a chat system, I could use it for agents or something.

It is very hard to justify moving to open-source messaging when the bulk of people are on Telegram and Discord. By extension, I should start preparing a consolidated system to handle messages from different apps.
