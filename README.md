<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/ink-tank-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Ink Tank Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=ink-tank-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/ink-tank-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/ink-tank-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/ink-tank-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Your **printer with its ink or toner tanks**: levels at a glance, how long they will probably last, and how much you print.

![Preview](images/preview.png)

- **Tanks in their real colours**, with a clear note when one is almost empty.
- **How long will it last?** From the last weeks, the card estimates how many days the first tank will last.
- **Printed pages** per day, week or month, split into colour and black and white if your printer counts them.
- **Ink levels over time** for the last 45 days.
- **Problems** such as a paper jam or an open cover, if your integration reports them.
- **Finds everything by itself:** pick the status sensor, the levels and the counter come from the same device.
- Texts in **all languages of Home Assistant**, following the user's language.

Made for the Internet Printing Protocol (IPP) and Brother integrations and for any other printer whose levels are sensors in percent.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Ink Tank Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Ink Tank Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=ink-tank-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/ink-tank-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`ink-tank-card.js`](https://github.com/matthiasnattke/ink-tank-card/raw/main/ink-tank-card.js) and, for languages other than English and German, [`ink-tank-card-lang.js`](https://github.com/matthiasnattke/ink-tank-card/raw/main/ink-tank-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/ink-tank-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick the status or an ink level of your printer.

| Option | Description |
|---|---|
| `entity` | Status sensor of the printer (required) |
| `title` | Card title (`''` hides it) |
| `low` | Almost empty below this level in percent, 15 by default |
| `inks` | Sensors with the levels, only if the card does not find them by itself |
| `pages` | Page counter, only if the card does not find it by itself |
| `color`, `bw`, `duplex` | Counters for colour, black and white and double-sided pages |
| `problems` | Binary sensors that are *on* when something is wrong |

```yaml
type: custom:ink-tank-card
entity: sensor.printer
```

> [!NOTE]
> The estimate is rough: it needs a few days of history and assumes you keep printing as much as before. Levels and pages need sensors with long-term statistics (`state_class`).

## Deutsch

Der Drucker mit seinen Tinten- oder Tonertanks: Füllstände, eine Schätzung, wie lange sie noch reichen, Störungen und die gedruckten Seiten je Tag, Woche oder Monat. Es genügt, den Status des Druckers auszuwählen. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Printer, tanks and page chart have texts for screen readers with all values.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
