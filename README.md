# ReelBlock

**Take control of your Instagram time.**
ReelBlock blocks Instagram Reels on Chrome desktop while leaving messages, posts, stories, comments and profiles untouched. One click turns it ON or OFF.

## Install (about 1 minute)

1. **Unzip** `ReelBlock.zip`. You'll get a folder called `ReelBlock`.
   Keep this folder somewhere permanent (Chrome loads the extension from it).
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top-right switch).
4. Click **Load unpacked** and select the **`ReelBlock`** folder (the one containing `manifest.json`).
5. Click the puzzle-piece icon in Chrome's toolbar and **pin ReelBlock**.

Works on Chrome 111+ (Windows, macOS, Linux). Also works in other Chromium browsers such as Edge, Brave and Opera.

## Use

Click the ReelBlock icon:

- **Reels Blocked** (ON, default): Reels are blocked.
- **Reels Allowed** (OFF): Instagram works normally. The toolbar icon shows an "OFF" badge.

The switch applies instantly to every open Instagram tab and is remembered after you restart Chrome. Each person's setting is stored privately in their own browser.

## What it does

- Redirects `instagram.com/reels/…`, `/reel/…`, `/<user>/reels/…` to the Instagram home page.
- Blocks clicks on Reel links (feed, profiles, explore, search, DMs) and shows a small notice.
- Hides the Reels button, profile Reels tab, Reel posts in the feed and Reel tiles.
- Handles Instagram's in-page navigation without reloading.

## Privacy

ReelBlock collects nothing, has no server, no account and no analytics. It only runs on instagram.com and stores a single ON/OFF value in your browser.

## Known limitations

- Instagram sometimes serves a Reel under a regular `/p/<id>/` link. These can't be told apart by URL, so they may still open.
- Instagram changes its page layout often; hiding of feed/explore elements is best-effort. URL blocking is the reliable layer.
- Inside Direct Messages, Reels are not hidden (so conversations aren't altered), but opening a shared Reel is blocked.

## Update / Uninstall

- Update: replace the folder contents with the new version, then click the reload icon on `chrome://extensions`.
- Uninstall: click **Remove** on `chrome://extensions`.
