---
title: Base
description: Choosing Ubuntu, Fedora or Debian as the starting point, and what the ARM checkbox adds.
---

The first step asks "Which base should it start from?". The base is the Linux distribution your distro is built on. It decides where the system's packages come from, how long they are updated, and how installed computers update.

## Ubuntu, Fedora or Debian

| | Ubuntu 26.04 LTS | Fedora 44 | Debian 13 |
| --- | --- | --- | --- |
| The Workshop says | Five years of updates and the most widely used desktop Linux. | Newer software. Installed systems update as one image and can roll back. | Stable and community-made, with no company behind it. |
| How it is built | Starts from Ubuntu's container image and installs the desktop with apt | Starts from Fedora's Atomic desktop images (Silverblue for GNOME, Kinoite for KDE Plasma, a base Atomic image for Cinnamon) | Starts from Debian's container image and installs the desktop with apt |
| Live boot | casper | dracut's dmsquash-live | live-boot and live-config |
| Installing | From the stick, with no internet; the installed system updates with apt | From the image your build published to GitHub, which needs the internet, or else from the stick, after which it does not update itself | From the stick, with no internet, with the same installer as Ubuntu; the installed system updates with apt |
| Save files on the USB stick | Yes, if you turn it on in [Settings](/workshop/settings/) | Not yet | Yes, if you turn it on in [Settings](/workshop/settings/) |
| Packages in [Extras](/workshop/extras/) | Ubuntu's names, from its archive (for example `vim`) | Fedora's names (for example `vim-enhanced`) | Debian's names, from its archive (for example `vim`) |

Ubuntu is the one picked when you open the Workshop. If you are not sure, keep it: it has the longest support.

Pick Fedora for newer versions of everything, and for installed computers that update as a whole image and can roll back to the one before. Fedora ISOs are larger: in the pipeline's test runs, Fedora ISOs were about 4 to 4.5 GiB and Ubuntu's about 2.7 to 2.9 GiB.

Pick Debian for a system made by a community project rather than a company. It works like Ubuntu: the same three desktops, the same installer, apt for updates, and changes saved on the USB stick if you want them. **Build it for me** builds a Debian distro in about the same time as an Ubuntu one.

:::note
A Fedora-based distro made with **Build it for me** installs from the stick, with no internet, but the installed system does not update itself afterwards. Build it in your GitHub, which publishes the system image, if you want installed Fedora computers to get new builds. See [Get it](/workshop/get-it/).
:::

Your apps come from Flathub whichever base you pick, so the same app list works on all three. You can switch base at any time; the other steps keep your choices.

## Also build for ARM (Apple-silicon Macs)

Under the three bases is a checkbox, **Also build for ARM (Apple-silicon Macs)**. It is off to start with.

Tick it and the build makes a second ISO for ARM64, for virtual machines in UTM, Parallels or VMware Fusion on an Apple-silicon Mac. What it means in practice:

- PCs still get the usual ISO. The ARM one is extra.
- The ARM ISO boots through UEFI only. ARM computers have no BIOS.
- It is for virtual machines. A Mac cannot start from the USB stick itself.
- The ARM build takes longer, because its boot tests run emulated.
- The **Boots on** line on **Get it** adds "ARM64 virtual machines on Apple-silicon Macs (a second ISO)".

Some apps are made for PCs only. In the Workshop's list these are Steam, Discord, Lutris, Blender, OBS Studio and Thunderbird. With ARM ticked and one of them chosen, the help under the checkbox turns into a problem, for example:

> Steam, Discord are not made for ARM64: take them out, or build for PCs only.

Flathub apps you added by search are checked the same way, against the Workshop's copy of Flathub's list ("… is not made for ARM64 on Flathub."). The build checks each one with Flathub again before it starts.
