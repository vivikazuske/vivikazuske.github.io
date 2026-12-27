# Brand Brain

**One place for a brand: what gets posted next, what needs approval, how it performs and which rules apply.**

[Open the demo](https://vivikazuske.github.io/brand-brain/) · [Back to the portfolio](https://vivikazuske.github.io)

![Today: the next post and everything that is waiting for approval](docs/screenshots/today.png)

## The problem

A brand usually lives in many places. The plan is in one document, the brand rules are in another, drafts are in a chat and the numbers are in a separate tool. Before anything goes online, someone has to pull it all together.

Brand Brain brings it together in one app, on the phone and on the computer.

## What you can do with it

| Section | What it is for |
| --- | --- |
| **Today** | See the next post and go through everything that needs approval, one post after the other. |
| **Calendar** | See Instagram and LinkedIn as a month, a list or a preview of the finished profile. Add your own events. |
| **Stats** | See which posts and formats work, plus written reports with suggestions. |
| **Ideas** | Write down a thought before it is gone. It is considered in the next plan. |
| **Brand** | Look up colours, logo, type and rules, and copy a colour with one click. |

| Approve a post or ask for a change | Preview the whole profile before posting |
| --- | --- |
| ![A post with its caption and the approve button](docs/screenshots/approve.png) | ![Preview of the Instagram profile grid](docs/screenshots/feed.png) |

## How it works

![Content plan, brand book, Metricool and Muse feed into Brand Brain. Approved posts go to Instagram through Metricool, LinkedIn is posted by hand.](docs/how-it-works.png)

1. **Plan.** The content plan and the brand book are normal documents. Claude, the AI assistant by Anthropic, transfers them into the app.
2. **Decide.** A person approves every post or asks for a change. Requests go back into the plan.
3. **Post.** Approved Instagram posts are scheduled through Metricool, a social media tool. LinkedIn is posted by hand.
4. **Learn.** The app reads Instagram and Facebook numbers from Metricool. Muse, the AI assistant by Meta, files its own reports in Google Drive, and Claude adds them to the app.

## What is real and what is a demo

Brand Brain was built for VZ Consulting and is in use there since December 2026. The working app is private and in German. This folder holds a separate showcase edition in English with the main screens, rebuilt for the browser.

| | Working app (December 2026) | This showcase |
| --- | --- | --- |
| Posts, ideas and approvals | Real, stored in a private database | Invented, your clicks stay in your browser |
| Instagram and Facebook numbers | Read from Metricool | Invented |
| Reports by Muse | Taken from Google Drive, checked twice a week | Invented |
| Scheduling approved Instagram posts | Through Metricool, newly set up | Not included |
| LinkedIn | Posted by hand | Not included |

No results are claimed: the numbers in the demo and in the screenshots are made up.

## Try it

Open the demo, or download this folder and open its `index.html` in a browser. There is nothing to install and no server.

For a quick tour, choose **Approve 4 posts** on the start page, then open **Calendar** and switch to **Feed**.

<details>
<summary>For developers</summary>

HTML, CSS and vanilla JavaScript, no build step and no external requests.

- `js/sample-data.js`: all invented content, with dates relative to today
- `js/store.js`: saves approvals, ideas and events in the browser
- `js/app.js`: screens and interaction
- `css/app.css`: design based on the VZ brand book
- `brand/`, `fonts/`: logo, mascot and typefaces

</details>

## Who made this

Concept, requirements and design decisions: Vivika Zuske, [VZ Consulting](https://vivikazuske.com). The code was written with Claude.

## Scope and privacy

This folder contains no client data, no real performance figures, no unpublished posts and no credentials. The showcase is not connected to Metricool, Google Drive, Muse or any other service.

No open-source license is granted for the code, the logo, the brand design or the PIX mascot. The typefaces Cormorant Garamond and Manrope are used under the SIL Open Font License, see `fonts/`.
