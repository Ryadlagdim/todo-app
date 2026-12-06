# Focus - To-Do App

**Live demo:** [https://ryadlagdim.github.io/todo-app/](https://ryadlagdim.github.io/todo-app/)

A to-do app in vanilla JavaScript. The data logic lives in a DOM-free `TodoStore` class, fully unit-tested in Node; the browser layer only renders and persists.

## Screenshots

![App](screenshots/app.png)

Responsive from 375px phones to wide desktops:

<img src="screenshots/mobile.png" alt="Mobile view" width="260">

## Features

- Due dates with an overdue highlight, and High / Normal / Low priority badges
- Live search and sorting by due date or priority
- Old saved lists still load (missing fields get defaults)
- Add, complete, rename (double-click), delete
- Filters: All / Active / Done, with live counts
- Clear completed in one click
- Persists to `localStorage` and survives reloads (id sequence included)
- Input validation with friendly errors

## Run

Open `index.html` in a browser.

## Tests

```bash
node tests/store.test.js   # or: npm test
```

## Structure

```
index.html / styles.css
src/todoStore.js     # TodoStore: pure logic (UMD: browser + Node)
src/app.js           # DOM rendering + localStorage
tests/store.test.js
```
