# CartShare
A shared shopping cart for hostels, offices and travel groups.

## Features
- Create or join a room with a code
- Add and remove items, synced live across browser tabs
- Activity log, free-delivery progress and per-person split
- Printable receipt
- Responsive layout (Bootstrap, Flexbox, Grid)

## Run locally
Run `python -m http.server` in this folder and open http://localhost:8000

## Test collaboration
1. Open the app, enter a name and create a room.
2. Open the same address in a second tab and join with the room code.
3. Add an item in one tab and watch it appear in the other.

## Limitation
Data is kept in localStorage, so sync works between tabs of one browser, not between devices.

## Structure
`index.html`, `css/`, `js/`, `assets/`
