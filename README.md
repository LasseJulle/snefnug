# Snefnug

Quiet snowfall behind your chats in the Claude Code desktop app. *Snefnug* is Danish for snowflakes.

![Snowflakes falling quietly behind a chat](assets/preview.svg)

- **Real crystals.** Four kinds of flakes that drift, sway and turn.
- **Easy to read.** The snow falls behind the text and gets fainter where you read.
- **Light and dark.** The flakes change color with the app.
- **Light on your computer.** It is one drawing moved by CSS. No code runs while it snows, and nothing is sent anywhere.
- **Stands still when you want it to.** If your computer is set to reduce motion, the flakes stay put.

## Install

**In the desktop app**

1. Open a local session in the **Code** tab.
2. Click **+** next to the prompt box, then **Plugins**. In some versions it is called **Add plugins**.
3. Choose **Add marketplace** and enter `LasseJulle/snefnug`.
4. Choose **Add plugin** and pick **Snefnug**.
5. Start a new session. The snow comes with your first message.

**With one command in your shell**

```bash
claude plugin install snefnug --marketplace LasseJulle/snefnug
```

This also turns the snow on in the desktop app.

**In a terminal session**

```text
/plugin install snefnug --marketplace LasseJulle/snefnug
```

Older versions ask first: answer `y`, then press Enter.

## Turn it on or off

Type `/snow` in a chat. New chats remember your choice.

## Good to know

- The snow shows in the desktop app, with Claude Code 2.1.323 or newer. The terminal has no backdrop to draw it on.
- It snows inside your chats, not on the New session page.
- A chat has one backdrop at a time. If you use another mod that sets one, turn one of them off.

## Make your own weather

The number of flakes, their size, speed and strength are set in [make-snow.mjs](make-snow.mjs). Change them and run:

```bash
node make-snow.mjs
```

## License

[MIT](LICENSE). Snefnug is a personal project and is not made by Anthropic.
