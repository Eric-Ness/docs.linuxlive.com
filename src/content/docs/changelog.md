---
title: Changelog
description: What each release of the linuxlive build pipeline added, from v0.1.0 to v0.11.5, newest first.
---

These are the releases of the open-source build pipeline, [Eric-Ness/linuxlive](https://github.com/Eric-Ness/linuxlive), that linuxlive.com and the template build with. A distro repository builds with the release named in its `.github/workflows/build.yml`; see [Pin a release](/spec/github-actions/#pin-a-release). Dates are when each release was tagged.

## v0.11.5 (27 December 2026)

- **Message boxes get the right corners in linuxlive's Cinnamon look.** In older-style (GTK 3) apps, message boxes and their buttons ignored the style's corner setting and used a far too large one. They now have the same corners as the rest of the desktop, square ones included.
- The pipeline's check that every package in the catalog still exists now covers every package it can install, on all three bases and on ARM64.

## v0.11.4 (23 December 2026)

- **A kiosk with linuxlive's Cinnamon look no longer fails its build.** Kiosk mode shows one app full screen, with no desktop, but the build still looked for the look's theme and welcome window and failed every time. It now skips those checks in kiosk mode.

## v0.11.3 (23 December 2026)

- **A package listed by a name another package provides no longer fails the build.** On Debian 13, `dnsutils` is only a name: apt installs `bind9-dnsutils` for it. The tools were installed, but the build looked for a package literally called `dnsutils` and failed its check. It now counts the name as installed. Fedora already did.
- The Debian test example lists `dnsutils`, so every release checks this.

## v0.11.2 (21 December 2026)

- **No more "This configuration is likely broken" at startup in VirtualBox.** VirtualBox's virtual graphics card imitates VMware's, and Linux's driver for it printed three harmless lines before the boot splash. Kernel errors now stay off the boot screen (`loglevel=3`), on every base, live and installed. They are still in the log (`journalctl -k -b`), and critical ones still show.
- The build checks that the installed system has the setting.

## v0.11.1 (19 December 2026)

- **A pale wallpaper no longer fails a styled Cinnamon build.** The look's welcome window covers much of the test screen, so a light wallpaper could miss the wallpaper check by a fraction even though the desktop was right. With `branding.look: linuxlive`, the build now measures the wallpaper around that window.

## v0.11.0 (19 December 2026)

- **A look of linuxlive's own for Cinnamon** (experimental): `branding.look: linuxlive` gives a Cinnamon distro a theme, panel, menu, icons and folders of its own, and a welcome window at login. It comes in five styles, and [branding.style](/spec/reference/#brandingstyle) changes the colours, corners, panel, menu, title bars, fonts, icons and folders of each. It works on Ubuntu, Debian and Fedora. Without the field, Cinnamon looks as it did before.
- The build checks that the running desktop has the theme, every panel applet and the menu, on the live system and on an installed one.
- **Apps pinned to Cinnamon's panel now show there.** Cinnamon names a Flatpak's launcher in its own way, so pinned Flathub apps were left off the panel.
- Seven new examples, `look-*.yaml`. CI builds and boots three of them, one on each base. See [Examples](/spec/examples/).

## v0.10.1 (9 December 2026)

Fixes found by booting the Debian ISOs in VirtualBox:

- **A Debian distro's boot splash shows its own logo.** With GNOME, Debian's `desktop-base` package made the splash show Debian's logo instead of the distro's. linuxlive now puts the distro's logo back, and the build checks the logo the splash will draw, on the live system and on an installed one.
- **Shutting down from a CD or DVD no longer hangs for about 90 seconds.** Debian's live system ejected the disc and then waited for Enter behind the splash. The disc still ejects, without the prompt. USB sticks were never affected; neither are Ubuntu and Fedora.
- **Installed Debian systems start with the boot splash** instead of scrolling text: the installer adds `splash` to the kernel command line, which Debian leaves out by default.

## v0.10.0 (9 December 2026)

- **Debian 13 as a third base:** `base: debian` builds on Debian 13 (trixie), beside Ubuntu 26.04 and Fedora 44, with GNOME (Debian's `gnome-core`), KDE Plasma or Cinnamon (an X11 session), for `amd64` and `arm64`. Secure Boot uses Debian's own signed shim and GRUB, with the MOK manager from `shim-helpers-*-signed`. See [Catalog](/spec/catalog/#bases).
- Debian boots live through live-boot and live-config. The ISO keeps the system in `live/` (`live/vmlinuz`, `live/initrd.img`, `live/filesystem.squashfs`) and starts it with `boot=live components quiet splash`. live-config makes the live user `live` and is given the spec's language, time zone and keyboard.
- Debian-based distros install like Ubuntu's: from the ISO, with no network, with the same installer, and the installed system updates with apt.
- **Persistence on Debian:** `persistence: true` now works on Ubuntu and Debian; Fedora still refuses it. live-boot saves to a partition labelled `persistence`, which linuxlive makes in the free space after the ISO on the first saving boot (it needs at least 512 MiB), so that boot's changes are kept too. The boot menu works as on Ubuntu, and CI's persistence test boots the stick twice on Debian too. See [persistence](/spec/reference/#persistence).
- `packages` on Debian are names from Debian's archive, installed with apt. Debian images never install `firefox-esr` or `thunderbird` (apps come from Flathub), `dracut`, `cloud-init`, or `bsd-mailx` and `exim4`, a mail server Cinnamon would otherwise bring.
- **A default web browser on every base:** a spec with Firefox, or else Chromium, makes it the system's default browser, in `/etc/xdg/mimeapps.list`.
- Heroic Games Launcher can be built for `arm64`, now that Flathub builds it.
- Five new examples on Debian: `testos-debian` (KDE Plasma), `lawndarts-debian` (Cinnamon), `settings-debian` (GNOME, Spanish, every setting and persistence), `kiosk-debian` (a Firefox kiosk in French) and `macvm-debian` (ARM64, GNOME). CI builds and boots all sixteen examples; only the Ubuntu and Fedora TestOS and Lawn Darts are published for download. See [Examples](/spec/examples/).

## v0.9.7 (8 December 2026)

- **Discover no longer reports "Update Issue" on Fedora systems installed from the stick.** Such a system now names its image with the `containers-storage` transport, so Discover and `rpm-ostree` treat it as local and do not try to reach a server. Flatpak updates were never affected, and systems installed from a published image are unchanged.
- The install test checks the installed image's transport: `containers-storage` for stick installs, `registry` for the rest.
- A system installed from a v0.9.6 stick can be fixed in place; see [Installing](/help/installing/#updates-on-fedora).

## v0.9.6 (4 December 2026)

- **Fedora-based ISOs install without a published image.** ISOs from **Build it for me**, and any build without `publish-image`, were live only on Fedora. They now install from the stick, with no network, and the disk still needs 20 GB. A system installed this way gets no new builds of itself, and the installer says so before it starts. Builds that publish their image install from the registry as before.
- Installing from the stick shows real progress. It is slower than a download on a good connection, because the stick is read twice: about 10 to 17 minutes in CI's virtual machines.
- Unpublished Fedora builds are install-tested with the virtual machine's internet off, from UEFI and from BIOS starts, and the installed system must have no failed services.

## v0.9.5 (27 November 2026)

- Refreshing software metadata no longer asks for a password. App stores such as GNOME Software refresh Flatpak and PackageKit data while the live session is briefly idle, and polkit asked for an administrator password. A polkit rule now allows those two refreshes for local users on every base and desktop.

## v0.9.4 (21 November 2026)

- **Builds no longer fail when Docker Hub limits anonymous pulls.** Ubuntu's base image now comes from Amazon's mirror of Docker's official image, `public.ecr.aws/docker/library/ubuntu:26.04`, with the same digest. A new step pulls the base image before the build, trying the mirror and then Docker Hub over three rounds.
- `check_catalog.py` checks images on public.ecr.aws as well.

## v0.9.3 (21 November 2026)

- **Installed Fedora systems show the boot splash.** They started without `rhgb`, so Plymouth showed the text console instead of the distro's splash. The image now carries `rhgb quiet` for bootc to apply when it installs the system, and keeps it on updates.
- The install test fails an installed Fedora disk whose kernel command line lacks `rhgb`.

## v0.9.2 (23 October 2026)

- **Cinnamon can print on Ubuntu, without an error at every login.** Cinnamon's printers applet runs `lpstat`, which nothing installed, so its helper crashed at every login and Ubuntu showed an "internal error" notice. Cinnamon on Ubuntu now installs `cups`, `cups-bsd` and `system-config-printer`.
- **Fedora's Cinnamon gets its printer settings:** `system-config-printer` and `cups-pk-helper`, as Fedora's own Cinnamon spin has.
- **A crash fails the build.** The boot check reports every crash (crash reports, core dumps, a Python program's exception) and notices a desktop shell that crashed and came back. Any crash in the live session or on the installed desktop now fails `session` or `install`. The session check also fails if a program Cinnamon's printers applet runs is missing.
- Emulated ARM64 tests run on a Neoverse N1 processor model, not QEMU's `max`, which made gnome-shell crash in emulated boots of heavy sessions.
- Known: Cinnamon on Ubuntu sometimes crashes in Mesa's llvmpipe shortly after login (about one boot in eight, under a virtual machine's software graphics). Since this release that fails the build when it happens.

## v0.9.1 (22 October 2026)

- **Boot splash on BIOS.** The boot menu now starts Linux in a graphical mode on BIOS too, so PCs and virtual machines in BIOS mode (VirtualBox's, for example) show the boot splash as UEFI ones do, instead of the text splash. **safe graphics** still uses text.
- The example boot splash lays itself out again when the screen changes size partway through the boot. Splash scripts should do the same; see [Boot splash](/spec/boot-splash/).
- Every boot mode, BIOS ones included, now keeps its screenshots from before the system is up (`boot-*.png`).

## v0.9.0 (21 October 2026)

- **Boot splashes of your own:** `branding.splash`, a Plymouth script and up to 24 PNG images, replaces the logo over a spinner. The logo is still there for the script, as `watermark.png`. See [Boot splash](/spec/boot-splash/).
- **Pinned dock apps:** `settings.dock` pins up to 12 of the distro's apps after the file manager, in order, on GNOME, KDE Plasma and Cinnamon. See [The dock](/spec/dock/).
- CI checks that the splash's script, images and Plymouth's script plugin are in the initramfs, and that the logged-in user's dock holds exactly the spec's list. Boots that wait for the desktop also keep a few screenshots from before it (`boot-*.png`), where the splash shows.

## v0.8.2 (21 October 2026)

- **Pale wallpapers pass the screenshot check.** A pale or grey wallpaper has almost no colour for the check to look for, so it failed even when it was on screen. Such wallpapers are now matched by their main colours, which must cover half of a screenshot, and the desktop must not be blank.
- The time zone check treats `UTC` and its other names, such as `Etc/UTC`, as the same zone.

## v0.8.1 (18 October 2026)

- **Desktop icons on slow machines.** On Ubuntu with GNOME, the desktop icons (the installer's among them) could fail to appear on slow or emulated machines; they now get 30 seconds to show instead of 3. CI checks that the icons are drawn on Ubuntu GNOME's live desktop.

## v0.8.0 (18 October 2026)

- **ARM64 ISOs** for virtual machines on Apple-silicon Macs (UTM, Parallels, VMware Fusion): `arches: [amd64, arm64]` builds one ISO for each. ARM ISOs boot through UEFI only. In GitHub they build in their own job, `build arm64`.
- The catalog knows which CPUs Flathub builds each app for. A spec with `arm64` that lists an app built only for PCs (Thunderbird, Blender, OBS Studio, Steam, Lutris, Heroic, Discord) is refused when it is checked, not late in the build.
- The installer's icon on Ubuntu GNOME's live desktop opens again: it was shown as untrusted.
- Firefox no longer shows first-run dialogs (terms of use, onboarding, importing, Mozilla's suggestions) over the distro's own home page.
- CI starts every Flatpak app, not just the first, and slow sessions get more time: app starts are retried, and `tuned-ppd` is restarted when `tuned` is slow to answer.

## v0.7.0 (16 October 2026)

- **Save to the USB stick:** `persistence: true` keeps the live system's files, settings and added apps on the stick it runs from, with a second boot entry that starts clean. Ubuntu-based distros only. CI boots a stick twice and checks the second boot finds what the first saved.

## v0.6.0 (16 October 2026)

- **Any app from Flathub:** the new `flathub` list takes Flathub IDs beside the catalog's `apps`. `validate --online`, which the GitHub build now runs first, checks each with Flathub's API. A Flathub app can be the kiosk app.
- Thunderbird's Flathub ID is now `org.mozilla.thunderbird`. `validate --online` warns about an app on a runtime that gets no more updates.

## v0.5.0 (16 October 2026)

- **Settings:** `settings` sets the language (with the base's translations), keyboard layout, time zone, computer name, automatic login on installed systems and menu entries to hide.
- **Firefox's home page and bookmarks:** `firefox`, set as policies for everyone. With bookmarks, Firefox's own defaults are left out.
- **Kiosk mode:** `kiosk` starts one app full screen with no desktop around it. The **Install** boot entry still starts the desktop.
- None of these run code of the spec's own, so a spec with them can still be built with **Build it for me**.
- Flatpak apps start in Ubuntu live sessions, which they did not before; CI now starts one in every live and installed session.
- Five new examples, built and booted by CI, use every option on both bases and all three desktops.

## v0.4.2 (14 October 2026)

- The install test uses a 64 GB disk, so large distros fit.

## v0.4.1 (14 October 2026)

- The Fedora installer's window finds the disks; it found none before.
- Each build is named: `/etc/os-release` gets a `BUILD_ID` of the date and the run number, so a monthly rebuild of one version can be told from the last.

## v0.4.0 (14 October 2026)

- **Extras:** a spec can add its own `packages` from the base's archive, `files` under `/etc` or `/usr`, `scripts` (run while the image is built, at an installed system's first boot, or at each user's first login) and GitHub `repos` built in at an exact commit. CI checks each in the live session and on the installed disk. Repos and their commits are listed in the ISO's package list.

## v0.3.0 (14 October 2026)

- **Fedora-based ISOs install too,** with the same icon, boot entry and installer as Ubuntu's. With `publish-image: true` the build pushes the system image to the repository's packages on ghcr.io, tagged `:latest` once verified. The installer installs from it, so installing needs the internet, and installed systems update from it with `bootc upgrade`.
- KDE's Welcome Center, which showed Fedora's logo, no longer opens, and installed systems no longer show the installer's icon.

## v0.2.0 (13 October 2026)

- **Ubuntu-based ISOs install themselves:** an "Install" icon on the live desktop and an "Install" boot-menu entry open a small installer that erases one whole disk (after you type erase) and installs the system with your user, booting under UEFI with Secure Boot and under BIOS. CI installs both Ubuntu examples unattended and boots the installed disks.

## v0.1.3 (13 October 2026)

- Every ISO comes with `<name>.iso.packages`: each installed package, its version and its source package, so the matching source can be found in Ubuntu's and Fedora's archives.
- The boot check watches the desktop shell until the test ends, and CI fails if it crashes late.

## v0.1.2 (12 October 2026)

- CI fails if any system service fails in the live session.
- Ubuntu ISOs carry `md5sum.txt`, so Ubuntu's own medium check passes.
- `mcelog` no longer starts, and fails, in virtual machines on Fedora.
- Live sessions start no update notifiers, and KDE's welcome window no longer offers an installer the image does not have.

## v0.1.1 (12 October 2026)

- Ubuntu's and Fedora's logos, which are their trademarks, are replaced: Fedora images use Fedora's neutral `generic-logos`, KDE's launcher shows the distro's logo, Ubuntu's dock shows GNOME's grid icon for Show Apps, and text consoles name the distro.
- CI reports a desktop shell that crashes after login.

## v0.1.0 (11 October 2026)

- The first release. A spec compiles to a container build for Ubuntu 26.04 or Fedora 44, with GNOME, KDE Plasma or Cinnamon, Flatpak apps from the catalog, a wallpaper, a logo and an accent colour. The result is a hybrid live ISO that boots on BIOS and UEFI, Secure Boot included, from a DVD or a USB stick.
- The reusable GitHub workflow, `build.yml`, builds a spec from any repository, boots the ISO in QEMU in five ways and checks it against the spec.
