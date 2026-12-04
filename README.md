# OpenDeck Configurator

- [Usage](#usage)
- [Relationship To Firmware Releases](#relationship-to-firmware-releases)
- [Prerequisites](#prerequisites)
- [Starting the Development Environment](#starting-the-development-environment)
- [Running the UI from This Repository](#running-the-ui-from-this-repository)
- [Building](#building)
- [Deploying](#deploying)
- [Packaging Offline Desktop Builds](#packaging-offline-desktop-builds)
- [Cleaning](#cleaning)
- [License](#license)

`opendeck-ui` is the web configurator for the OpenDeck MIDI
platform.

It provides the user-facing configuration interface for OpenDeck devices,
including:

- device identification
- configurable component settings
- preset and system settings
- firmware update checks
- WebUSB and network bootloader firmware updates
- backup and restore

The firmware, hardware targets, and main documentation live in the main
[OpenDeck repository](https://github.com/shanteacontrols/OpenDeck).

*Click the image below for a demo video of the [OpenDeck configurator](https://config.shanteacontrols.com)*

[![Watch the video](https://img.youtube.com/vi/7X2LC0JMfAU/maxresdefault.jpg)](https://youtu.be/7X2LC0JMfAU)

## Usage

The configurator is available in two forms:

- online at [config.shanteacontrols.com](https://config.shanteacontrols.com)
- as offline desktop packages attached to [OpenDeck UI releases](https://github.com/shanteacontrols/OpenDeckUI/releases)

Offline release packages are published per platform:

- `darwin-arm64`
- `darwin-x64`
- `linux-x64`
- `win32-x64`

## Relationship To Firmware Releases

The configurator identifies supported boards by their OpenDeck target UID.
For boards that support firmware updates through the configurator, it also records
the release asset name used for update checks and download links.

Current firmware-update assets are expected to use the flattened release names
produced by the main project release helper, for example:

- `pico.dfu.bin`
- `pico2.dfu.bin`
- `blackpill411.dfu.bin`

## Prerequisites

Local development and CI use the same dev container.

The officially supported host environments are Ubuntu 22.04 and 24.04 with:

* `docker-ce`
* [Visual Studio Code](https://code.visualstudio.com/docs/setup/linux)
* the [Remote Development extension pack](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.vscode-remote-extensionpack)

Also ensure that your user account is in the `docker` group so that Docker commands can run without `sudo`.

## Starting the Development Environment

From the `opendeck-ui/` repository root, run:

```sh
code .
```

VSCode will offer to reopen the repository in the devcontainer. Choose `Reopen in Container`.

The pinned `wenv` image provides Node.js, Yarn, Electron Packager, and Wine. Yarn installs the project dependencies, including Vue and Vite.

## Running the UI from This Repository

From the repository root inside the devcontainer, run:

```sh
make
```

The default target, `make dev`, installs dependencies and starts the development server on port 3002.

If you prefer the direct command, the equivalent is:

```sh
yarn
yarn dev
```

## Building

To build the web application bundle to be published on a web server:

```sh
make prod
```

This runs the Vite production build and writes the output to `dist/`.

## Deploying

Run `make deploy` in the dev container to build and upload the site to the `opendeck-configurator` Cloudflare Pages project. Use `master` as the Pages production branch. Wrangler reads `.env.local` from the repository root. This file is ignored by Git. Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` there once, using a token with **Account → Cloudflare Pages → Edit** for your account.

## Packaging Offline Desktop Builds

Run `make prod` once to build the web bundle, then run `make pkg` for each platform you need.

```sh
make prod
make pkg PLATFORM=linux
make pkg PLATFORM=win32
make pkg PLATFORM=darwin ARCH=x64
make pkg PLATFORM=darwin ARCH=arm64
```

Each command packages the bundle in `dist/` with the Electron runtime selected by `ELECTRON_VER` in the Makefile. The archive is written to `build/OpenDeckConfigurator-<platform>-<arch>.zip`. The defaults are `linux` and `x64`.

Use `darwin-x64` for Intel Macs and `darwin-arm64` for Apple Silicon. Both macOS builds are unsigned and lack notarization, so macOS may ask you to allow the app through Gatekeeper.

## Cleaning

To remove the generated `dist/` and `build/` directories:

```sh
make clean
```

## License

This project is licensed under the Apache License 2.0. See [LICENSE](LICENSE).
