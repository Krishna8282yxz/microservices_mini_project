# City Weather Finder

A Single Page Application that fetches real-time weather data using OpenWeatherMap API.

## Features
- Search any city weather
- Favorites saved permanently
- Dark Mode
- Error handling
- Dynamic DOM rendering
- Uses LocalStorage

## Technologies
HTML, CSS, JavaScript (ES6), Fetch API, LocalStorage

## How I Built This
I designed a single page app that allows users to search weather by city name. The app fetches live weather data from OpenWeatherMap API using async/await. Weather cards are generated dynamically using JavaScript template literals.

Favorites and theme preference are stored using LocalStorage so the data persists even after refresh. Proper error handling is implemented to show user-friendly messages when the city is invalid or the network fails.

This project demonstrates asynchronous programming, DOM manipulation, event delegation, and persistent browser storage.
