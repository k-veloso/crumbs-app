---
layout: ../layouts/ArticleLayout.astro
title: Privacy Policy
description: How Crumbs handles page and ChatGPT content, timestamps, preferences, optional site suggestions, network requests, and clipboard access.
---

# Privacy Policy for Crumbs – Page & ChatGPT Outline, Markdown & JSON Reader

Last updated: December 30, 2026

Crumbs helps people navigate structured web pages and supported AI conversations, and read standalone Markdown and JSON documents. It processes page headings and eligible Markdown and JSON content in the current browser tab to provide these features.

## Information Crumbs Handles

Crumbs handles the following information locally on the user's device:

- Website content: visible page headings and the contents of eligible standalone Markdown and JSON documents are read to build the outline and rendered reader.
- AI conversations: Crumbs processes ChatGPT questions, answers and headings in memory to build the outline and support search. It reads available times from the current conversation on the page without making an additional conversation API request.
- Message times: Crumbs saves conversation and message identifiers, timestamps, their source and retention information locally. Version 1.0.0 records question times. The upcoming 1.1.0 release also records ChatGPT’s last update time for completed answers when available. If you enable approximate times, Crumbs can record when it observes a new question being sent or, in 1.1.0, an answer finishing. Opening an old conversation does not generate estimated times for past events. Crumbs does not save question or answer text.
- User preferences: appearance, accent, theme, keyboard shortcuts, visible quick buttons, site rules, Markdown and JSON reader settings, and AI Chat settings.
- Browsing-related preferences: when a user chooses Raw view for a Markdown or JSON document, Crumbs stores a SHA-256 identifier derived from its URL or local-file path, together with the Raw preference and selection timestamp. The readable URL/path is not saved in new Raw-view entries. URL fragments are excluded before hashing; query strings remain part of document identity. Crumbs keeps at most 500 entries across both readers. In 1.1.0, each choice expires after 90 days. Crumbs removes expired entries at browser startup or the next saved view change. Hashing reduces readable URL retention but is not encryption or a guarantee of anonymity.

Crumbs does not save the contents of web pages, Markdown or JSON documents.

## Local Storage

Preferences and saved message times are stored using Chrome's local extension storage. They remain on the user's device and are not synchronized by Crumbs or sent to a Crumbs server.

Site rules can be removed in the Crumbs popup. Choosing Rendered view removes the saved Raw-view preference for that document. Saved message times remain after a conversation or tab is closed. They are kept until cleared in AI Chat settings, evicted to meet the 2 MB storage budget, or removed when the extension is uninstalled. Disabling fallback recording stops new approximate times from being recorded; it does not delete existing records or prevent available native times from being saved. Clearing suppresses immediate saving again for conversations currently open in Crumbs. Other locally stored information is removed when the extension is uninstalled.

User-entered site and URL-pattern rules remain readable so they can be displayed, edited, and matched. Hashing happens locally, with no hashing service or new permissions.

## Website Access

Version 1.0.0 uses automatic website access. In the upcoming 1.1.0 release, new installations start with selected sites only. You can run Crumbs temporarily from the toolbar, approve individual sites or choose all sites. A temporary action does not save a site rule. ChatGPT starts off on new installations. Existing settings may carry over on upgrade.

Chrome grants website access to the extension. Features can share access to the same site. Removing a rule releases access that other enabled features no longer need. Path filters and exclusions control where a feature runs within a site. Chrome separately controls access to local files.

## Optional Site Suggestions

In the setup guide for Crumbs 1.1.0, you can add sites yourself or ask Crumbs for suggestions. Chrome may ask for a separate permission for each kind of suggestion.

- **Suggest from my top sites** uses the frequently visited site addresses that Chrome provides to suggest domains for website outlines. Crumbs requests this access only when you ask for suggestions.
- **Suggest from my history** uses URLs and visit times from the last 30 days to find sites where you opened Markdown or JSON files. Crumbs suggests up to 10 domains from matching visits.

Crumbs removes the requested permission after each lookup and retries interrupted cleanup when it starts again. Crumbs processes these lookups on your device and shows domain names. Crumbs does not save or send the underlying browsing records. Only domains you confirm are saved as site rules in Chrome's local extension storage. You can remove those rules in the Crumbs popup.

## Network Requests and Third Parties

The Crumbs extension has no account system, analytics, advertising, telemetry, or developer-operated backend. It does not sell or share user information with third parties.

In 1.1.0, when a recorded demo comes into view during setup, Chrome can load video from addcrumbs.com without a click. The host receives ordinary request information such as your IP address and the video requested. Crumbs does not include page contents, messages, saved settings or site suggestions in these requests.

When rendered Markdown references an image or another web resource, the browser may request that resource directly from the host named in the document. Those requests behave like ordinary browser requests and are subject to the referenced host's privacy practices. Clicking a link in a document navigates normally. Mermaid diagrams, syntax highlighting, math and JSON rendering run from code packaged with the extension and do not use a rendering service. JSON is read from the text already loaded in the tab; Crumbs does not request the response URL again.

The addcrumbs.com website uses [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) to measure page views and loading performance without cookies. This runs only on the website. The extension does not include the analytics script.

This documentation site is hosted by GitHub Pages. Visiting it is subject to [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Clipboard

Crumbs can write code, diagram source, Markdown text, JSON source values or JSON Pointer paths to the clipboard only after the user selects a Copy control. Crumbs does not read the clipboard.

## Data Use and Sharing

Information handled by Crumbs is used only to provide the page and conversation outlines, Markdown and JSON readers, and user-selected settings. It is not used for advertising, profiling, creditworthiness, lending, or purposes unrelated to the extension's single purpose.

Crumbs' use of information received from Google APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Security

Crumbs does not transmit handled page content or saved preferences to the developer. Because the extension processes information locally, users should still avoid enabling extensions on pages containing sensitive content unless they are comfortable granting the browser access described during installation.

## Changes to This Policy

This policy will be updated when Crumbs' data practices change. The updated date at the top of this document will identify the latest revision. Material changes will also be disclosed in the Chrome Web Store listing and extension interface when required.

## Contact

For privacy questions, email [support@addcrumbs.com](mailto:support@addcrumbs.com). You can also see our [contact page](../contact/) for support options. GitHub issues are public, so do not include passwords, private documents, health or financial information, or other sensitive personal information.
