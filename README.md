# Bloom — Grow-a-Word

![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg) ![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Jr-kenny/bloom-grow-a-word/rank.svg) ![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Jr-kenny/bloom-grow-a-word/reward.svg)

Built for the [make.fun word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

A word game about growing words one letter at a time.

Each round starts from a seed word. Every turn the player plants exactly
one new letter inside the current word — never changing an existing
letter — and the result must still be a real word. Reach the target
length before the 75 seconds run out; longer words score more and
finishing fast adds a time bonus.

There are ten rounds (SEE, CAT, TEA, PIN, ART, AND, PEA, ICE, END,
EAR), with target lengths of 5, then 6, and 7 for the finale. Each round
allows two hints and two undos, and a live counter shows how many legal
plantings remain. Invalid plantings shake and say why. End-of-round and
final screens recap every chain grown.

Open `game/index.html` in a browser to play. The game is plain HTML,
CSS and JavaScript with no dependencies; the dictionary it accepts is
the word list shipped in `game/src/wordlist.js`.
