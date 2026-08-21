# SwipeMail

A gamified email-triage web app — swipe through your inbox like a card deck (Tinder-style) instead of scrolling a list. Every action earns XP, completes daily goals, and keeps inbox zero feeling like a game instead of a chore.

## Features

- **Card deck UI** — top emails shown as a stacked 3D pile; cards animate forward as you dismiss them
- **Swipe/tap actions** — Delete, Keep, Favorite, and Reply, each with distinct XP rewards
- **XP & leveling** — animated XP bar with tiers from Rookie to Inbox God
- **Daily goals** — five rotating goals (e.g. delete 3, reply 2, inbox zero) with bonus XP, persisted in `localStorage` and reset at midnight
- **Live search** — filters the card deck by sender, subject, snippet, or category as you type
- **Reply modal** — compose a reply without leaving the card stack
- **Animated background** — mesh-gradient shader with orbiting email-provider icons
- **Toast notifications** — quick feedback after each action and goal completion

## Tech stack

- **React 19** + **Vite**
- **Framer Motion** for gesture-driven card animations
- **Tailwind CSS**
- **@paper-design/shaders-react** for the animated background

## Running locally

```bash
npm install
npm run dev
```

Opens on `http://localhost:5173`.

## Status

Currently runs on local fake email data — real Gmail API integration, persistent cross-session XP, and a mobile version are on the roadmap.
