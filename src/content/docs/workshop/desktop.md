---
title: Desktop
description: The three desktops the Workshop offers, GNOME, KDE Plasma and Cinnamon, and how each handles your branding.
---

The second step asks "Which desktop?". The desktop is what people see and use: the panels, the menu, the file manager and the login screen. All three work on every base.

## The three desktops

| | GNOME | KDE Plasma | Cinnamon |
| --- | --- | --- | --- |
| The Workshop says | A top bar and a dock. Clean and focused. | A taskbar and start menu. Familiar and configurable. | A classic panel and menu. Easy coming from Windows. |
| File manager | Files | Dolphin | Nemo |
| Accent colour | The nearest of GNOME's nine accent colours | Your exact colour | Your exact colour with a [style](/workshop/look/#styles-on-cinnamon); none with Plain Cinnamon |
| Your logo shows | On the login screen | As the application launcher button | As the menu button |
| Your wallpaper shows | Desktop and lock screen | Desktop, lock screen and login screen | Desktop, lock screen and login screen |

GNOME is picked when you open the Workshop.

## Which to pick

- **GNOME** suits people who like a tidy screen: one bar at the top and a dock of favourite apps.
- **KDE Plasma** suits people who expect a Windows-style taskbar and like to change things.
- **Cinnamon** suits people coming from Windows who want a plain panel and a start menu. It is also the one desktop with [styles](/workshop/look/#styles-on-cinnamon): five whole looks you can change. It runs as an X11 session on every base.

You can change desktop at any time; your apps and art stay. The preview on the right switches layout as soon as you click, and the examples under **Hide from the menu** on the Settings step follow the desktop too.

## What follows from the desktop

- **Accent colour.** The help under the colour swatches on the Look step tells you what your desktop does with your colour. See [Look](/workshop/look/#accent-colour).
- **Pin to the dock.** Pinned apps go after the desktop's file manager: in GNOME's dock, Cinnamon's panel, or KDE Plasma's task manager. See [Settings](/workshop/settings/).

On Fedora, GNOME starts from Fedora Silverblue and KDE Plasma from Fedora Kinoite. Fedora has no Cinnamon Atomic image, so Cinnamon is installed onto the base Atomic image those two are built from. On Debian, GNOME is Debian's `gnome-core`, and KDE Plasma and Cinnamon are the same packages as on Ubuntu.

:::note
The pipeline's CI boot-tests GNOME on Ubuntu and Debian, KDE Plasma on Fedora and Debian, and Cinnamon on all three. GNOME on Fedora and KDE Plasma on Ubuntu build, but are not boot-tested in that CI. See [Known limits](/help/known-limits/).
:::
