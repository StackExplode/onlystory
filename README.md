# Onlystory

Read stories from **Blue Archive, Project SEKAI, and Girls' Frontline 1 & 2** in one app, with original visuals, audio, choices, bookmarks, and offline reading.

## Download

[**Browse releases on StackExplode**](https://github.com/StackExplode/onlystory/releases)

| Platform    | Download                                                             | Open                                     |
| ----------- | -------------------------------------------------------------------- | ---------------------------------------- |
| Windows x64 | [Portable .exe](https://github.com/StackExplode/onlystory/releases)  | Run it. No installation needed.          |
| Windows x64 | [Installer .exe](https://github.com/StackExplode/onlystory/releases) | Install, then open Onlystory.            |
| Linux x64   | [tar.gz](https://github.com/StackExplode/onlystory/releases)         | Extract, then run `./onlystory-desktop`. |

The StackExplode fork currently has no published release assets; these links open its Releases page. Windows apps are unsigned. Linux needs a graphical desktop and Electron's system libraries.

## Get started

[Watch the Blue Archive demo on YouTube](https://youtu.be/5lmKZqsqZWI).

1. Open a game and find a story.
2. Download it, then choose **Read story**.
3. Downloaded stories stay available offline. Progress saves automatically.

**Blue Archive and Project SEKAI** provide story downloads; **Girls' Frontline 1 & 2** currently need a separately prepared local library. Blue Archive files are fetched only after you select stories to download, not automatically when Onlystory starts. The desktop app downloads the required original files directly from the official game CDN and verifies them; you do not need to install the game or configure an account. In a browser, use **Import original files** to download the listed files yourself and select them (or their folder); the browser verifies and imports them locally.

Event badges **JP / CN / EN** show supported dialogue languages. Availability varies by story.

For Blue Archive, follow the [getting-started guide](docs/blue-archive-get-started.md) to download a whole collection, choose a dialogue language and set up the reader.

To run Onlystory in a browser, follow the [web app setup instructions](docs/standalone-app.md#using-the-web-app). Blue Archive stories require downloading the original files and selecting them in the app to import.

### Configure a proxy for desktop downloads

The desktop app fetches pinned Blue Archive originals with Electron's Node.js
runtime. Electron 44.9.3 includes Node.js 24.22, which supports environment
proxies when `NODE_USE_ENV_PROXY=1` is set. Set these variables in the same
terminal before launching the app, replacing the example address with your
HTTP/HTTPS proxy:

```sh
export HTTP_PROXY=http://proxy.example.com:8080
export HTTPS_PROXY=http://proxy.example.com:8080
export NO_PROXY=localhost,127.0.0.1
export NODE_USE_ENV_PROXY=1
# From the extracted Linux release directory:
./onlystory-desktop
```

In PowerShell, set the same variables and launch the portable app in that
window:

```powershell
$env:HTTP_PROXY = 'http://proxy.example.com:8080'
$env:HTTPS_PROXY = 'http://proxy.example.com:8080'
$env:NO_PROXY = 'localhost,127.0.0.1'
$env:NODE_USE_ENV_PROXY = '1'
.\Onlystory-0.3.1-portable-x64.exe
```

`HTTPS_PROXY` is the proxy used for the game's HTTPS CDN requests; `NO_PROXY`
lists hosts that should connect directly. This setting applies to desktop
downloads, not browser-based BA import, where you download the listed source
files yourself. See the
[Node.js proxy environment-variable reference](https://nodejs.org/learn/http/enterprise-network-configuration).

## Headless Linux deployment

For a server without a desktop environment, deploy the **web app**, not the
Linux desktop archive (which requires a graphical desktop). Download
`Onlystory-web.zip` from the [StackExplode Releases page](https://github.com/StackExplode/onlystory/releases),
extract it, and install Node.js 22.12 or newer on the server:

```sh
unzip Onlystory-web.zip -d onlystory-web
cd onlystory-web
node serve.mjs
```

The web server listens on `127.0.0.1:4173`. Keep it running with a service
manager such as systemd, and put an HTTPS reverse proxy (for example, Nginx)
in front of it for remote access. The included server intentionally does not
bind to a public interface. HTTPS is required for browser installation and
offline features on non-localhost addresses. See the [deployment guide](docs/deployment.md)
for network, browser and hosting checks.

The release web package is ready to run; a source checkout's build also needs
the project's generated catalog metadata. Rebuilding app code is optional when
using the release package.

Onlystory does **not** download Blue Archive resources when the server starts.
In the desktop app, select stories and start a download to fetch the required,
pinned original game files directly; no installed game or manual file
configuration is needed. In a headless web deployment, each reader uses the
browser importer: download the files listed by **Import original files**, then
select those files or their folder. The browser verifies the originals and
prepares the selected stories on that device; the server does not fetch or
store them. See the [Blue Archive import guide](docs/blue-archive-get-started.md#using-the-browser-version)
for details.

## Screenshots

Shown in dark mode.

Game library and reading progress.

![Game library and reading progress](docs/screenshots/game-library.png)

Blue Archive collections with school filters, search and card layouts.

![Blue Archive collections with a left sidebar, school filters and searchable cards](docs/screenshots/blue-archive-catalog.png)

Story lists keep collection artwork, dialogue languages and reading progress beside searchable chapters.

![Blue Archive collection sidebar beside its searchable story list](docs/screenshots/blue-archive-stories.png)

Blue Archive reader with chapter navigation and English dialogue.

![Blue Archive reader with chapter navigation and English dialogue](docs/screenshots/blue-archive-reader.jpg)

## Main features

- Shared catalog and story-list sidebars, with search, filters and list, table or card layouts.
- Original story scenes with character animation, backgrounds, music, voices and choices where supported.
- A story progress bar with choice markers. Seek along your selected route; unanswered choices pause further navigation.
- A dialogue language switch in the reader. App menus and catalog titles have separate language settings.
- Automatic progress saving, passage bookmarks, searchable history and named save points.
- Auto reading, fast-forward, keyboard shortcuts and a chapter panel for moving between stories.
- Light, dark and game themes, adjustable dialogue opacity, text size, reading speed and audio levels.
- Whole-collection downloads, download history and offline reading after installation.

## Development

### Build a desktop release from source

You need Git, Node.js 22.12 or newer (Node.js 24 is recommended), npm, and an
internet connection for npm packages and the pinned Electron, FFmpeg and Live2D
build assets. No installed game or prepared private story library is needed to
compile the app. On a clean checkout, the generated story catalogs are not in
Git; `setup-ci` creates empty catalog placeholders so TypeScript can build. It
does not recreate a maintainer's offline story library. The `predev` and
`prebuild` hooks create the Blue Archive chapter index from the checked-in
download recipes. It contains chapter and collection metadata, not story text
or game media; readers still import original files in the browser. To build:

```sh
git clone https://github.com/StackExplode/onlystory.git
cd onlystory
npm ci
node scripts/setup-ci.mjs
npm run desktop:build -- --platform=linux
```

The Linux command creates an x64 `.tar.gz` desktop release in `release/`.
Run it on Linux; the resulting Electron app requires a graphical desktop to
launch. To produce the Windows x64 portable executable and installer, build on
Windows and run:

```powershell
npm run desktop:build -- --platform=win32
```

Windows packages are written to `release/` as well. These commands build
artifacts locally; they do not upload or publish a GitHub Release. If your
network uses a proxy, configure it before `npm ci` and the build as described
above; Node.js 22 users need version 22.21 or newer for Node `fetch` proxy
support. For browser development instead, run `npm run dev` and open
<http://127.0.0.1:4173>. Run `npm run check` before committing.

### Build the web release from source

From the clone prepared above, build the web application and package it for
local or hosted use. `npm run build` generates the metadata-only Blue Archive
chapter index from the committed recipes:

```sh
npm run build
npm run package:web
```

This writes `release/Onlystory-web.zip`. It contains the browser app and a
loopback web server, but no desktop runtime, prepared private story library or
game media. On another machine, extract the ZIP, install Node.js 22.12 or newer,
and run `node serve.mjs`; see [headless Linux deployment](#headless-linux-deployment)
for remote hosting. To work on the web app without creating a release archive,
run `npm run dev` and open <http://127.0.0.1:4173>.

### Read the host library from an iPad through Tailscale

Use the optimized build for remote reading. The development server includes large
debugging files and takes much longer to load over the network.

```sh
npm run serve:library
```

In another terminal:

```sh
tailscale serve --bg 4174
```

Open <https://wtb.tailf4ab12.ts.net/> on the iPad with Tailscale connected, without
adding a port. Prepared stories in this host's local library open directly; the
iPad does not need to download or import them first. Browser downloads are only
needed for reading offline on the iPad.

After rebooting, run `npm run serve:library` again and leave it running. Tailscale
Serve retains its background configuration. The Vite configuration permits the
exact hostname above for both development and preview. After fixing a connection
failure, reload the iPad tab to refresh host-library detection.

## More

- [Available stories, languages, and voices](docs/content-inventory.md)
- [Setup, downloads, and offline reading](docs/standalone-app.md)
- [Build and hosting](docs/deployment.md)
- [Technical reference and known limits](docs/project-reference.md)
